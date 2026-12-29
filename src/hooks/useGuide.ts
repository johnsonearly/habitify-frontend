import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { finishGuide } from "../api/services/user.service";
import { currentUsername } from "../utils/session";
import { queryKeys } from "./queryKeys";
import type { GuidePart, UserProfileDTO } from "../types";

/** What was finished since the page opened, so an answer that couldn't be saved doesn't ask again straight away. */
const finishedHere = new Set<string>();
const here = (part: GuidePart) => `${part} ${currentUsername()}`;

/** False until the backend says otherwise, so nobody is shown an introduction by mistake. */
export const stillToSee = (user: UserProfileDTO | null, part: GuidePart): boolean =>
  (part === "WELCOME" ? user?.welcomeSeen : user?.tourSeen) === false && !finishedHere.has(here(part));

/** Remembers on the account that the welcome or the tour was finished or skipped. */
export const useFinishGuide = () => {
  const queryClient = useQueryClient();
  return useCallback(
    (part: GuidePart) => {
      finishedHere.add(here(part));
      const seen: Partial<UserProfileDTO> = part === "WELCOME" ? { welcomeSeen: true } : { tourSeen: true };
      queryClient.setQueryData<UserProfileDTO>(queryKeys.user, (user) => user && { ...user, ...seen });
      finishGuide(part).catch(() => {}); // it's only offered once more next time
    },
    [queryClient],
  );
};
