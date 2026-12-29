/// <reference lib="webworker" />
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from "workbox-precaching";
import { NavigationRoute, registerRoute } from "workbox-routing";

declare const self: ServiceWorkerGlobalScope;

// ---- Opening without a connection
//
// Only the app's own files are kept: the page, its code, styles, font and icons. Nothing from the backend is ever
// cached here, because those answers are private and this cache is shared by everyone who uses the browser.

const manifest = self.__WB_MANIFEST;

if (import.meta.env.PROD) {
  precacheAndRoute(manifest);
  cleanupOutdatedCaches();
  // Every page is the same index.html. Paths the backend answers, such as the trip to Google, always go out.
  registerRoute(
    new NavigationRoute(createHandlerBoundToURL("/index.html"), {
      denylist: [/^\/api\//, /^\/auth\//, /^\/oauth2\//, /^\/login\/oauth2\//],
    }),
  );
}

// ---- Updates: a new version waits here until the person chooses to reload (src/utils/pwa.ts)

self.addEventListener("message", (event) => {
  if (event.data === "use-new-version") void self.skipWaiting();
});

// ---- Push notifications, sent by the backend (PushDispatcher)

interface PushMessage {
  title?: string;
  body?: string;
  tag?: string;
  link?: string;
}

self.addEventListener("push", (event) => {
  let message: PushMessage = {};
  try {
    message = event.data?.json() ?? {};
  } catch {
    // Browsers require something to be shown for every push.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "SquadUp", {
      body: message.body || "",
      tag: message.tag,
      icon: "/icon-192.png",
      badge: "/badge-96.png",
      data: { link: message.link },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only ever open our own pages.
  const link: unknown = event.notification.data?.link;
  const path = typeof link === "string" && /^\/(?!\/)/.test(link) ? link : "/dashboard";
  const url = new URL(path, self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
