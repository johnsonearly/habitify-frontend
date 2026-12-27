// Shows browser notifications sent by the backend (PushDispatcher). No caching, no offline mode.

self.addEventListener("push", (event) => {
  let message = {};
  try {
    message = event.data.json();
  } catch {
    // Browsers require something to be shown for every push.
  }
  event.waitUntil(
    self.registration.showNotification(message.title || "SquadUp", {
      body: message.body || "",
      tag: message.tag,
      icon: "/icon.png",
      data: { link: message.link },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // Only ever open our own pages.
  const link = event.notification.data?.link;
  const url = new URL(typeof link === "string" && /^\/(?!\/)/.test(link) ? link : "/dashboard", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const open = windows.find((client) => new URL(client.url).origin === self.location.origin);
      if (!open) return self.clients.openWindow(url);
      await open.focus();
      return open.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
