const VERSAO = '1473ad93a469', ARQUIVOS = ["./","assets/barlow-condensed-latin-600-normal-DepVgxBB.woff2","assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","assets/barlow-latin-500-normal-BPAOfeC8.woff2","assets/barlow-latin-600-normal-DILqtrty.woff2","assets/barlow-latin-700-normal-A9pxMQ4z.woff2","assets/index-Cry2Tr5K.css","assets/index-_QgKv0ck.js","assets/scene-DTatSGDj.js","icone.svg","icones/apple-180.png","icones/favicon-48.png","icones/icone-192.png","icones/icone-512.png","icones/recorte-192.png","icones/recorte-512.png","manifest.webmanifest","models/estadio.glb","models/jogador.glb","models/pedra_o.glb","models/pedra_x.glb"];
// Service worker: o jogo abre sem internet. VERSAO e ARQUIVOS são preenchidos na compilação (vite.config.js).
/* global VERSAO, ARQUIVOS */
const CAIXA = `curling-${VERSAO}`;
self.addEventListener('install', (ev) => {
  ev.waitUntil(caches.open(CAIXA).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (ev) => {
  ev.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('curling-') && k !== CAIXA).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/** A página vem sempre da rede, para a versão nova chegar logo; sem rede (ou lenta demais), vale a guardada. */
async function pagina(req) {
  const guardada = await (await caches.open(CAIXA)).match('./', { ignoreVary: true });
  const rede = fetch(req).then((r) => (r.ok || !guardada ? r : guardada));
  if (!guardada) return rede;
  return Promise.race([rede.catch(() => guardada), new Promise((r) => setTimeout(() => r(guardada), 4000))]);
}
self.addEventListener('fetch', (ev) => {
  const req = ev.request, url = new URL(req.url), base = new URL(self.registration.scope);
  if (req.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (req.mode === 'navigate') { if (url.pathname === base.pathname || url.pathname === `${base.pathname}index.html`) ev.respondWith(pagina(req)); return; }
  ev.respondWith(caches.open(CAIXA).then((c) => c.match(req, { ignoreVary: true })).then((r) => r || fetch(req)));
});
