// Este service worker ya no se usa: la app funciona como un sitio normal y
// el navegador muestra sus propios errores de red. Antes interceptaba todas
// las peticiones y, cuando la red fallaba, Safari mostraba
// "FetchEvent.respondWith received an error: TypeError: Load failed".
// Se deja este archivo solo para que los dispositivos que aún lo tengan
// instalado se libren de él en cuanto se actualice.

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch (e) {
        // sin cachés que borrar
      }
      await self.registration.unregister();
    })()
  );
});
