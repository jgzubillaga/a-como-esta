// Service worker mínimo: habilita la instalación de la app.
// No guarda copias en caché, así siempre se sirve la versión más reciente.
//
// Importante: si el fetch falla (sin señal, DNS, red móvil inestable) no se
// puede dejar la promesa de respondWith rechazada, porque Safari muestra
// "FetchEvent.respondWith received an error: TypeError: Load failed" en vez
// de su propia pantalla de error. Por eso cada fallo se convierte en un
// error de red normal (Response.error()).

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(() => Response.error())
  );
});
