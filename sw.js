const scope = self.registration.scope;
const prefix = "axis-shell:" + scope + ":";
const version = prefix + "v3";
const root = new URL("./", scope).href;
const staticFiles = ["favicon.png", "manifest.webmanifest"].map(path => new URL(path, root).href);

self.addEventListener("install", event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      const response = await fetch(root, { cache: "reload" });
      if (!response.ok) throw Error("Не удалось загрузить приложение");
      const html = await response.clone().text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css|woff2))"/g)].map(
        match => new URL(match[1], root).href,
      );
      await cache.addAll([...assets, ...staticFiles]);
      await cache.put(root, response);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter(name => name.startsWith(prefix) && name !== version).map(name => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(scope))
    return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(version);
        try {
          const response = await fetch(event.request);
          if (response.ok) await cache.put(root, response.clone());
          return response;
        } catch {
          return (await cache.match(root)) ?? Response.error();
        }
      })(),
    );
  } else if (url.pathname.includes("/assets/") || staticFiles.includes(url.href)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(version);
        const saved = await cache.match(url.href);
        if (saved) return saved;
        const response = await fetch(event.request);
        if (response.ok) await cache.put(url.href, response.clone());
        return response;
      })(),
    );
  }
});
