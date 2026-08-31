export interface Squad {

  id: string;

  name: string;

  description?: string;

  avatar?: string;

  memberCount: number;

  createdAt: string;
}

export interface SquadMember {

  id: string;
  name: string;
  initials?: string;
  isCurrentUser?: boolean;

  avatar?: string;

  points?: number;
  checkedIn ?: boolean;

  streak: number;
}

export interface GroupTableDTO{
    id: string;
    groupTitle: string;
    groupMembers: GroupMemberDTO[];
}

export interface GroupMemberDTO{
  initials: string;
  name: string;
  description: string;
}

export interface SquadProgress{

id:string;

member:string;

day:number;

current:number;

total:number;

isCurrentUser?:boolean;

}

export type FeedActivityType =
  | "streak"
  | "checkin"
  | "badge"
  | "promotion";

export interface FeedActivity {
  id: string;
  memberName: string;
  initials: string;

  title: string;
  subtitle: string;
  time: string;

  type: FeedActivityType;
}

export interface HabitSquad {
  id: string;
  habitName?: string;
  inviteCode: string;
  members: SquadMember[];
}

export interface SquadActivity {

  id: string;

  memberName: string;

  avatar?: string;

  action: string;

  createdAt: string;
}

export interface LeaderboardMember {
  id: string;
  rank: number;

  name: string;
  initials: string;
  streak?: number;
  points?: number;

  isCurrentUser?: boolean;
}

export interface SquadOverviewMember {
  id: string;
  name: string;
  currentDay: number;
  totalDays: number;

  isCurrentUser?: boolean;
}