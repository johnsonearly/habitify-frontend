import api from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type { Cheer, GroupTableDTO, JoinSquadRequest, ReportReason, Sharing, Squad, SuccessResponse } from "../../types";

export const getMySquads = async (): Promise<Squad[]> => {
  const response = await api.get<SuccessResponse<Squad[]>>(ENDPOINTS.group.mine);
  return unwrap(response.data);
};

export const getGroup = async (groupId: string): Promise<GroupTableDTO> => {
  const response = await api.get<SuccessResponse<GroupTableDTO>>(ENDPOINTS.group.byId(groupId));
  return unwrap(response.data);
};

// Each change answers with the user's up-to-date list of squads.

export const joinSquad = async (request: JoinSquadRequest): Promise<Squad[]> => {
  const response = await api.post<SuccessResponse<Squad[]>>(ENDPOINTS.group.join, request);
  return unwrap(response.data);
};

export const setSquadSharing = async (groupId: string, sharing: Sharing): Promise<Squad[]> => {
  const response = await api.put<SuccessResponse<Squad[]>>(ENDPOINTS.group.sharing(groupId), sharing);
  return unwrap(response.data);
};

export const leaveSquad = async (groupId: string): Promise<Squad[]> => {
  const response = await api.delete<SuccessResponse<Squad[]>>(ENDPOINTS.group.membership(groupId));
  return unwrap(response.data);
};

export const setSquadGoal = async (groupId: string, intention: string | null, target: number | null): Promise<Squad[]> => {
  const response = await api.put<SuccessResponse<Squad[]>>(ENDPOINTS.group.goal(groupId), { intention, target });
  return unwrap(response.data);
};

/** `cheer: null` takes a reaction back. */
export const cheerSession = async (groupId: string, activityId: string, cheer: Cheer | null): Promise<Squad[]> => {
  const response = await api.put<SuccessResponse<Squad[]>>(ENDPOINTS.group.cheer(groupId), { activityId, cheer });
  return unwrap(response.data);
};

export const renewInviteCode = async (groupId: string): Promise<Squad[]> => {
  const response = await api.post<SuccessResponse<Squad[]>>(ENDPOINTS.group.inviteCode(groupId));
  return unwrap(response.data);
};

export const removeMember = async (groupId: string, memberId: string): Promise<Squad[]> => {
  const response = await api.delete<SuccessResponse<Squad[]>>(ENDPOINTS.group.member(groupId, memberId));
  return unwrap(response.data);
};

export const blockMember = async (groupId: string, memberId: string): Promise<Squad[]> => {
  const response = await api.post<SuccessResponse<Squad[]>>(`${ENDPOINTS.group.member(groupId, memberId)}/block`);
  return unwrap(response.data);
};

/** Reporting someone also blocks them. */
export const reportMember = async (groupId: string, memberId: string, reason: ReportReason): Promise<Squad[]> => {
  const response = await api.post<SuccessResponse<Squad[]>>(`${ENDPOINTS.group.member(groupId, memberId)}/report`, { reason });
  return unwrap(response.data);
};
