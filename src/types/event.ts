import type { Achievement } from "./reward";

/** REGISTRATION: people can join, and it hasn't started. EXPIRED: over, and only still there for who took part. */
export type EventStatus = "UPCOMING" | "REGISTRATION" | "ACTIVE" | "ENDED" | "EXPIRED";

export type Quest = "SHOW_UP" | "ALL_IN" | "COMEBACK" | "GOOD_WEEK" | "REFLECT" | "FIRST_FIVE" | "HALFWAY" | "FINISH";

export type Lane = "FITNESS" | "LEARNING" | "PRODUCTIVITY" | "GROWTH" | "WELLNESS";

export type AvatarSlot = "BODY" | "SKIN" | "HAIR" | "HAIR_COLOR" | "OUTFIT" | "SHOES" | "HAT" | "GLASSES" | "EXTRA" | "POSE" | "BACKDROP" | "AURA";

/** Mirrors the backend's AvatarItem. How they look is in components/event/art/avatar.ts, their names in themes.ts. */
export type AvatarItem =
  | "BODY_MALE" | "BODY_FEMALE"
  | "SKIN_1" | "SKIN_2" | "SKIN_3" | "SKIN_4" | "SKIN_5" | "SKIN_6"
  | "HAIR_SHORT" | "HAIR_AFRO" | "HAIR_BUN" | "HAIR_LONG" | "HAIR_LOCS" | "HAIR_SCARF" | "HAIR_PONYTAIL" | "HAIR_BRAIDS" | "HAIR_PUFFS"
  | "COLOR_BLACK" | "COLOR_BROWN" | "COLOR_COPPER" | "COLOR_BLOND" | "COLOR_PINK" | "COLOR_BLUE"
  | "TEE_GREEN" | "TEE_CORAL" | "TEE_SKY" | "HOODIE" | "VARSITY" | "NIGHT_SUIT" | "LEGEND_ARMOUR"
  | "SNEAKERS" | "HIGH_TOPS" | "RUNNERS" | "GOLD_BOOTS"
  | "CAP" | "HEADBAND" | "FLAME_CROWN"
  | "ROUND_GLASSES" | "SHADES"
  | "BACKPACK" | "HEADPHONES" | "MEDAL" | "CAPE"
  | "FLEX" | "CELEBRATE"
  | "PARK" | "ROOFTOP" | "MAIN_STAGE"
  | "GLOW" | "FLAMES" | "STARDUST";

/** What an avatar has on. An empty slot isn't in it. */
export type AvatarLook = Partial<Record<AvatarSlot, AvatarItem>>;

export type EventAchievementId = "FIRST_QUEST" | "FIRST_FIVE" | "SEVEN_DAYS" | "BACK_ON_TRACK" | "CONSISTENCY_BUILDER" | "FINISHER" | "MONTH_OF_SHOWING_UP";

/** Mirrors dto.event.LiveEventDTO (GET /api/v1/events). How an event looks and sounds is in components/event/themes.ts. */
export interface LiveEvent {
  id: string;
  /** Which look it has. */
  theme: string;
  name: string;
  description: string;
  days: number;
  startsOn: string;
  /** The last day that counts. It can move while the event is on. */
  endsOn: string;
  /** From when people can join, and until when. */
  opensOn: string;
  lastJoinDay: string;
  /** By the viewer's own date. */
  status: EventStatus;
  /** What can be earned, in XP. */
  quests: { quest: Quest; xp: number }[];
  /** How it went for everyone together, once it's over. */
  results: { players: number; daysShownUp: number; finished: number } | null;
  /** Null unless they are in, and always null for visitors. */
  participation: Participation | null;
}

export interface QuestProgress {
  quest: Quest;
  done: number;
  goal: number;
  /** What it brought, or what it's worth until then. */
  xp: number;
  completed: boolean;
}

/** REST is a day without anything planned, BEFORE one from before they joined. */
export type EventDayState = "BEFORE" | "SHOWED_UP" | "MISSED" | "REST" | "TODAY" | "AHEAD";

export interface EventScore {
  completed: number;
  /** Planned sessions whose time has come. */
  counted: number;
  /** Null until the first one counts. */
  percent: number | null;
  /** How many more have to count before they are ranked. */
  toRank: number;
}

export interface EventAvatar {
  /** 1 to 5. */
  stage: number;
  /** Days each stage takes. */
  stageGoals: number[];
  look: AvatarLook;
  /** It comes with a stage, or with an achievement and then `stage` is 0. */
  items: { id: AvatarItem; slot: AvatarSlot; unlocked: boolean; stage: number; achievement: EventAchievementId | null }[];
}

export interface Participation {
  status: "UNDER_WAY" | "COMPLETED" | "ENDED";
  joinedOn: string;
  completedOn: string | null;
  lane: Lane;
  /** Their habits in the event that are still going. */
  habitIds: string[];
  /** What others see them as. */
  displayName: string;
  /** Whether that is their own first name. */
  showName: boolean;
  /** The habits and the lane can still be changed. */
  canChoose: boolean;
  /** None of their habits is going any more, so they can bring another. */
  needsHabit: boolean;
  /** Days it takes, and days they showed up. */
  target: number;
  done: number;
  /** Days they can still add, today included. */
  remaining: number;
  score: EventScore;
  calendar: { date: string; state: EventDayState }[];
  today: QuestProgress[];
  /** Null in the days after the last whole week. */
  week: { number: number; endsOn: string; quests: QuestProgress[] } | null;
  journey: QuestProgress[];
  achievements: Achievement[];
  avatar: EventAvatar;
  questsCompleted: number;
  xpEarned: number;
  feedback: EventFeedback | null;
}

export type EventFeedback = "YES" | "A_BIT" | "NO";

/** Mirrors dto.event.ParticipationRequest. */
export interface EventChoice {
  habitIds?: string[];
  lane?: Lane;
  showName?: boolean;
}

/** Mirrors dto.event.EventNewsDTO: what one check-in meant for an event. */
export interface EventNews {
  id: string;
  theme: string;
  name: string;
  /** Days so far, and days it takes. */
  done: number;
  target: number;
  /** Only when this check-in finished it. */
  completed: boolean;
  /** Only the ones this check-in completed. Their XP is part of the reward's. */
  quests: { quest: Quest; xp: number }[];
  /** Only when the avatar evolved. */
  newStage: number | null;
  /** What the avatar has on now. */
  look: AvatarLook;
  unlocked: AvatarItem[];
  achievements: Achievement[];
}

/** Mirrors dto.event.LeaderboardDTO. */
export interface Leaderboard {
  lane: Lane;
  /** Everyone in the lane, and the ones with enough sessions behind them. */
  players: number;
  ranked: number;
  isFinal: boolean;
  page: number;
  pages: number;
  entries: LeaderboardEntry[];
  /** Only in someone's own lane. */
  me: {
    rank: number | null;
    percent: number | null;
    completed: number;
    counted: number;
    toRank: number;
    /** Points to the next place. */
    toNext: number | null;
  } | null;
}

export interface LeaderboardEntry {
  rank: number;
  you: boolean;
  name: string;
  stage: number;
  look: AvatarLook;
  percent: number;
  completed: number;
  counted: number;
  xp: number;
  achievements: EventAchievementId[];
}
