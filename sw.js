/* Service worker mínimo para que Chrome permita instalar Tribu como app.
   No guarda nada en caché: todo se pide siempre a la red, así las apps se actualizan como siempre. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
