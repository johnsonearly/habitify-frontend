import { ApiError } from "./errors";
import type { SuccessResponse } from "../types";

/**
 * The backend wraps most answers in SuccessResponse { statusCode, message, data }.
 * It sometimes reports failure in `statusCode` while the HTTP status is still 200
 * (e.g. "User not found" → statusCode 404, data null), so check the body too.
 */
export const unwrap = <T>(body: SuccessResponse<T>): T => {
  if (body.statusCode === 404) throw new ApiError("not-found", 404);
  if (body.statusCode >= 400) throw new ApiError("server", body.statusCode);
  if (body.data === null || body.data === undefined) throw new ApiError("server");
  return body.data;
};
