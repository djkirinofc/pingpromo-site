// Mínimo: deixa instalar como app. Não guarda nada (dados sempre frescos).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
