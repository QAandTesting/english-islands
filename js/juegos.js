/* Los juegos. Cada uno recibe el tema (o las preguntas) y llama a fin({estrellas, texto}). */
const cabecera = (titulo, volver) => `<header class="barra"><a class="volver" href="${volver}" aria-label="Volver"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></a><h1>${esc(titulo)}</h1><div class="marcador" id="marcador"></div></header>`;
const porFallos = n => n <= 1 ? 3 : n <= 3 ? 2 : 1;
const marcador = h => document.getElementById("marcador").innerHTML = h;
const progreso = (hechas, total) => marcador(`<span class="tira" role="img" aria-label="${hechas} de ${total}"><i style="width:${100 * hechas / total}%"></i></span>`);

/* Elegir la respuesta: lo usan Escucha, Completa, el reto, el repaso y el examen. */
function jugarPreguntas({ titulo, volver, preguntas, vidas, sinRepetir, fin }) {
  const total = preguntas.length, cola = [...preguntas];
  let hechas = 0, fallos = 0, quedan = vidas;
  app.innerHTML = cabecera(titulo, volver) + `<section class="juego" id="zona"></section>`;
  const zona = document.getElementById("zona");
  const pintarMarcador = () => { progreso(hechas, total); if (vidas) document.getElementById("marcador").insertAdjacentHTML("beforeend", `<span class="vidas" role="img" aria-label="${quedan} vidas">${"❤️".repeat(quedan)}${"🤍".repeat(vidas - quedan)}</span>`); };
  function siguiente() {
    if (vidas && quedan <= 0) return fin({ fallos, total, perdido: true });
    const q = cola.shift();
    if (!q) return fin({ fallos, total });
    pintarMarcador();
    zona.innerHTML = `<p class="guia">${q.titulo}</p><div class="enunciado">${q.enunciado}</div><div class="opciones">${q.opciones.map((o, i) => `<button data-i="${i}" ${o.en ? 'lang="en"' : ""}>${o.html}</button>`).join("")}</div><div class="aviso" role="status" id="aviso"></div>`;
    if (q.oir) decir(q.voz);
    const bot = [...zona.querySelectorAll(".opciones button")];
    bot.forEach((b, i) => b.onclick = () => {
      bot.forEach(x => x.disabled = true);
      const ok = q.opciones[i].ok;
      if (!q.repetida) anotar(q.clave, ok);
      bot[q.opciones.findIndex(o => o.ok)].classList.add("bien");
      const hueco = zona.querySelector(".hueco"); if (hueco) hueco.textContent = q.opciones.find(o => o.ok).html.replace(/&#39;/g, "'");
      sonar(ok ? "bien" : "mal");
      const aviso = document.getElementById("aviso");
      if (ok) { hechas++; pintarMarcador(); if (!q.oir) luego(() => decir(q.voz), 200); aviso.innerHTML = `<p class="ok">${barajar(["Great!", "Well done!", "Perfect!", "Super!", "Yes!"])[0]}</p>`; luego(siguiente, 1500); return; }
      b.classList.add("mal");
      if (!q.repetida) fallos++;
      if (vidas) quedan--;
      if (vidas || sinRepetir) hechas++; else cola.push({ ...q, repetida: true, opciones: barajar(q.opciones) });
      pintarMarcador();
      aviso.innerHTML = `<p><b lang="en">${esc(q.solucion)}</b>${q.tip ? `<br>${esc(q.tip)}` : ""}</p><button class="principal" id="seguir">Seguir</button>`;
      decir(q.voz);
      const s = document.getElementById("seguir"); s.onclick = siguiente; s.focus();
    });
  }
  siguiente();
}

function jugarParejas({ t, volver, fin }) {
  const usadas = [], pares = [];
  for (const w of barajar(t.palabras)) if (pares.length < 6 && !usadas.includes(w[1])) { usadas.push(w[1]); pares.push(w); }
  const cartas = barajar(pares.flatMap(w => [{ w, en: true }, { w }]));
  let abiertas = [], hechas = 0, fallos = 0;
  app.innerHTML = cabecera("Parejas", volver) + `<section class="juego"><p class="guia">Junta cada palabra en inglés con su significado</p><div class="cartas">${cartas.map((c, i) => `<button class="carta" data-i="${i}" aria-label="Carta ${i + 1}"></button>`).join("")}</div></section>`;
  progreso(0, 6);
  const bot = [...app.querySelectorAll(".carta")];
  const tapar = i => { bot[i].className = "carta"; bot[i].innerHTML = ""; bot[i].setAttribute("aria-label", `Carta ${i + 1}`); };
  bot.forEach((b, i) => b.onclick = () => {
    if (abiertas.length === 2 || b.classList.contains("abierta")) return;
    const c = cartas[i];
    b.classList.add("abierta"); if (c.en) b.classList.add("ingles");
    b.innerHTML = c.en ? `<b lang="en">${esc(c.w[0])}</b>` : `${dibujo(c.w[2])}<span>${esc(c.w[1])}</span>`;
    b.setAttribute("aria-label", c.en ? c.w[0] : c.w[1]);
    if (c.en) decir(c.w[0]); else sonar("pop");
    abiertas.push(i);
    if (abiertas.length < 2) return;
    const [x, y] = abiertas;
    if (cartas[x].w === cartas[y].w) {
      bot[x].classList.add("bien"); bot[y].classList.add("bien"); abiertas = []; progreso(++hechas, 6); sonar("bien"); anotar(clavePalabra(t, c.w), true);
      if (hechas === 6) luego(() => fin({ estrellas: fallos <= 6 ? 3 : fallos <= 11 ? 2 : 1, texto: `Has encontrado las 6 parejas con ${fallos} ${fallos === 1 ? "intento fallido" : "intentos fallidos"}.` }), 1000);
    } else { fallos++; luego(() => { tapar(x); tapar(y); abiertas = []; }, 1300); }
  });
}

function jugarGlobos({ t, volver, fin }) {
  const COLOR = ["#ff5a4f", "#ffb92e", "#8a4fd0", "#1e78d8", "#ff6fae"];
  let mazo = [], w, globos = [], puntos = 0, tiempo = 50, antes = 0, raf, espera = 0;
  app.innerHTML = cabecera("Globos", volver) + `<section class="juego ancho"><div class="diana" id="diana"></div><div class="cielo" id="cielo"></div></section>`;
  const cielo = document.getElementById("cielo"), diana = document.getElementById("diana");
  const pintar = () => marcador(`<b class="puntos">${puntos} aciertos</b><b class="reloj">${Math.ceil(tiempo)} s</b>`);
  function ronda() {
    if (!mazo.length) mazo = barajar(t.palabras);
    w = mazo.pop();
    diana.innerHTML = `<small>Explota:</small>${dibujo(w[2])}<b>${esc(w[1])}</b>`;
    const n = cielo.clientWidth < 560 ? 3 : 5, ops = barajar([w, ...otras(t, w, n - 1)]);
    cielo.innerHTML = "";
    globos = ops.map((o, i) => {
      const b = document.createElement("button");
      b.className = "globo"; b.lang = "en"; b.textContent = o[0];
      b.style.cssText = `left:${(i + .5) * 100 / ops.length}%;background:${COLOR[i]};width:${Math.min(94 / ops.length, 32)}%`;
      const g = { b, o, y: -120 - Math.random() * 90, v: cielo.clientHeight / (7.5 + Math.random() * 2) };
      b.onclick = () => tocar(g);
      cielo.append(b); return g;
    });
  }
  function tocar(g) {
    if (espera || g.fuera) return;
    g.fuera = true; g.b.classList.add("pum");
    const ok = g.o === w;
    sonar(ok ? "bien" : "mal"); anotar(clavePalabra(t, w), ok);
    if (ok) { puntos++; decir(w[0]); espera = .8; } else tiempo = Math.max(0, tiempo - 3);
    pintar();
  }
  function paso(ahora) {
    const dt = Math.min(.05, (ahora - antes) / 1000 || 0); antes = ahora;
    tiempo -= dt;
    if (espera) { espera -= dt; if (espera <= 0) { espera = 0; ronda(); } }
    else {
      globos.forEach(g => { g.y += g.v * dt; g.b.style.transform = `translate(-50%,${-g.y}px)`; });
      const bueno = globos.find(g => g.o === w);
      if (bueno && bueno.y > cielo.clientHeight + 10) { anotar(clavePalabra(t, w), false); diana.innerHTML = `<small>Era:</small><b lang="en">${esc(w[0])}</b>`; espera = 1.4; }
    }
    pintar();
    if (tiempo <= 0) return fin({ estrellas: puntos >= 10 ? 3 : puntos >= 6 ? 2 : puntos ? 1 : 0, texto: `Has explotado ${puntos} ${puntos === 1 ? "globo correcto" : "globos correctos"}.` });
    raf = requestAnimationFrame(paso);
  }
  cielo.innerHTML = `<div class="empezar"><p>Lee la palabra en español y explota el globo que la dice en inglés. Si te equivocas, pierdes 3 segundos.</p><button class="principal" id="ya">¡Empezar!</button></div>`;
  diana.innerHTML = `<b>¿Preparados?</b>`; pintar();
  document.getElementById("ya").onclick = () => { ronda(); antes = performance.now(); raf = requestAnimationFrame(paso); };
  alSalir(() => cancelAnimationFrame(raf));
}

function jugarDeletrea({ t, volver, fin }) {
  const lista = barajar(deletreables(t)).slice(0, 6);
  let n = 0, malas = 0;
  app.innerHTML = cabecera("Deletrea", volver) + `<section class="juego" id="zona"></section>`;
  const zona = document.getElementById("zona");
  let tecla = null;
  const alPulsar = e => { if (tecla && e.key.length === 1 && !e.ctrlKey && !e.metaKey) tecla(e.key.toLowerCase()); };
  addEventListener("keydown", alPulsar); alSalir(() => removeEventListener("keydown", alPulsar));
  function siguiente() {
    if (n === lista.length) return fin({ estrellas: porFallos(malas), texto: malas ? `Palabras con algún fallo: ${malas} de ${lista.length}.` : "¡Ni una letra mal!" });
    progreso(n, lista.length);
    const w = lista[n], letras = [...w[0]];
    let pos = 0, tropiezos = 0;
    zona.innerHTML = `<p class="guia">Toca las letras en orden (o usa el teclado)</p><div class="enunciado">${dibujo(w[2])}<b>${esc(w[1])}</b><button class="altavoz mini" data-decir="${esc(w[0])}" aria-label="Escuchar la palabra">${ALTAVOZ}</button></div><div class="huecos" lang="en">${letras.map(() => "<span></span>").join("")}</div><div class="fichas" lang="en">${barajar(letras).map(l => `<button>${l}</button>`).join("")}</div>`;
    const huecos = [...zona.querySelectorAll(".huecos span")], fichas = [...zona.querySelectorAll(".fichas button")];
    function probar(b) {
      if (pos >= letras.length) return;
      if (b && !b.disabled && b.textContent === letras[pos]) {
        huecos[pos++].textContent = b.textContent; b.disabled = true; sonar("pop");
        if (pos === letras.length) {
          tecla = null; huecos.forEach(h => h.classList.add("bien")); sonar("bien"); decir(w[0]);
          anotar(clavePalabra(t, w), tropiezos < 2); if (tropiezos >= 2) malas++;
          n++; luego(siguiente, 1500);
        }
      } else {
        tropiezos++; sonar("mal");
        if (b) { b.classList.remove("tiembla"); void b.offsetWidth; b.classList.add("tiembla"); }
        if (tropiezos >= 3) fichas.find(f => !f.disabled && f.textContent === letras[pos]).classList.add("pista");
      }
    }
    fichas.forEach(b => b.onclick = () => probar(b));
    tecla = k => { const libres = fichas.filter(f => !f.disabled && f.textContent.toLowerCase() === k); if (libres.length) probar(libres.find(f => f.textContent === letras[pos]) || libres[0]); };
  }
  siguiente();
}

function jugarOrdena({ t, volver, fin }) {
  const lista = barajar(t.frases).slice(0, 6);
  let n = 0, malas = 0;
  app.innerHTML = cabecera("Ordena la frase", volver) + `<section class="juego" id="zona"></section>`;
  const zona = document.getElementById("zona");
  function siguiente() {
    if (n === lista.length) return fin({ estrellas: porFallos(malas), texto: malas ? `Frases con algún fallo: ${malas} de ${lista.length}.` : "¡Todas las frases a la primera!" });
    progreso(n, lista.length);
    const f = lista[n], piezas = f[0].split(" ");
    let mezcla = barajar(piezas.map((p, i) => i));
    if (mezcla.every((x, i) => x === i)) mezcla.reverse();
    let puestas = [], intentos = 0;
    zona.innerHTML = `<p class="guia">Toca las palabras en orden. Toca una ya puesta para quitarla.</p><div class="enunciado"><b>${esc(f[1])}</b></div><div class="renglon" id="renglon" lang="en"></div><div class="fichas palabras" id="banco" lang="en"></div><div class="aviso" role="status" id="aviso"></div>`;
    const renglon = document.getElementById("renglon"), banco = document.getElementById("banco"), aviso = document.getElementById("aviso");
    function pintar() {
      renglon.innerHTML = puestas.map(i => `<button data-i="${i}">${esc(piezas[i])}</button>`).join("");
      banco.innerHTML = mezcla.map(i => `<button data-i="${i}" ${puestas.includes(i) ? "disabled" : ""}>${esc(piezas[i])}</button>`).join("");
      renglon.querySelectorAll("button").forEach(b => b.onclick = () => { puestas = puestas.filter(i => i !== +b.dataset.i); aviso.innerHTML = ""; pintar(); });
      banco.querySelectorAll("button").forEach(b => b.onclick = () => { puestas.push(+b.dataset.i); sonar("pop"); pintar(); if (puestas.length === piezas.length) comprobar(); });
    }
    function terminar(ok) { anotar(claveFrase(t, f), ok); if (!ok) malas++; n++; }
    function comprobar() {
      const ok = puestas.map(i => piezas[i]).join(" ") === f[0];
      if (ok) {
        renglon.classList.add("bien"); renglon.querySelectorAll("button").forEach(b => b.disabled = true);
        sonar("bien"); decir(f[0]); terminar(!intentos); aviso.innerHTML = `<p class="ok">Well done!</p>`; luego(siguiente, 2000);
      } else if (!intentos++) { sonar("mal"); aviso.innerHTML = `<p>Casi. Quita alguna palabra y prueba otra vez.</p>`; }
      else {
        sonar("mal"); decir(f[0]); renglon.querySelectorAll("button").forEach(b => b.disabled = true);
        aviso.innerHTML = `<p>Es así: <b lang="en">${esc(f[0])}</b></p><button class="principal" id="seguir">Seguir</button>`;
        terminar(false); const s = document.getElementById("seguir"); s.onclick = siguiente; s.focus();
      }
    }
    pintar();
  }
  siguiente();
}
