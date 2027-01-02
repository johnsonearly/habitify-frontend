import axios from "axios";

import api, { BASE_URL } from "../axios";
import { ENDPOINTS } from "../endpoints";
import { unwrap } from "../unwrap";
import type {
  AdminAction, AutomaticEmail, EmailChoices, EmailKind, EmailLinkPreferences, EmailOverview, EmailPreferences, EmailRecord, EmailRecords, EmailSender, EmailState, SuccessResponse, WebhookProblem,
} from "../../types";

const get = async <T>(url: string): Promise<T> => unwrap((await api.get<SuccessResponse<T>>(url)).data);

export const getEmailPreferences = () => get<EmailPreferences>(ENDPOINTS.email.preferences);

export const saveEmailPreferences = async (changes: Partial<EmailPreferences>): Promise<EmailPreferences> =>
  unwrap((await api.put<SuccessResponse<EmailPreferences>>(ENDPOINTS.email.preferences, changes)).data);

/** Sends the link that shows their address is theirs once more. */
export const askForConfirmation = async (): Promise<void> => {
  await api.post(ENDPOINTS.email.confirmation);
};

/** Needs no account. */
export const getEmailSender = async (): Promise<EmailSender> =>
  unwrap((await axios.get<SuccessResponse<EmailSender>>(`${BASE_URL}${ENDPOINTS.email.sender}`, { timeout: 4000 })).data);

/** Which person, and which email they came from. Both are in the link. */
export interface EmailLink {
  token: string;
  from?: string;
}

// The link is all there is to go by here, so nothing says who happens to be signed in.
export const openEmailPreferences = async (link: EmailLink): Promise<EmailLinkPreferences> =>
  unwrap((await axios.get<SuccessResponse<EmailLinkPreferences>>(`${BASE_URL}${ENDPOINTS.email.open}`, { params: link })).data);

export const saveOpenEmailPreferences = async (link: EmailLink, changes: Partial<EmailChoices> & { notMine?: boolean }): Promise<EmailLinkPreferences> =>
  unwrap((await axios.put<SuccessResponse<EmailLinkPreferences>>(`${BASE_URL}${ENDPOINTS.email.open}`, changes, { params: link })).data);

/* ---------- For admins ---------- */

const ADMIN = ENDPOINTS.adminEmail;

export const getEmailOverview = () => get<EmailOverview>(ADMIN.overview);
export const getWebhookProblems = () => get<WebhookProblem[]>(ADMIN.webhookProblems);
export const getAutomaticEmails = () => get<AutomaticEmail[]>(ADMIN.automatic);
export const getAdminActions = () => get<AdminAction[]>(ADMIN.actions);

export const getEmailRecords = async (state: EmailState | null, page: number): Promise<EmailRecords> =>
  unwrap((await api.get<SuccessResponse<EmailRecords>>(ADMIN.records, { params: { state: state ?? undefined, page } })).data);

export const retryEmail = async (id: string): Promise<EmailRecord> => unwrap((await api.post<SuccessResponse<EmailRecord>>(ADMIN.retry(id))).data);

export const sendTestEmail = async (kind: EmailKind, to: string): Promise<void> => {
  await api.post(ADMIN.test, { kind, to });
};

export const switchAutomaticEmail = async (kind: EmailKind, enabled: boolean): Promise<AutomaticEmail[]> =>
  unwrap((await api.put<SuccessResponse<AutomaticEmail[]>>(ADMIN.switch(kind), { enabled })).data);
