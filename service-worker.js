// service-worker.js — gerado pelo Mini SK em 11/12/2026, 11:58:21
// Não precisa mexer: ele guarda sozinho o que o app usa.
const PREFIXO = 'sk-meu-caminho-1-';
const CACHE = PREFIXO + 'mxj4244t';
// Lista feita automaticamente (para funcionar sem internet logo após instalar)
const GUARDAR = [
  "./",
  "./favicon.ico",
  "./icons/apple-touch-icon.png",
  "./icons/icon-16.png",
  "./icons/icon-32.png",
  "./icons/icon-48.png",
  "./icons/icon-72.png",
  "./icons/icon-96.png",
  "./icons/icon-128.png",
  "./icons/icon-144.png",
  "./icons/icon-152.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-384.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/maskable.svg",
  "./index.html",
  "./LEIA-ME.md",
  "./manifest.json",
  "./Meu-Caminho-11-12-A/css/app.css",
  "./Meu-Caminho-11-12-A/favicon.ico",
  "./Meu-Caminho-11-12-A/icons/apple-touch-icon.png",
  "./Meu-Caminho-11-12-A/icons/icon-16.png",
  "./Meu-Caminho-11-12-A/icons/icon-32.png",
  "./Meu-Caminho-11-12-A/icons/icon-48.png",
  "./Meu-Caminho-11-12-A/icons/icon-72.png",
  "./Meu-Caminho-11-12-A/icons/icon-96.png",
  "./Meu-Caminho-11-12-A/icons/icon-128.png",
  "./Meu-Caminho-11-12-A/icons/icon-144.png",
  "./Meu-Caminho-11-12-A/icons/icon-152.png",
  "./Meu-Caminho-11-12-A/icons/icon-180.png",
  "./Meu-Caminho-11-12-A/icons/icon-192.png",
  "./Meu-Caminho-11-12-A/icons/icon-384.png",
  "./Meu-Caminho-11-12-A/icons/icon-512.png",
  "./Meu-Caminho-11-12-A/icons/icon.svg",
  "./Meu-Caminho-11-12-A/icons/maskable-192.png",
  "./Meu-Caminho-11-12-A/icons/maskable-512.png",
  "./Meu-Caminho-11-12-A/icons/maskable.svg",
  "./Meu-Caminho-11-12-A/index.html",
  "./Meu-Caminho-11-12-A/js/00-nucleo.js",
  "./Meu-Caminho-11-12-A/js/05-dados.js",
  "./Meu-Caminho-11-12-A/js/10-hoje.js",
  "./Meu-Caminho-11-12-A/js/20-conversar.js",
  "./Meu-Caminho-11-12-A/js/30-roteiro.js",
  "./Meu-Caminho-11-12-A/js/40-consultas.js",
  "./Meu-Caminho-11-12-A/js/50-progresso.js",
  "./Meu-Caminho-11-12-A/js/60-ajuda.js",
  "./Meu-Caminho-11-12-A/js/99-iniciar.js",
  "./Meu-Caminho-11-12-A/LEIA-ME.md",
  "./Meu-Caminho-11-12-A/manifest.json",
  "./Meu-Caminho-11-12-A/meu-caminho-um-arquivo.html",
  "./Meu-Caminho-11-12-A/montar.py",
  "./Meu-Caminho-11-12-A/service-worker.js",
  "./PLANO.md",
  "./RECEITA.md"
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(GUARDAR.map((u) => c.add(u).catch(() => null)))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIXO) && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primeiro a internet (sempre a versão nova); sem internet, a cópia guardada.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then((c) => c.put(req, copia)); }
      // Igual ao Workbox da Replit: página que não existe (rota do app) abre o index
      if (res.status === 404 && req.mode === 'navigate') return caches.match('./').then((r) => r || fetch('./'));
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === 'navigate' ? caches.match('./') : undefined)))
  );
});
