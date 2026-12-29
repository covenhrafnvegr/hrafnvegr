importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

/* Guarda a página no aparelho, para o app abrir mesmo sem internet. Com internet, vale sempre a versão do site.
   Os dados do coven não passam por aqui: só os arquivos públicos da página. */
const GUARDADO = "hrafnvegr-pagina";
self.addEventListener("install", e => e.waitUntil(
  caches.open(GUARDADO).then(c => Promise.all(["./", "config.js", "emblema.png", "icone-192.png", "manifest.webmanifest"].map(x => c.add(x).catch(() => {}))))
));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !url.href.startsWith(self.registration.scope)) return;
  const chave = e.request.mode === "navigate" ? self.registration.scope : url.origin + url.pathname;
  const pedido = e.request.mode === "navigate" ? url.href : e.request;      // sempre confere com o site se há versão nova
  e.respondWith(fetch(pedido, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(GUARDADO).then(c => c.put(chave, copia))); }
    return r;
  }).catch(async falha => { const r = await (await caches.open(GUARDADO)).match(chave); if (r) return r; throw falha; }));
});
