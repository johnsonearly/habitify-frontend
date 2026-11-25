# API Integration Guide

How the SquadUp frontend talks to the Spring Boot backend, using the dashboard integration as the worked example.

```
Component  →  hook (React Query)  →  service function  →  shared Axios client  →  backend
UI only       loading/error/cache     one function per       base URL + token       Spring Boot
                                      endpoint
```

Components never call Axios. Services never touch React.

## 1. Base URL

`VITE_API_BASE_URL` in `.env` (see `.env.example`). It is read once, in `src/api/axios.ts`. Restart `npm run dev` after changing it. Never write `localhost:8080` anywhere else.

## 2. Authentication

`src/api/axios.ts` has a request interceptor that reads `access_token` from `localStorage` (written by `useAuthStore` on login) and sends `Authorization: Bearer <token>` on every request. Do not add headers in services. On a 401 the interceptor tries one silent refresh, then gives up and clears the session.

## 3. Where things live

| Thing | File |
| --- | --- |
| Endpoint paths | `src/api/endpoints.ts` |
| Axios client | `src/api/axios.ts` |
| Error → friendly message | `src/api/errors.ts` |
| Unwrap `SuccessResponse` | `src/api/unwrap.ts` |
| Service functions | `src/api/services/*.service.ts` |
| Types | `src/types/*.ts` (re-exported from `src/types/index.ts`) |
| Hooks | `src/hooks/*.ts`, cache keys in `src/hooks/queryKeys.ts` |

## 4. Turning a Java DTO into a TypeScript type

Copy the fields one-to-one, in the same names. Mapping: `String`→`string`, `int/long/double`→`number`, `boolean`→`boolean`, `UUID`/`LocalDateTime`→`string`, `List<X>`→`X[]`. Fields that may be null → `string | null`. Only declare what the backend really sends. Add a comment naming the Java class. Real example (`src/types/user.ts`):

```ts
/** Mirrors com.johnson.habit.dto.UserProfileDTO (GET /api/v1/user/profile). */
export interface UserProfileDTO { name: string; level: number; totalPoints: number; xp: number }
```

Most endpoints wrap their payload in `SuccessResponse<T>` (`{ statusCode, message, data }`, in `src/types/api.ts`). A few return plain text (check-in). Check the controller's return type first.

## 5. Adding a GET endpoint (example: squads)

1. Path, in `endpoints.ts`: `squad: { mine: "/api/v1/squad/mine" }`
2. Type, in `src/types/squad.ts`: `export interface SquadDTO { ... }`
3. Service, in `src/api/services/squad.service.ts`:
   ```ts
   export const getMySquads = async (): Promise<SquadDTO[]> => {
     const response = await api.get<SuccessResponse<SquadDTO[]>>(ENDPOINTS.squad.mine);
     return unwrap(response.data);
   };
   ```
4. Cache key, in `queryKeys.ts`: `squads: ["squads", "mine"] as const`
5. Hook, copy `src/hooks/useHabits.ts`: `useQuery({ queryKey: queryKeys.squads, queryFn: getMySquads })`
6. Use the hook in a component and handle `isLoading`, `error`, empty and data.

## 6. Adding a POST endpoint

Same steps, but the service sends a body and the hook uses `useMutation`. Look at `checkInToHabit` (`habits.service.ts`) and `useCheckIn.ts`:

```ts
export const joinSquad = async (code: string) => {
  const response = await api.post<SuccessResponse<SquadDTO>>(ENDPOINTS.squad.join, { inviteCode: code });
  return unwrap(response.data);
};
```

Match the Java parameter exactly. `@RequestBody UUID id` needs the bare JSON string (`JSON.stringify(id)`), while `@RequestBody JoinDTO dto` needs an object. If the backend returns plain text, set `transformResponse: (raw) => raw` and read the text, as check-in does.

## 7. Loading, success and error states

Hooks return `isLoading`, `error` (always an `ApiError` with a safe `message` and a `kind`) and `refetch`. The component decides what to render:

- loading → skeleton rows (see `HabitSection`)
- `error.kind === "unauthenticated"` → "Sign in" link, anything else → message + "Try again" calling `refetch`
- empty list → friendly empty state, never mock data
- data → the real UI

Never show raw server text; `toApiError` already hides it. HTTP 200 with `statusCode: 404` in the body is handled by `unwrap`.

## 8. Refreshing data after a mutation

The backend owns the numbers (streaks, XP, points), so do not update them locally. After the mutation settles, invalidate the queries that changed (`useCheckIn.ts`):

```ts
onSettled: () => Promise.all([
  queryClient.invalidateQueries({ queryKey: queryKeys.habits }),
  queryClient.invalidateQueries({ queryKey: queryKeys.user }),
]),
```

React Query refetches them and every component using those hooks updates.

---

## Backend issues found (need backend changes)

Checked against `~/Habitify` (the Spring Boot source).

1. **`GET /api/v1/user/me` returns `UserEntity` including the hashed password.** The frontend uses `/profile` (`UserProfileDTO`, which is safe) and never calls `/me`. Remove `/me` or make it return a DTO without `password` (and without `habits`).
2. **`GET /my-active-habit` has `@PathVariable String username` with no `{username}` in the mapping.** Spring throws `MissingPathVariableException` (HTTP 500) on every call. The token already identifies the user, so delete the parameter. Same bug on `/stats`.
3. **`HabitDTO` has no habit id.** Check-in needs the UUID, so check-in cannot work from the list. Add `private UUID habitId;` and set it in `parseHabit`. The frontend already expects a `habitId` field.
4. **`parseHabit` never sets `title`** (the UI falls back to the milestone title), `groupId`, `milestones`, or the longest streak, and `totalDays` is a fixed 90. It also compares `LocalDate.now()` with a `CheckIn` object (`getCheckIns().getLast()`), so `completedToday` is always `false`. Compare `getLast().getCheckInDate().toLocalDate()` instead (and `Habit.checkIns` is an unmapped `@OneToMany`, so check it persists). Also `getMilestones().get(currentPhase)` throws if the phase has no milestone.
5. **Bearer handling is inconsistent, and `/profile` can't work as written.** `JwtFilter` requires `Bearer `. `HabitController` strips it, but `UserController` passes the raw header to `extractUsername`, which fails to parse, and then calls `username.substring(7)` on the *username*. Strip `Bearer ` in the controller (as the habit one does) and drop the `substring(7)`. The frontend sends `Authorization: Bearer <token>` everywhere.
6. **Check-in has no ownership check.** It is authenticated (`anyRequest().authenticated()`), but any signed-in user can check in to any habit UUID. Compare `habit.getUser().getUsername()` with the token's username. It also throws a plain `RuntimeException("Habit not found")` (500) rather than a 404. Returning a plain string (not `SuccessResponse`) is handled by the frontend, but the success and duplicate messages are matched by text (`"Check-in successful"`, `"You have already completed"`). Changing that wording breaks detection, so prefer a JSON result.
7. **Token refresh does not match the frontend.** Backend: `GET /auth/refresh`, reading a cookie named `refresh_token`, but it sets `refreshToken`, with `Secure` (not sent over plain `http://localhost`). The frontend now calls `GET /auth/refresh`, but refresh will keep failing until the cookie name (and `Secure` for local dev) are fixed. Access tokens last 15 minutes, so users will be signed out after that.
8. **`level` is never updated** (`level = totalPoints / 300` only runs at object creation), so `level` stays 0 after check-ins.
9. **Secrets in `application.properties`**: a Gemini API key sits in the uncommitted changes (and `SECRET` is hard-coded in `JwtUtil`). Rotate the key and move both to environment variables before committing.
