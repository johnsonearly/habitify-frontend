import { registerWorker } from "./pwa";
import { deletePushSubscription, savePushSubscription, sendTestPush } from "../api/services/notifications.service";

// Browser notifications (Web Push). The service worker (src/sw.ts) shows them.

export const pushSupported = (): boolean =>
  "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const currentSubscription = async (): Promise<PushSubscription | null> => {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
};

export const isPushOn = async (): Promise<boolean> =>
  pushSupported() && Notification.permission === "granted" && (await currentSubscription()) !== null;

const send = (subscription: PushSubscription) => {
  const { endpoint, keys } = subscription.toJSON();
  return savePushSubscription({ endpoint: endpoint!, p256dh: keys!.p256dh, auth: keys!.auth });
};

const decodeKey = (base64: string): Uint8Array<ArrayBuffer> => {
  const binary = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const usesKey = (subscription: PushSubscription, publicKey: string): boolean => {
  const current = subscription.options.applicationServerKey;
  if (!current) return true; // this browser doesn't say
  const wanted = decodeKey(publicKey);
  return new Uint8Array(current).join() === wanted.join();
};

/** A browser only takes messages signed with the key it signed up with, so an old sign-up is replaced. */
const subscribe = async (registration: ServiceWorkerRegistration, publicKey: string): Promise<PushSubscription> => {
  const existing = await registration.pushManager.getSubscription();
  if (existing && usesKey(existing, publicKey)) return existing;
  if (existing) {
    await deletePushSubscription(existing.endpoint).catch(() => {});
    await existing.unsubscribe();
  }
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: decodeKey(publicKey) });
};

/** Call this from a click: browsers only show the permission question after one. */
export const turnPushOn = async (publicKey: string): Promise<"on" | "denied" | "dismissed"> => {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "denied" : "dismissed";
  await registerWorker();
  const registration = await navigator.serviceWorker.ready;
  const subscription = await subscribe(registration, publicKey);
  try {
    await send(subscription);
  } catch (error) {
    await subscription.unsubscribe(); // don't look switched on when the backend doesn't know about it
    throw error;
  }
  return "on";
};

export const turnPushOff = async (): Promise<void> => {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await deletePushSubscription(subscription.endpoint);
  await subscription.unsubscribe();
};

/** Before signing out, so the next person on this browser doesn't see this person's reminders. */
export const releaseBrowser = async (): Promise<void> => {
  const subscription = await currentSubscription();
  if (!subscription) return;
  await deletePushSubscription(subscription.endpoint).catch(() => {});
  await subscription.unsubscribe();
};

/** After signing in: if this browser still has a subscription, it now belongs to this person. */
export const claimBrowser = async (): Promise<void> => {
  const subscription = await currentSubscription();
  if (subscription) await send(subscription);
};

/** The backend may have dropped this browser or changed its key. If pop-ups are on here, make them on there too. */
export const repairPush = (publicKey: string): Promise<void> => {
  repairing ??= repair(publicKey).finally(() => (repairing = null));
  return repairing;
};

let repairing: Promise<void> | null = null; // two at once would sign this browser up twice

const repair = async (publicKey: string) => {
  if (!(await isPushOn())) return;
  const registration = await navigator.serviceWorker.ready;
  await send(await subscribe(registration, publicKey));
};

/** Push services can take several seconds to accept messages for a browser that just signed up. */
export const testPush = async (tries = 6, waitMs = 3000): Promise<boolean> => {
  const subscription = await currentSubscription();
  if (!subscription) return false;
  for (let i = 0; i < tries; i++) {
    if (i > 0) await new Promise((resolve) => setTimeout(resolve, waitMs));
    if (await sendTestPush(subscription.endpoint)) return true;
  }
  return false;
};
