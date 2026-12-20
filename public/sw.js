// Este service worker ya no se usa: la app funciona como un sitio normal y
// el navegador muestra sus propios errores de red. Antes interceptaba todas
// las peticiones y, cuando la red fallaba, Safari mostraba
// "FetchEvent.respondWith received an error: TypeError: Load failed".
// Se deja este archivo solo para que los dispositivos que aún lo tengan
// instalado se libren de él en cuanto se actualice.

// No hay ningún listener de "fetch" aquí: sin respondWith no existe forma de
// que este archivo produzca ese error. La red la maneja el navegador.

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      } catch (e) {
        // sin cachés que borrar
      }
      try {
        // Toma el control de las pestañas ya abiertas, para que la siguiente
        // carga no vuelva a pasar por ningún service worker.
        await self.clients.claim();
      } catch (e) {
        // sin pestañas que reclamar
      }
      try {
        await self.registration.unregister();
      } catch (e) {
        // ya estaba dado de baja
      }
    })()
  );
});
