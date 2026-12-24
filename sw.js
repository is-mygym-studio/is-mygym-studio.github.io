const cacheName = "studio-beta-09f48fc5ff56bc27f235";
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
  const path = u.pathname === "/index.html" ? "/" : u.pathname;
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
