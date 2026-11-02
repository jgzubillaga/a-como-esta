// Service worker mínimo: habilita la instalación de la app.
// No guarda copias en caché, así siempre se sirve la versión más reciente.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(fetch(event.request));
});
