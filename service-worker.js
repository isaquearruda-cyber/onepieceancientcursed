const CACHE_NAME = "one-piece-rpg-app-v67";
const CACHE_PREFIX = "one-piece-rpg-app-";

const APP_SHELL = [
  "./campanha-unity.js?v=oficial1",
  "./malha-unity.js?v=oficial1",
  "./campanha-unity.css?v=oficial1",
  "./equipagem.js?v=brisa1",
  "./movimento.js?v=bruma1",
  "./",
  "./index.html",
  "./relicario.js?v=brisa1",
  "./materiais.js?v=bruma1",
  "./lente.js?v=bruma1",
  "./relicario.css?v=brisa1",
  "./turno.css?v=aura1",
  "./trilhas.js?v=terra2",
  "./turno.js?v=aura1",
  "./ilha.html",
  "./fauna.js?v=luz1",
  "./paisagem.js?v=bruma1",
  "./costa-arte.js?v=bruma1",
  "./regioes.js?v=brisa1",
  "./expedicao.js?v=brisa1",
  "./interiores.js?v=vento1",
  "./guardioes.js?v=luz1",
  "./expedicao.css?v=mare1",
  "./tripulacoes.js?v=terra2",
  "./costa.js?v=oficial1",
  "./costa.css?v=brisa1",
  "./governo.html",
  "./linhagens.js?v=mare1",
  "./poderes.js?v=saga1",
  "./palco-vivo.css?v=saga1",
  "./porto-livre.js?v=saga1",
  "./palco-vivo.js?v=luz1",
  "./contratos.js?v=terra2",
  "./missoes.js?v=saga1",
  "./assets/img/referencias/1.webp",
  "./assets/img/referencias/10.webp",
  "./assets/img/referencias/11.webp",
  "./assets/img/referencias/14.webp",
  "./assets/img/referencias/19.webp",
  "./assets/img/referencias/2.webp",
  "./assets/img/referencias/22.webp",
  "./assets/img/referencias/24.webp",
  "./assets/img/referencias/3.webp",
  "./assets/img/referencias/33.webp",
  "./assets/img/referencias/36.webp",
  "./assets/img/referencias/37.webp",
  "./assets/img/referencias/38.webp",
  "./assets/img/referencias/4.webp",
  "./assets/img/referencias/40.webp",
  "./assets/img/referencias/45.webp",
  "./assets/img/referencias/49.webp",
  "./assets/img/referencias/5.webp",
  "./assets/img/referencias/50.webp",
  "./assets/img/referencias/51.webp",
  "./assets/img/referencias/52.webp",
  "./assets/img/referencias/53.webp",
  "./assets/img/referencias/54.webp",
  "./assets/img/referencias/55.webp",
  "./assets/img/referencias/56.webp",
  "./assets/img/referencias/57.webp",
  "./assets/img/referencias/58.webp",
  "./assets/img/referencias/59.webp",
  "./assets/img/referencias/6.webp",
  "./assets/img/referencias/60.webp",
  "./assets/img/referencias/61.webp",
  "./assets/img/referencias/62.webp",
  "./assets/img/referencias/63.webp",
  "./assets/img/referencias/7.webp",
  "./assets/img/referencias/8.webp",
  "./assets/img/referencias/9.webp",
  "./porto-livre.html",

  "./assets/vendor/three.min.js",
  "./assets/img/onda/entrada.webp",
  "./assets/img/onda/lia.webp",
  "./assets/img/onda/feras.webp",
  "./assets/img/onda/interiores.webp",
  "./assets/img/onda/itens1.webp",
  "./assets/img/onda/itens2.webp",
  "./assets/img/onda/itens3.webp",
  "./assets/img/onda/itens4.webp",
  "./assets/img/onda/itens5.webp",
  "./assets/img/onda/itens6.webp",
  "./assets/img/onda/itens7.webp",
  "./assets/img/onda/itens8.webp",
  "./inicio.css?v=mare1",
  "./inicio.js?v=oficial1",
  "./guia.js?v=vento1",
  "./assets/characters/mare/elenco.js?v=mare1",
  "./assets/characters/mare/oclusao.js?v=luz1",
  "./assets/characters/mare/distancia.js?v=bruma1",
  "./mare.js?v=bruma1",
  "./modelo.js?v=luz1",
  "./onda.css?v=saga1",
  "./onda.js?v=terra2",
  "./governo.js?v=terra2",
  "./jornada-viva.js?v=terra2",
  "./mergulho.js?v=vento1",
  "./mar-vivo.js?v=terra2",
  "./download.html",
  "./rumo.css?v=1",
  "./bordo.js?v=vento1",
  "./armazem.js?v=brisa1",
  "./navio.html",
  "./aventuras.html",
  "./conselho.html",
  "./navio.js?v=terra2",
  "./aventuras.js?v=terra2",
  "./conselho.js?v=1",
  "./assets/img/rumo/abismo.webp",
  "./assets/img/rumo/armazem.webp",
  "./assets/img/rumo/navio.webp",
  "./assets/img/rumo/terras.webp",
  "./assets/audio/mares/calm.mp3",
  "./assets/audio/mares/east.mp3",
  "./assets/audio/mares/north.mp3",
  "./assets/audio/mares/novo.mp3",
  "./assets/audio/mares/paraiso.mp3",
  "./assets/audio/mares/red.mp3",
  "./assets/audio/mares/reverse.mp3",
  "./assets/audio/mares/skypiea.mp3",
  "./assets/audio/mares/south.mp3",
  "./assets/audio/mares/west.mp3",
  "./lobby.html",
  "./lobby.css?v=porto1",
  "./lobby.js?v=oficial1",
  "./musica-fundo.js?v=aura1",
  "./assets/fonts/barlow-condensed/bold.woff2",
  "./assets/fonts/barlow-condensed/extrabold-italic.woff2",
  "./assets/img/porto/enseada.webp",
  "./assets/img/porto/capitao.webp",
  "./assets/img/porto/icones.webp",
  "./assets/img/porto/tempestade.webp",
  "./assets/mares/mar-paraiso.webp",
  "./viagem.css?v=1",
  "./viagem.js?v=terra2",
  "./mar-rota.js?v=vento1",
  "./mar-rota.css?v=1",
  "./mares-dados.js?v=vento1",
  "./acao.css?v=1",
  "./inventario.css?v=onda1",
  "./notificacoes.html",
  "./beta-recompensas.html",
  "./assets/img/viagem/atlas.webp",
  "./assets/img/viagem/cabine.webp",
  "./assets/img/viagem/ilhas.webp",
  "./assets/img/viagem/itens.webp",
  "./assets/img/viagem/rival.webp",
  "./assets/mares/mar-calm.webp",
  "./assets/mares/mar-novo.webp",
  "./assets/mares/mar-red.webp",
  "./assets/mares/mar-reverse.webp",
  "./assets/mares/mar-skypiea.webp",
  "./era.css?v=1",
  "./era.js?v=brisa1",
  "./viagem.css?v=2",
  "./mochila.js?v=aura1",
  "./duelo.js?v=saga1",
  "./frota.js?v=1",
  "./combate-naval.js?v=terra2",
  "./oceano.js?v=mare1",
  "./gazeta.js?v=onda1",
  "./cidade.js?v=terra2",
  "./gazeta.html",
  "./cidade.html",
  "./assets/img/era/cidade.webp",
  "./assets/img/era/deserto.webp",
  "./assets/img/era/encontros.webp",
  "./assets/img/era/inverno.webp",
  "./assets/img/era/mensageiro.webp",
  "./mundo.html",
  "./aventura.html",
  "./inventario.html",
  "./atributos.html",
  "./habilidades.html",
  "./missoes.html",
  "./batalha.html",
  "./treinos.html",
  "./biblioteca-itens.html",
  "./amigos.html",
  "./eventos.html",
  "./correio.html",
  "./perfil.html",
  "./loja.html",
  "./conquistas.html",
  "./bando.html",
  "./mar-east.html",
  "./mar-north.html",
  "./mar-south.html",
  "./mar-west.html",
  "./mar-reverse.html",
  "./mar-calm.html",
  "./mar-paraiso.html",
  "./mar-skypiea.html",
  "./mar-novo.html",
  "./mar-red.html",
  "./estilo.css",
  "./estilo.css?v=20260705-unlock1",
  "./estilo.css?v=20260619-game28",
  "./rpg-sistemas.js?v=20260626-sync1",
  "./banco-personagens.js?v=20260626-sync1",
  "./personagens-publicos.json?v=20260626-sync1",
  "./assets/vendor/canvas-confetti/confetti.browser.js",
  "./assets/vendor/phaser/phaser.min.js",
  "./assets/vendor/nprogress/nprogress.css",
  "./assets/vendor/nprogress/nprogress.js",
  "./supabase-config.js",
  "./mares-dados.js",
  "./mar-rota.js",
  "./mar-rota.css",
  "./downloads/one-piece-rpg-pc-app.html",
  "./downloads/one-piece-rpg-android-app.html",
  "./downloads/one-piece-rpg-ios-app.html",
  "./fundo-login.jpeg",

  "./assets/img/app-logo-source.jpeg",
  "./assets/img/app-logo-192.png",
  "./assets/img/app-logo-512.png",
  "./assets/img/loading/luffy-loader.gif",
  "./favicon.ico",
  "./assets/img/menu-lobby.jpeg",
  "./assets/img/botao-entrar-aventura.jpeg",
  "./assets/img/botao-registros.jpeg",
  "./assets/img/menu-game/atributos.webp",
  "./assets/img/menu-game/inventario.webp",
  "./assets/img/menu-game/lojas.webp",
  "./assets/img/menu-game/eventos.webp",
  "./assets/img/menu-game/missoes.webp",
  "./assets/img/menu-game/treinos.webp",
  "./assets/img/menu-game/habilidades.webp",
  "./assets/img/menu-game/amigos.webp",
  "./assets/img/menu-game/organizacao.webp",
  "./assets/img/menu-game/aparencia.webp",
  "./assets/img/menu-game/ajustes.webp",
  "./assets/img/menu-game/viagem.webp",
  "./assets/img/inventario/todos.webp",
  "./assets/img/inventario/alimentacao.webp",
  "./assets/img/inventario/armamentos.webp",
  "./assets/img/inventario/equipamentos.webp",
  "./assets/img/inventario/vestimentas.webp",
  "./assets/img/inventario/medicinais.webp",
  "./assets/img/inventario/ferramentas.webp",
  "./assets/img/inventario/navegacao.webp",
  "./assets/img/inventario/recursos.webp",
  "./assets/img/inventario/nauticos.webp",
  "./assets/img/inventario/tesouros.webp",
  "./assets/img/inventario/documentos.webp",
  "./assets/img/inventario/especiais.webp",
  "./assets/img/inventario/consumiveis.webp",
  "./assets/img/inventario/tecnologicos.webp",
  "./assets/img/inventario/materiais.webp",
  "./assets/img/inventario/berris.webp",
  "./assets/img/inventario/cacaepesca.webp",
  "./assets/mares/mar-sprite.webp",
  "./assets/mares/mar-east.webp",
  "./assets/mares/mar-north.webp",
  "./assets/mares/mar-south.webp",
  "./assets/mares/mar-west.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((key) => key === CACHE_NAME ? false : key.startsWith(CACHE_PREFIX) || key.includes("one-piece"))
        .map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function salvarNoCache(request, response) {
  if (!response || !response.ok) return response;
  if (deveBuscarSempreNaRede(request)) return response;
  const copy = response.clone();
  caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  return response;
}

function deveBuscarSempreNaRede(request) {
  const destino = new URL(request.url);
  const aceitaHtml = request.headers.get("accept") || "";
  return request.mode === "navigate" ||
    aceitaHtml.includes("text/html") ||
    destino.pathname.endsWith(".html") ||
    destino.pathname.endsWith(".css") ||
    destino.pathname.endsWith(".js") ||
    destino.pathname.endsWith(".json") ||
    destino.pathname.endsWith(".webmanifest");
}

function buscarRedePrimeiro(event) {
  const request = deveBuscarSempreNaRede(event.request)
    ? new Request(event.request, { cache: "no-store" })
    : event.request;

  return fetch(request)
    .then((response) => salvarNoCache(event.request, response))
    .catch(() => caches.match(event.request).then((cached) => {
      if (cached) return cached;
      if (event.request.mode === "navigate") {
        return caches.match(event.request, {ignoreSearch:true}).then((pagina) => pagina || caches.match("./index.html"));
      }
      return caches.match("./assets/img/app-logo-192.png");
    }));
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.headers.has("range") || new URL(event.request.url).origin!==location.origin) return;
  // O navegador revalida a compilação junto com os modelos sob demanda.
  if (/\/(unity|UnityMare\/Assets\/StreamingAssets|UnityMare\/Builds\/Web)\//.test(new URL(event.request.url).pathname)) return;
  if(/(fundo-login\.mp4|drums-of-liberation\.mp3)$/.test(new URL(event.request.url).pathname))return;

  if (deveBuscarSempreNaRede(event.request)) {
    event.respondWith(buscarRedePrimeiro(event));
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || buscarRedePrimeiro(event))
  );
});
