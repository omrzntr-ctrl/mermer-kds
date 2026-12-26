// mobil.py üretir; elle değiştirmeyin.
const ONBELLEK = "kds-c6c6b4e7f59d", DOSYALAR = ["./", "index.html", "stil.css", "veri.js", "motor.js", "app.js", "manifest.webmanifest", "simge-192.png", "simge-512.png", "simge-maske.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR.map(d => new Request(d, {cache: "reload"}))))));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("kds-") && x !== ONBELLEK).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("message", e => { if (e.data === "gec") self.skipWaiting(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(ONBELLEK).then(c => c.match(e.request, {ignoreSearch: true})).then(y => y || fetch(e.request)));
});
