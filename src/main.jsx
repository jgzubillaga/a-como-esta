import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

// Sin service worker: la app se sirve siempre fresca y el navegador muestra
// sus propios errores de red. Aquí solo se limpia el que quedó instalado en
// versiones anteriores, que tapaba los fallos de conexión con un mensaje
// técnico ("FetchEvent.respondWith received an error").
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((r) => r.unregister())))
      .catch(() => {})
  })
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)