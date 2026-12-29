import { create } from "zustand";

// Registers the service worker (src/sw.ts) and notices new versions of the app.

const HOUR = 3_600_000;

/** The build serves the worker as /sw.js. In development the PWA plugin has its own address for it. */
export const registerWorker = (): Promise<ServiceWorkerRegistration> =>
  import.meta.env.PROD
    ? navigator.serviceWorker.register("/sw.js")
    : navigator.serviceWorker.register("/dev-sw.js?dev-sw", { type: "module" });

/** True once a new version is downloaded and waiting. */
export const useNewVersion = create<{ ready: boolean }>(() => ({ ready: false }));

let registration: ServiceWorkerRegistration | null = null;

const announce = () => useNewVersion.setState({ ready: true });

/** Without a worker the app still works, only not offline, so a failure here is not the user's problem. */
export const startPwa = async (): Promise<void> => {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  try {
    registration = await registerWorker();
  } catch (error) {
    console.warn("SquadUp won't open offline in this browser:", error);
    return;
  }
  // Without a controller this is the first visit: that worker is the current version, not a newer one.
  if (registration.waiting && navigator.serviceWorker.controller) announce();
  registration.addEventListener("updatefound", () => {
    const worker = registration?.installing;
    worker?.addEventListener("statechange", () => {
      if (worker.state === "installed" && navigator.serviceWorker.controller) announce();
    });
  });

  // An installed app can stay open for days, so look for a new version when someone comes back to it.
  let checked = Date.now();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || Date.now() - checked < HOUR) return;
    checked = Date.now();
    registration?.update().catch(() => {});
  });
};

/** Only from a click. Other open tabs carry on as they are and can reload when it suits. */
export const switchToNewVersion = (): void => {
  const waiting = registration?.waiting;
  if (!waiting) return window.location.reload(); // another tab already switched
  navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
  waiting.postMessage("use-new-version");
};
