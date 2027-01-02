import { lazy } from "react";

/** Only for admins, so nobody else downloads it. */
export default lazy(() => import("./AdminEmailPage"));
