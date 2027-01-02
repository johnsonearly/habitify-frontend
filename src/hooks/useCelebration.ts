import { create } from "zustand";

import { isMilestone } from "../utils/rewards";
import type { Reward } from "../types";

/** The milestone on screen, if any. Only ever filled from what the backend said a check-in brought. */
export const useCelebration = create<{ reward: Reward | null }>(() => ({ reward: null }));

export const celebrate = (reward: Reward | null | undefined): void => {
  if (isMilestone(reward)) useCelebration.setState({ reward });
};

export const endCelebration = (): void => useCelebration.setState({ reward: null });
