const cacheName = "studio-beta-dc28156f87a36a719b45";
const paths = ["/", "/semana.html"];
self.oninstall = (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(cacheName);
      await c.addAll(
        paths.map((path) => new Request(path, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("studio-beta-") && key !== cacheName)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  );
self.onfetch = (e) => {
  const u = new URL(e.request.url);
  const path = ["/index.html", "/studio.html"].includes(u.pathname) ? "/" : u.pathname;
  if (
    e.request.mode !== "navigate" ||
    u.origin !== location.origin ||
    !paths.includes(path)
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName);
      try {
        const target = path === "/" && u.searchParams.has("actualizar") ? u.href : path;
        const r = await fetch(target, { cache: "no-store" });
        if (r.ok) {
          await c.put(path, r.clone());
          return r;
        }
      } catch {}
      return (await c.match(path)) || Response.error();
    })(),
  );
};
