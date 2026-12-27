import type { ProgressCount, Sharing } from "./habit";

/** Mirrors dto.group.GroupTableDTO (GET /api/v1/group/{id}). */
export interface GroupTableDTO {
  id: string;
  groupTitle: string;
  groupMembers: GroupMemberDTO[];
}

export interface GroupMemberDTO {
  initials: string;
  name: string;
  /** The habit's title, or null when the member keeps it private. */
  description: string | null;
}

/** Mirrors dto.squad.SquadMemberDTO. Progress is null for members who don't share it. */
export interface SquadMember {
  id: string;
  name: string;
  initials: string;
  habitTitle: string | null;
  currentUser: boolean;
  sharing: boolean;
  checkedInToday: boolean | null;
  streak: number | null;
  last7Days: ProgressCount | null;
}

export type Cheer = "PROUD" | "KEEP_GOING" | "ME_TOO" | "LETS_GO";
export type ReportReason = "UNKIND" | "INAPPROPRIATE" | "SPAM" | "OTHER";

/** Mirrors dto.squad.SquadActivityDTO: a session someone completed and shares. */
export interface SquadActivity {
  id: string;
  memberName: string;
  initials: string;
  habitTitle: string | null;
  currentUser: boolean;
  date: string;
  /** 10, 25, 50... when this session was one and the member shares milestones. */
  milestone: number | null;
  cheers: { name: string; currentUser: boolean; cheer: Cheer }[];
}

/** Mirrors dto.squad.SquadDTO (GET /api/v1/group/mine). */
export interface Squad {
  id: string;
  name: string;
  inviteCode: string | null;
  inviteOnly: boolean;
  full: boolean;
  /** The signed-in user's habit in this squad. */
  habitId: string | null;
  habitTitle: string | null;
  sharing: Sharing;
  /** Started this invite-only squad: can set its goal, remove people and change the code. */
  owner: boolean;
  canSetGoal: boolean;
  weeklyIntention: string | null;
  weeklyTarget: number | null;
  /** Full sessions this week by members who share their check-ins. */
  weeklyDone: number;
  members: SquadMember[];
  activity: SquadActivity[];
}

/** MATCH: similar goals. INVITE: a private squad for people I know. CODE: join with a code. */
export type JoinMode = "MATCH" | "INVITE" | "CODE";

export interface JoinSquadRequest {
  habitId: string;
  mode: JoinMode;
  inviteCode?: string;
  /** INVITE only. */
  name?: string;
  sharing: Sharing;
}
