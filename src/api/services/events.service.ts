import axios from "axios";

import api, { BASE_URL } from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import { rememberEvents } from "../../utils/eventNews";
import { isSignedIn } from "../../utils/session";
import type { AvatarItem, AvatarSlot, EventChoice, EventFeedback, Lane, Leaderboard, LiveEvent, SuccessResponse } from "../../types";

const TIMEZONE = { "X-Timezone": Intl.DateTimeFormat().resolvedOptions().timeZone };

/** What is coming, on or just over. The same for everyone, so it never sends who is asking. */
export const getPublicEvents = async (): Promise<LiveEvent[]> => {
  const response = await axios.get<SuccessResponse<LiveEvent[]>>(`${BASE_URL}${ENDPOINTS.events.open}`, {
    headers: TIMEZONE,
  });
  const events = unwrap(response.data);
  rememberEvents(events);
  return events;
};

/** With an account it also says how far along they are, and holds the events they took part in before. */
export const getLiveEvents = async (): Promise<LiveEvent[]> => {
  if (!isSignedIn()) return getPublicEvents();
  const response = await api.get<SuccessResponse<LiveEvent[]>>(ENDPOINTS.events.mine);
  return unwrap(response.data);
};

/** Everything that changes someone's place in an event answers with how it is now. */
const change = async (method: "post" | "put", url: string, body: unknown): Promise<LiveEvent> => {
  const response = await api[method]<SuccessResponse<LiveEvent>>(url, body);
  return unwrap(response.data);
};

export const joinEvent = (eventId: string, choice: EventChoice) => change("post", ENDPOINTS.events.participation(eventId), choice);

export const changeParticipation = (eventId: string, choice: EventChoice) => change("put", ENDPOINTS.events.participation(eventId), choice);

/** "NONE" leaves a slot empty, and "AUTO" follows the avatar's stage again. */
export const dressAvatar = (eventId: string, choices: Partial<Record<AvatarSlot, AvatarItem | "NONE" | "AUTO">>) =>
  change("put", ENDPOINTS.events.avatar(eventId), choices);

export const leaveEvent = async (eventId: string): Promise<void> => {
  await api.delete(ENDPOINTS.events.participation(eventId));
};

export const sendEventFeedback = async (eventId: string, answer: EventFeedback): Promise<void> => {
  await api.put(ENDPOINTS.events.feedback(eventId), null, { params: { answer } });
};

export const getLeaderboard = async (eventId: string, lane: Lane, page: number): Promise<Leaderboard> => {
  const response = await api.get<SuccessResponse<Leaderboard>>(ENDPOINTS.events.leaderboard(eventId), { params: { lane, page } });
  return unwrap(response.data);
};

/** Adds one to the number of visits, once in this tab. It says nothing about who it was. */
export const countVisit = (eventId: string, page: "LANDING" | "ENTRY"): void => {
  const key = `squadup:visited:${eventId}:${page}`;
  if (sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  axios.post(`${BASE_URL}${ENDPOINTS.events.visits(eventId)}`, null, { params: { page }, headers: TIMEZONE }).catch(() => {});
};
