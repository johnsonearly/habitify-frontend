import { isAxiosError } from "axios";

export type ApiErrorKind =
  | "unauthenticated" // no/expired/invalid token (401)
  | "forbidden" // 403
  | "not-found" // 404
  | "server" // 5xx or an unexpected backend answer
  | "network" // backend unreachable
  | "unknown";

const FRIENDLY_MESSAGES: Record<ApiErrorKind, string> = {
  unauthenticated: "Your session has ended. Please sign in again.",
  forbidden: "You don't have access to that.",
  "not-found": "We couldn't find that. It may have been removed.",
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

/** Whether a failed query is worth retrying automatically (auth problems and 404s are not). */
export const isRetryable = (error: unknown): boolean => {
  const { kind } = toApiError(error);
  return kind === "network" || kind === "server";
};
