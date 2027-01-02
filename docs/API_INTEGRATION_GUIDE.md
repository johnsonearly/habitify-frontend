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

This is for development only. The built site calls its own address, and `vercel.json` passes `/api`, `/auth`, `/oauth2` and `/login/oauth2` on to the backend, so the sign-in cookie isn't blocked as a third-party cookie. If the backend moves, change its address there.

## 2. Authentication

`src/api/axios.ts` has a request interceptor that reads `access_token` from `localStorage` (written by `useAuthStore` on login) and sends `Authorization: Bearer <token>` on every request. Do not add headers in services. On a 401 the interceptor tries one silent refresh, then gives up and clears the session.

### Google sign-in

The button appears once the backend has a Google client id and secret: copy `secrets.properties.example` to `secrets.properties` in the backend folder and follow the notes in it.

1. The browser goes to the backend's `/oauth2/authorization/google`, then to Google, then back to the backend.
2. The backend sets the refresh cookie and redirects to `/oauth/callback?result=...`. No token is ever in the address.
3. `GoogleCallbackPage` calls `/auth/refresh` for an access token, as any expired session does.
4. For someone new (`result=new`) there is no account yet. The page asks for a date of birth and sends it to `/auth/google/sign-up`. Who they are travels in an HttpOnly cookie that lasts 15 minutes.

### Minimum age

New accounts need a date of birth at least 18 years ago. `MinimumAge.java` decides, with the date in the person's own time zone; `src/utils/age.ts` repeats the rule only to help while filling in the form. Someone born on 29 February turns 18 on 1 March. Only the age on that day is kept.

### Planning a habit before signing in

`/create-habit` is open to everyone. A visitor's answers are kept in session storage (`src/utils/habitDraft.ts`), so they survive signing in, signing up and the trip to Google, all in the same tab. A draft remembers which account wrote it: signing in as someone else throws it away, and so does signing out. Nothing is saved to an account until the person presses the button themselves.

Accounts are matched on Google's own id. If a password account already uses the same email, the person is asked to sign in with the password and connect Google in Settings, because sign-up emails aren't verified.

### The installed app and working offline

`src/sw.ts` is the service worker, built by `vite-plugin-pwa` and served as `/sw.js`. It keeps the app's own files so SquadUp opens without a connection, and shows push notifications. It never stores an answer from the backend, and paths the backend handles are left alone. If a new backend path outside `/api`, `/auth`, `/oauth2` and `/login/oauth2` is ever opened as a page, add it to the `denylist` there.

A new version waits until the person presses Update (`src/utils/pwa.ts`), so an open app can be older than the backend. Add fields rather than renaming or removing them.

Check-ins made without a connection wait in local storage, per account (`src/utils/pendingCheckIns.ts`, `src/hooks/usePendingCheckIns.ts`). They are sent with the `date` they were tapped on. The backend refuses any day but today with a 400, and a repeat with a 409, so nothing lands on the wrong day or counts twice. Only check-ins work this way; every other change needs a connection.

For opening offline, today's habits are kept on the device without personal notes (`src/utils/offlineDay.ts`). They go away on sign-out and when someone else signs in.

### The introduction

`welcomeSeen` and `tourSeen` on the profile say whether to show the welcome page and offer the dashboard tour. `PUT /api/v1/user/guide` with `{ "done": "WELCOME" }` or `{ "done": "TOUR" }` marks one as finished. The tour finds its targets by `data-tour="..."` attributes and skips the ones that aren't on screen; its text is in `src/components/tour/tourSteps.ts`.

### XP, achievements and the weekly challenge

The backend decides all of this; the app only shows it. Never work out XP, a level or an achievement in the frontend.

- The answer to a check-in has `reward`: the XP it earned, `newLevel` when it reached one, newly earned `achievements` and `challengeCompleted`. It is missing from every other answer with a habit in it. The habit's row shows the XP; `celebrate()` in `src/hooks/useCelebration.ts` shows the rest, and ignores ordinary check-ins.
- `GET /api/v1/user/achievements` lists all achievements, earned or not. To add one, add it to `Achievement.java` and its rule to `Achievements.java`, then give it an icon in `src/components/reward/AchievementBadge.tsx`. Adding one needs no migration; renaming one does.
- `challenge` in `GET /api/v1/habit/stats` is this week's challenge, or null when fewer than two sessions are planned. It asks for about 80% of the week's planned sessions, and small versions count. Weeks run Monday to Sunday in the user's time zone.
- Undoing a check-in takes back what that check-in earned today. Achievements from earlier days stay, also when the habit is deleted.
- None of this is shared with a squad.

### Creating a habit

`/create-habit` asks three things: what to get better at (optional, only picks the ideas and, if the habit's own words don't tell, its category), the habit, and when. Everything else in `HabitPlan` is filled in later on the habit's edit page; `/habits/:id/edit#easier` opens the helpful extras there. After a few sessions `EasierNote` offers them on the dashboard. `src/utils/nextPage.ts` decides where people go after signing in or up.

### Events (HUSS MODE)

The rules, including the score, are in `docs/EVENTS.md` in the backend. In short:

- An event has the same days for everyone, by each person's own date (`X-Timezone`). `status` is `UPCOMING`, `REGISTRATION` (people can join), `ACTIVE`, `ENDED` (shown to all for a week, with `results`) or `EXPIRED` (only for who took part). The dates are settings on the backend, never in this code.
- `GET /api/v1/events` has the user's own `participation` in each event: lane, habits, goal, score, calendar, quests, achievements and avatar. `GET /api/v1/events/open` is the same for visitors, without it.
- `POST /api/v1/events/{id}/participation` with `{ habitIds, lane, showName }` joins. `PUT` with any of the three changes it: `showName` always, the others only while `canChoose`, and `habitIds` also when `needsHabit`. `DELETE` leaves. 409: not possible now. 400: the choice itself isn't right, such as a habit with fewer than two planned days left.
- `PUT .../participation/avatar` with `{ "OUTFIT": "HOODIE", "HAT": "NONE", "SHOES": "AUTO" }` dresses the avatar. Locked items are refused. `PUT .../participation/feedback?answer=YES|A_BIT|NO` once it's over.
- `GET /api/v1/events/{id}/leaderboard?lane=&page=&size=` is only for people who take part. `me` is their own place, in their own lane, whatever the page.
- `POST /api/v1/events/open/{id}/visits?page=LANDING|ENTRY` adds one to a counter: `LANDING` is the about page, `ENTRY` the event's title screen. It doesn't say who.
- Quests, stages, items and achievements are worked out by the backend after a check-in. There is no endpoint to claim one. The answer to a check-in has `reward.event` with the quests it completed, `newStage`, `unlocked` and `achievements`; `reward.xp` includes the quests.
- A finished event is also in `GET /api/v1/user/achievements`, with the event's id as its `id` and its `theme`.
- The pages are `/events/:eventId` and its places `avatar`, `quests`, `leaderboard`, `rewards` and `reflection` (the weekly review, without leaving the event) (`pages/EventPage.tsx`, `components/event/`). Names of stages, lanes and items are in `themes.ts`. Until the website knows a theme, it doesn't show the event.
- The world and the avatars are drawn from blocks in `src/components/event/art/`. Pages show them as SVG, and the share card (`drawCard.ts`) draws the same ones on a canvas. Cards never contain a habit's name, and a person's name only if they add it.
- The homepage is always SquadUp's own. While people can look forward to an event, join or play, it has a banner (`EventBanner.tsx`) that leads to `/events/:eventId/about` (`EventLanding.tsx`), and for a week afterwards the results (`EventStrip.tsx`).

The way in is `components/event/build/MissionBuilder.tsx`, shown on `/create-habit` after someone chose to enter. Each answer is kept in the draft (`utils/habitDraft.ts`). If the answer to saving gets lost, it looks for the habit before it makes one, so trying again doesn't make a second. The entrance on the about page (`hooks/useEntrance.ts`, `.entrance-*` in `index.css`) plays once per event and browser, and never with reduced motion.

### Emails

Setting them up, the rules and the DNS records are in `docs/EMAIL.md` in the backend. The frontend never sees the provider's key.

- `GET` and `PUT /api/v1/email/preferences`: someone's own choices. When saving, what is left out stays as it is. `available` is false while the server can't send, `confirmed` says whether the address was shown to be theirs, and `canAgree` whether achievements and squad emails can be switched on yet (409 otherwise). The words next to each choice are in `utils/emailConsent.ts` and have to match the ones the backend keeps as proof.
- `POST /api/v1/email/confirmation` sends the link that confirms the address again.
- `GET /api/v1/email/open/sender`: who emails come from. Needs no account. The box at sign-up is only shown while `canAgree` is true, with the name and postal address next to it. Its answer goes along as `emailUpdates` in the sign-up request.
- `GET` and `PUT /api/v1/email/open/preferences?token=&from=`: the same choices behind a link in an email, without signing in (`/email-preferences`).
- `POST /auth/password/forgot` with `{ login }`, `POST /auth/password/reset` with `{ token, password }` and `POST /auth/email/confirm` with `{ token }`. The first always gives the same answer. The pages are `/forgot-password`, `/reset-password#TOKEN` and `/confirm-email#TOKEN`; `hooks/useLinkToken.ts` takes the token out of the address bar.
- `/api/v1/admin/email/**`: `overview`, `messages?state=&page=`, `messages/{id}/retry`, `webhook-problems`, `test`, `automatic` and `actions`. 403 for everyone who isn't an admin. `admin` in the profile only decides whether the link is shown.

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
export interface UserProfileDTO { name: string; xp: number; level: number; memberSince: string | null /* ... */ }
```

Most endpoints wrap their payload in `SuccessResponse<T>` (`{ statusCode, message, data }`, in `src/types/api.ts`). Check the controller's return type first.

## 5. Adding a GET endpoint (example)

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

Same steps, but the service sends a body and the hook uses `useMutation`. Look at `checkInToHabit` (`habits.service.ts`) and `useHabitActions.ts`:

```ts
export const joinSquad = async (code: string) => {
  const response = await api.post<SuccessResponse<SquadDTO>>(ENDPOINTS.squad.join, { inviteCode: code });
  return unwrap(response.data);
};
```

Match the Java parameter exactly: `@RequestBody JoinDTO dto` needs an object with the same field names.

## 7. Loading, success and error states

Hooks return `isLoading`, `error` (always an `ApiError` with a safe `message` and a `kind`) and `refetch`. The component decides what to render:

- loading → skeleton rows (see `HabitSection`)
- `error.kind === "unauthenticated"` → "Sign in" link, anything else → message + "Try again" calling `refetch`
- empty list → friendly empty state, never mock data
- data → the real UI

Never show raw server text; `toApiError` already hides it. HTTP 200 with `statusCode: 404` in the body is handled by `unwrap`.

## 8. Refreshing data after a mutation

The backend owns the numbers (streaks, XP, level), so do not update them locally. After the mutation settles, invalidate the queries that changed (`useHabitActions.ts`):

```ts
onSettled: () => Promise.all([
  queryClient.invalidateQueries({ queryKey: queryKeys.habitData }),
  queryClient.invalidateQueries({ queryKey: queryKeys.user }),
]),
```

React Query refetches them and every component using those hooks updates.

---

## Habit rules worth knowing

All of these live in the backend (`HabitCalendar.java`). The frontend only displays the results.

- **Today** is the user's date. The Axios client sends the browser's zone in `X-Timezone`; dates travel as `YYYY-MM-DD`. Parse them with `parseDay` (`src/utils/date.ts`), never `new Date(iso)`.
- **Planned** means a scheduled weekday (or a day a session was moved to). Changing the days adds a dated `habit_schedule` row, so past weeks keep the plan they had. No rows means every day.
- **Progress** is `{ planned, completed, minimum, skipped, rescheduled }`. `completed` is full sessions only and `minimum` is never added to it. Moved sessions, rest days and paused days aren't in `planned`. What is left over is "no record", never shown as skipped. Today is only counted once something is recorded.
- **The small version** (`minimumAction`) is stored as `MINIMUM`. It neither breaks nor adds to a streak, and can be upgraded to a full session the same day. Checking in twice answers 409.
- **Undoing a check-in** works for today only. It goes back to what the check-in replaced (nothing, the small version, a skip) and takes back its XP, streak, best run and stage, plus cheers and notifications about it. Pop-ups that were already sent can't be recalled.
- **Day states** in `days` and `lastSevenDays`: `NOT_STARTED` and `STOPPED` are outside the habit's life and `PAUSED` is a break. Only `NO_RECORD` is a missed day. Counts use the same states, so the calendar and the numbers can't disagree.
- **XP** is the only stored progression value: 10 for a full session, 5 for a small version. The level is worked out from it, 100 XP each (`Progression.java`).
- **Insights** come worded and labelled by the backend: `FACT` is what was recorded, `PATTERN` may be chance. Never compute one in React.
- **Reminders** need a habit with `plannedAt` and `reminderMinutesBefore`. The scheduler runs every minute, in the user's time zone.
- **Streaks** count planned days in a row. Rest days and moved sessions don't break them.
- **Stages** advance with completed sessions, not elapsed days.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/v1/habit/create-habit` | Create from a `HabitPlan` |
| `POST /api/v1/habit/generate-habits` | `{ rawGoalDescription, plan }`: same, plus four drafted stages |
| `PUT /api/v1/habit/update-habit/{id}` | Save a changed plan |
| `PUT /api/v1/habit/{id}/archive` | Stop a habit, keeping its history |
| `GET /api/v1/habit/my-active-habit`, `/get-habit/{id}`, `/{id}/progress`, `/stats` | Reading |
| `POST /api/v1/habit/check-in` | `{ habitId, minimum }`, 409 if already done today |
| `DELETE /api/v1/habit/{id}/check-in` | Undo today's check-in, 409 if there is none |
| `POST /api/v1/habit/{id}/skip` | `{ date, reason? }`, today or the last 7 days |
| `POST /api/v1/habit/{id}/reschedule` | `{ date, to, reason? }`, `to` must be in `rescheduleOptions` |
| `PUT /api/v1/habit/{id}/pause`, `/resume` | Paused days aren't planned |
| `DELETE /api/v1/habit/{id}` | Erase a habit and its history |
| `GET, PUT /api/v1/habit/weekly-review` | `?week=` a Monday; save `{ weekStart, focus, squadFeeling }` |
| `GET /api/v1/group/mine` | The user's squads. Titles and check-ins are null unless their owner shares them |
| `POST /api/v1/group/join` | `{ habitId, mode: MATCH \| INVITE \| CODE, inviteCode?, name?, sharing }` |
| `PUT /api/v1/group/{id}/sharing` | `{ shareTitle, shareProgress, shareMilestones }` |
| `PUT /api/v1/group/{id}/goal` | `{ intention, target }`; in invite-only squads only the owner, in matched squads a number only |
| `PUT /api/v1/group/{id}/cheer` | `{ activityId, cheer }`, null takes it back |
| `POST /api/v1/group/{id}/invite-code` | New code, owner only |
| `DELETE /api/v1/group/{id}/membership`, `/members/{memberId}` | Leave; remove someone (owner only) |
| `POST /api/v1/group/{id}/members/{memberId}/block`, `/report` | Reporting (`{ reason }`) also blocks |
| `GET /api/v1/notifications`, `PUT /read` | `{ unread, items }`; mark all read |
| `GET, PUT /api/v1/notifications/preferences` | Categories, quiet hours, review day and time |
| `POST, DELETE /api/v1/notifications/push-subscriptions`, `POST .../test` | This browser, by `endpoint`; the test answers whether its push service accepted the message |
| `GET /auth/providers` | `{ google }`: whether to show the Google button |
| `POST /auth/google/sign-up` | `{ dateOfBirth }`: creates the account of someone new from Google |
| `POST /api/v1/user/google/connect` | Call right before `/oauth2/authorization/google` to connect Google to the signed-in account |
| `POST /api/v1/user/events` | `{ type, subjectId }`, see `docs/METRICS.md` in the backend |

Errors use the same envelope with a matching HTTP status: 400 invalid, 401, 404 (also for other people's habits and squads), 409 conflict.

## Still open in the backend

1. **Secrets**: the Gemini key in `application.properties` and `SECRET` in `JwtUtil` should move to environment variables before anything is committed or deployed.
2. **`POST /api/v1/create-milestone`** can't work: the body has no way to name the habit. Nothing calls it.
3. **Schema changes**: Flyway runs first (`db/migration`), then `ddl-auto=update` adds new tables and columns. Before production, write the whole schema as migrations and switch to `ddl-auto=validate`. New columns on existing tables must be nullable, and a new value for a stored enum needs a migration that drops the old check constraint.

## Browser notifications

They work without setup: the server makes a key pair on its first start and keeps it in the `push_keys` table. Browsers are tied to that pair, so don't delete the row.

- To use your own pair (`npx web-push generate-vapid-keys`), set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`. After a change, each browser reconnects when its owner opens Settings.
- Before going live, set `VAPID_SUBJECT` to `mailto:` an address you read.
- Browsers only allow pop-ups over HTTPS or on `localhost`.

`push_state = SENT` means the browser's push service accepted the message, not that someone saw it.
