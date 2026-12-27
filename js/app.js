/* Pantallas y navegación: #/  #/isla/x  #/tema/x  #/juego/x/y  #/reto/x  #/repaso  #/examen  #/album  #/familia */
const CARAS = ["🦊", "🐼", "🦖", "🐙", "🦄", "🐯", "🤖", "👽"];
const nuevoPerfil = (nombre, cara) => ({ id: Date.now().toString(36), nombre, cara, estrellas: {}, fallos: {}, tesoros: [], examen: null });
const ir = h => { if (location.hash === h) pantalla(); else location.hash = h; };

function verPerfiles() {
  let cara = CARAS[datos.perfiles.length % CARAS.length];
  app.innerHTML = `<section class="portada"><div class="heroe">${BARCO}${dibujoIsla("hola")}</div><h1>Las islas del inglés</h1>
  ${datos.perfiles.length ? `<p>¿Quién juega?</p><div class="jugadores">${datos.perfiles.map(p => `<button data-id="${p.id}"><span class="emoji" aria-hidden="true">${p.cara}</span>${esc(p.nombre)}</button>`).join("")}</div>` : ""}
  <form class="nuevo" id="nuevo"><label for="nombre">${datos.perfiles.length ? "Nuevo jugador" : "Crea tu jugador para zarpar"}</label><input id="nombre" maxlength="14" placeholder="Tu nombre" autocomplete="off" required><div class="caras" role="group" aria-label="Elige tu personaje">${CARAS.map(c => `<button type="button" aria-pressed="${c === cara}" data-c="${c}">${c}</button>`).join("")}</div><button class="principal">¡Zarpar!</button></form></section>`;
  app.querySelectorAll(".jugadores button").forEach(b => b.onclick = () => { datos.actual = b.dataset.id; guardar(); ir("#/"); });
  app.querySelectorAll(".caras button").forEach(b => b.onclick = () => { cara = b.dataset.c; app.querySelectorAll(".caras button").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  document.getElementById("nuevo").onsubmit = e => {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value.trim(); if (!nombre) return;
    const p = nuevoPerfil(nombre, cara); datos.perfiles.push(p); datos.actual = p.id; guardar(); ir("#/");
  };
}

function verMapa(p) {
  const actual = ISLAS.find(i => !p.tesoros.includes(i.id)) || ISLAS[ISLAS.length - 1];
  const total = ISLAS.reduce((n, i) => n + sumaIsla(p, i), 0), nf = Object.keys(p.fallos).length;
  app.innerHTML = `<header class="barra mapa"><button class="yo" id="cambiar" aria-label="Cambiar de jugador"><span class="emoji" aria-hidden="true">${p.cara}</span>${esc(p.nombre)}</button><h1>Las islas del inglés</h1><nav><b class="total">${estrellas(1, 1)}${total}</b><a href="#/album">Tesoros</a><a href="#/familia">Familia</a><button id="sonido" aria-pressed="${datos.sonido}">Sonido: ${datos.sonido ? "sí" : "no"}</button></nav></header>
  <section class="mar">${ISLAS.map((i, n) => { const s = sumaIsla(p, i), m = maxIsla(i); return `<a class="isla" href="#/isla/${i.id}">${i === actual ? BARCO : ""}${dibujoIsla(i.id)}<span class="cartel"><b>${n + 1}. ${i.nombre}</b><small>${i.lema}</small><span class="tira" role="img" aria-label="${s} de ${m} estrellas"><i style="width:${100 * s / m}%"></i></span>${p.tesoros.includes(i.id) ? `<span class="conseguido" title="Tesoro conseguido">${i.tesoro}</span>` : ""}</span></a>`; }).join("")}</section>
  <section class="repaso"><div><h2>Repaso de fallos</h2><p>${nf >= 3 ? `Hay ${nf} cosas que se te resisten. ¡A por ellas!` : "Cuando falles tres cosas o más, podrás repasarlas aquí."}</p></div>${nf >= 3 ? `<a class="principal" href="#/repaso">Repasar</a>` : ""}</section>`;
  document.getElementById("cambiar").onclick = () => { datos.actual = null; guardar(); pantalla(); };
  document.getElementById("sonido").onclick = () => { datos.sonido = !datos.sonido; guardar(); verMapa(p); };
}

function verIsla(p, i) {
  app.innerHTML = cabecera(i.nombre, "#/") + `<section class="juego ancho"><div class="temas">${i.temas.map(t => `<a href="#/tema/${t.id}"><span class="emoji" aria-hidden="true">${t.icono}</span><b>${t.nombre}</b><small>${sumaTema(p, t)} de ${juegosDe(t).length * 3} estrellas</small></a>`).join("")}</div>
  <a class="reto" href="#/reto/${i.id}"><span class="emoji" aria-hidden="true">${p.tesoros.includes(i.id) ? i.tesoro : "🗝️"}</span><span><b>Reto del tesoro</b><small>${p.tesoros.includes(i.id) ? `Ya tienes ${i.tesoroNombre}. ¿Lo repites?` : `12 preguntas y 3 vidas para ganar ${i.tesoroNombre}`}</small></span></a>
  ${i.id === "castillo" ? `<a class="reto" href="#/examen"><span class="emoji" aria-hidden="true">📜</span><span><b>Examen final</b><small>20 preguntas de todas las islas${p.examen != null ? `. Tu mejor nota: ${p.examen.toLocaleString("es")}` : ""}</small></span></a>` : ""}</section>`;
}

function verTema(p, t) {
  const fila = (en, es, d) => `<button data-decir="${esc(en)}">${ALTAVOZ}<b lang="en">${esc(en)}</b>${dibujo(d)}<span>${esc(es)}</span></button>`;
  app.innerHTML = cabecera(t.nombre, `#/isla/${t.isla.id}`) + `<section class="juego ancho"><div class="juegos">${juegosDe(t).map(j => `<a href="#/juego/${t.id}/${j}"><b>${JUEGOS[j].nombre}</b><small>${JUEGOS[j].texto}</small>${estrellas(estrellasDe(p, t, j))}</a>`).join("")}</div>
  <h2>Aprende antes de jugar</h2>${t.reglas ? `<ul class="reglas">${t.reglas.map(r => `<li>${esc(r)}</li>`).join("")}</ul>` : ""}<p class="solo-sin-voz">Este navegador no tiene voz en inglés. Prueba con Edge o Chrome para poder escuchar.</p>
  ${t.palabras || t.frases ? `<p class="con-voz">Toca una palabra o una frase para escucharla.</p>` : ""}<div class="lista">${(t.palabras || []).map(w => fila(...w)).join("")}</div>${t.frases ? `<div class="lista largas">${t.frases.map(f => fila(...f)).join("")}</div>` : ""}</section>`;
}

function verFin({ titulo, texto, estrellas: n, premio, otra, volver }) {
  limpiar(); sonar(n === 0 ? "mal" : "fin");
  app.innerHTML = `<section class="final">${premio ? `<div class="premio" aria-hidden="true">${premio}</div>` : ""}${n == null ? "" : estrellas(n)}<h1>${esc(titulo)}</h1><p>${esc(texto)}</p><div class="acciones"><button class="principal" id="otra">Jugar otra vez</button><a class="secundario" href="${volver}">Seguir el viaje</a></div></section>`;
  document.getElementById("otra").onclick = otra;
  scrollTo(0, 0);
}

function verJuego(p, t, j) {
  const volver = `#/tema/${t.id}`;
  const fin = r => {
    const antes = temaHecho(p, t), e = p.estrellas[t.id] = p.estrellas[t.id] || {};
    e[j] = Math.max(e[j] || 0, r.estrellas); guardar();
    const nuevo = !antes && temaHecho(p, t);
    verFin({ titulo: ["Try again!", "Good try!", "Well done!", "Amazing!"][r.estrellas], texto: r.texto + (nuevo ? ` ¡Y has ganado el cromo de ${t.nombre}!` : ""), estrellas: r.estrellas, premio: nuevo ? t.icono : "", otra: pantalla, volver });
  };
  if (j === "escucha" || j === "completa") {
    const preguntas = j === "escucha" ? barajar(t.palabras).slice(0, 8).map(w => preguntaPalabra(t, w, "oir")) : barajar(t.completar).slice(0, 8).map(q => preguntaCompletar(t, q));
    return jugarPreguntas({ titulo: JUEGOS[j].nombre, volver, preguntas, fin: r => fin({ estrellas: porFallos(r.fallos), texto: `Aciertos a la primera: ${r.total - r.fallos} de ${r.total}.` }) });
  }
  ({ parejas: jugarParejas, globos: jugarGlobos, deletrea: jugarDeletrea, ordena: jugarOrdena })[j]({ t, volver, fin });
}

function verReto(p, i) {
  const volver = `#/isla/${i.id}`;
  jugarPreguntas({ titulo: "Reto del tesoro", volver, preguntas: mezclaDe(i.temas, 12), vidas: 3, fin: r => {
    if (r.perdido) return verFin({ titulo: "¡Casi!", texto: "Te has quedado sin vidas. Practica un poco y vuelve a por el tesoro.", estrellas: 0, otra: pantalla, volver });
    if (!p.tesoros.includes(i.id)) p.tesoros.push(i.id); guardar();
    verFin({ titulo: "¡Tesoro conseguido!", texto: `Has ganado ${i.tesoroNombre}.`, estrellas: 3 - r.fallos, premio: i.tesoro, otra: pantalla, volver: "#/" });
  } });
}

function verExamen(p) {
  jugarPreguntas({ titulo: "Examen final", volver: "#/isla/castillo", preguntas: mezclaDe(Object.values(TEMAS), 20), sinRepetir: true, fin: r => {
    const nota = (r.total - r.fallos) / 2; p.examen = Math.max(p.examen || 0, nota); guardar();
    verFin({ titulo: `Tu nota: ${nota.toLocaleString("es")} de 10`, texto: `Has acertado ${r.total - r.fallos} de ${r.total}. ${r.fallos ? "Los fallos te esperan en el repaso." : "¡Impecable!"}`, premio: nota >= 5 ? "🏆" : "", otra: pantalla, volver: "#/" });
  } });
}

function verRepaso(p) {
  const claves = Object.entries(p.fallos).sort((a, b) => b[1] - a[1]).map(([k]) => buscarClave(k)).filter(Boolean).slice(0, 10);
  if (!claves.length) return ir("#/");
  const preguntas = claves.map(({ t, tipo, x }) => {
    if (tipo === "p") return preguntaPalabra(t, x);
    if (tipo === "c") return preguntaCompletar(t, x);
    const ops = barajar([x, ...barajar(t.frases.filter(f => f !== x)).slice(0, 2)]);
    return { clave: claveFrase(t, x), titulo: "¿Cómo se dice en inglés?", enunciado: `<b>${esc(x[1])}</b>`, opciones: ops.map(f => ({ html: esc(f[0]), ok: f === x, en: true })), solucion: x[0], voz: x[0] };
  });
  jugarPreguntas({ titulo: "Repaso de fallos", volver: "#/", preguntas: barajar(preguntas), fin: r => verFin({ titulo: "¡Repaso hecho!", texto: `Aciertos a la primera: ${r.total - r.fallos} de ${r.total}.`, estrellas: porFallos(r.fallos), otra: () => ir("#/repaso"), volver: "#/" }) });
}

function verAlbum(p) {
  const todos = Object.values(TEMAS);
  app.innerHTML = cabecera("Tus tesoros", "#/") + `<section class="juego ancho"><h2>Tesoros de las islas</h2><p>Se ganan superando el reto de cada isla.</p><div class="album grandes">${ISLAS.map(i => `<div class="${p.tesoros.includes(i.id) ? "" : "falta"}"><span class="emoji" aria-hidden="true">${i.tesoro}</span><small>${p.tesoros.includes(i.id) ? i.nombre : "Por descubrir"}</small></div>`).join("")}</div>
  <h2>Cromos: ${todos.filter(t => temaHecho(p, t)).length} de ${todos.length}</h2><p>Consigue un cromo al terminar todos los juegos de un tema.</p><div class="album">${todos.map(t => `<div class="${temaHecho(p, t) ? "" : "falta"}"><span class="emoji" aria-hidden="true">${t.icono}</span><small>${t.nombre}</small></div>`).join("")}</div></section>`;
}

function verFamilia() {
  app.innerHTML = cabecera("Para la familia", "#/") + `<section class="juego ancho"><p>Cómo va cada jugador y qué conviene repasar. El progreso se guarda solo en este navegador.</p>${datos.perfiles.map(p => {
    const f = Object.entries(p.fallos).sort((a, b) => b[1] - a[1]).map(([k]) => buscarClave(k)).filter(Boolean).slice(0, 12);
    return `<article class="ficha"><h2><span class="emoji" aria-hidden="true">${p.cara}</span> ${esc(p.nombre)}</h2><div class="barras">${ISLAS.map(i => { const s = sumaIsla(p, i), m = maxIsla(i); return `<div><span>${i.nombre}</span><span class="tira"><i style="width:${100 * s / m}%"></i></span><b>${s}/${m}</b></div>`; }).join("")}</div>
    <p>Examen final: <b>${p.examen == null ? "sin hacer" : `${p.examen.toLocaleString("es")} de 10`}</b></p><h3>Lo que más falla</h3>${f.length ? `<ul class="fallos">${f.map(({ tipo, x }) => `<li><b lang="en">${esc(tipo === "c" ? x[0].replace("___", x[1]) : x[0])}</b> ${esc(tipo === "c" ? x[3] : x[1])}</li>`).join("")}</ul>` : "<p>Nada pendiente por ahora.</p>"}<button class="borrar" data-id="${p.id}">Borrar a ${esc(p.nombre)}</button></article>`;
  }).join("")}</section>`;
  app.querySelectorAll(".borrar").forEach(b => b.onclick = () => {
    if (!b.dataset.seguro) { b.dataset.seguro = 1; b.textContent = "¿Seguro? Se pierde su progreso. Toca otra vez para borrar"; return; }
    datos.perfiles = datos.perfiles.filter(p => p.id !== b.dataset.id); if (datos.actual === b.dataset.id) datos.actual = null; guardar(); pantalla();
  });
}

function pantalla() {
  limpiar(); scrollTo(0, 0);
  const p = perfil(); if (!p) return verPerfiles();
  const [ruta, a, b] = location.hash.replace(/^#\//, "").split("/"), isla = ISLAS.find(i => i.id === a), t = TEMAS[a];
  if (ruta === "isla" && isla) return verIsla(p, isla);
  if (ruta === "reto" && isla) return verReto(p, isla);
  if (ruta === "tema" && t) return verTema(p, t);
  if (ruta === "juego" && t && juegosDe(t).includes(b)) return verJuego(p, t, b);
  if (ruta === "examen") return verExamen(p);
  if (ruta === "repaso") return verRepaso(p);
  if (ruta === "album") return verAlbum(p);
  if (ruta === "familia") return verFamilia();
  verMapa(p);
}
app.addEventListener("click", e => { const b = e.target.closest("[data-decir]"); if (b) decir(b.dataset.decir);
  const ver = e.target.closest(".ver"); if (ver) { ver.previousElementSibling.classList.remove("solo-sin-voz"); ver.remove(); }
});
addEventListener("hashchange", pantalla);
pantalla();
