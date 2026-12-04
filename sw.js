"use strict";
// Incrementar la versión al modificar los archivos precargados.
const PREFIJO = "norte-geo-" + self.registration.scope + "-";
const CACHE = PREFIJO + "v1";
const RECURSOS = ["./index.html", "./styles.css", "./app.js", "./geo-helper.js",
  "./manifest.json", "./relieve.svg", "./icons/icon-192.png", "./icons/icon-512.png"];
const urls = RECURSOS.map(ruta => new URL(ruta, self.registration.scope).href);

self.addEventListener("install", evento => {
  evento.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(RECURSOS.map(ruta => new Request(ruta, {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", evento => {
  evento.waitUntil(caches.keys()
    .then(nombres => Promise.all(nombres.filter(n => n.startsWith(PREFIJO) && n !== CACHE)
      .map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", evento => {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;
  const url = new URL(peticion.url);
  url.search = "";
  if (url.href === self.registration.scope) url.pathname += "index.html";
  if (!urls.includes(url.href)) return;
  evento.respondWith(caches.open(CACHE).then(cache => cache.match(url.href))
    .then(copia => copia || fetch(peticion))
    .catch(() => new Response("Recurso no disponible sin conexión.", {status: 503})));
});
