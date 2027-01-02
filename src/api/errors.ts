import { isAxiosError } from "axios";

export type ApiErrorKind =
  | "unauthenticated" // no/expired/invalid token (401)
  | "forbidden" // 403
  | "not-found" // 404
  | "conflict" // 409: already done, already taken, full
  | "invalid" // 400
  | "server" // 5xx or an unexpected backend answer
  | "network" // backend unreachable
  | "unknown";

const FRIENDLY_MESSAGES: Record<ApiErrorKind, string> = {
  unauthenticated: "Your session has ended. Please sign in again.",
  forbidden: "You don't have access to that.",
  "not-found": "We couldn't find that. It may have been removed.",
  conflict: "That has already changed. Refresh to see where things stand.",
  invalid: "Something in there didn't look right. Check it and try again.",
  server: "Something went wrong on our side. Please try again in a moment.",
  network: "We can't reach SquadUp right now. Check your connection and try again.",
  unknown: "Something went wrong. Please try again.",
};

/** The only error type the UI ever sees. `message` is always safe to show to a user. */
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, status?: number) {
    super(FRIENDLY_MESSAGES[kind]);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

const kindFromStatus = (status: number): ApiErrorKind => {
  if (status === 401) return "unauthenticated";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 409) return "conflict";
  if (status === 400) return "invalid";
  if (status >= 500) return "server";
  return "unknown";
};

/** Turns anything thrown (Axios error, ApiError, junk) into an ApiError. Raw backend text is never kept. */
export const toApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;
  if (isAxiosError(error)) {
    if (!error.response) return new ApiError("network");
    return new ApiError(kindFromStatus(error.response.status), error.response.status);
  }
  return new ApiError("unknown");
};

/**
 * For forms where the backend knows better than we do what is wrong with an answer, such as a time in someone's quiet
 * hours. Only for refusals (400 and 409), whose text the backend writes for people.
 */
export const refusalOf = (error: unknown): string => {
  const { status, message } = toApiError(error);
  const said = isAxiosError<{ message?: unknown }>(error) ? error.response?.data?.message : null;
  return (status === 400 || status === 409) && typeof said === "string" && said.length < 200 ? said : message;
};

/** What to say about a query. Losing the connection doesn't make what is already on screen wrong, so that stays. */
export const queryError = (query: { data: unknown; error: unknown }): ApiError | null => {
  if (!query.error) return null;
  const error = toApiError(query.error);
  return query.data !== undefined && error.kind === "network" ? null : error;
};

/** Whether a failed query is worth retrying automatically (auth problems and 404s are not). */
export const isRetryable = (error: unknown): boolean => {
  const { kind } = toApiError(error);
  return kind === "network" || kind === "server";
};
