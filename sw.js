// AVANCE.京橋 チームアプリ Service Worker — Web Push 受信専用
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) { data = {}; }
  const title = data.title || "AVANCE.京橋";
  const body = data.body || "新しい投稿があります";
  const url = data.url || "./";
  const tasks = [
    self.registration.showNotification(title, {
      body,
      tag: "avance-team-app",
      renotify: true,
      data: { url },
    }),
  ];
  // ホーム画面アイコンに印を付ける（通知許可済みの端末でのみ表示される）
  // iOSでは引数なしだと表示されないため、数字（1）を明示する
  try {
    if (self.navigator && "setAppBadge" in self.navigator) {
      tasks.push(self.navigator.setAppBadge(1).catch(() => {}));
    } else if ("setAppBadge" in self.registration) {
      tasks.push(self.registration.setAppBadge(1).catch(() => {}));
    }
  } catch (e) { /* 非対応環境では何もしない */ }
  event.waitUntil(Promise.all(tasks));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
