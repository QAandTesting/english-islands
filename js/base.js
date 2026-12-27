/* Utilidades comunes: guardar progreso, voz, sonidos y preparación de preguntas. */
const app = document.getElementById("app");
const TEMAS = {};
ISLAS.forEach(i => i.temas.forEach(t => { t.isla = i; TEMAS[t.id] = t; }));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const barajar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dibujo = p => !p ? "" : p[0] === "#" ? `<span class="muestra" style="background:${p}"></span>` : `<span class="emoji" aria-hidden="true">${p}</span>`;
const estrellas = (n, max = 3) => `<span class="estrellas" role="img" aria-label="${n} de ${max} estrellas">${Array.from({ length: max }, (_, i) => `<svg viewBox="0 0 24 24" class="${i < n ? "si" : ""}"><path d="M12 2l3 6.600 7.200.8-5.400 4.800 1.500 7.100L12 17.700 5.700 21.300l1.500-7.100L1.800 9.400 9 8.600z"/></svg>`).join("")}</span>`;

/* ---------- progreso (se queda en este navegador) ---------- */
const CLAVE = "islas-ingles-v1";
let datos = { perfiles: [], actual: null, sonido: true };
try { datos = Object.assign(datos, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) { }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { } };
const perfil = () => datos.perfiles.find(p => p.id === datos.actual);

const JUEGOS = {
  parejas: { nombre: "Parejas", texto: "Encuentra cada palabra y su significado", hay: t => t.palabras },
  escucha: { nombre: "Escucha", texto: "Oye la palabra y elige qué significa", hay: t => t.palabras },
  globos: { nombre: "Globos", texto: "Explota el globo correcto antes de que se escape", hay: t => t.palabras },
  deletrea: { nombre: "Deletrea", texto: "Forma la palabra letra a letra", hay: t => t.palabras && deletreables(t).length >= 5 },
  completa: { nombre: "Completa", texto: "Elige la palabra que falta", hay: t => t.completar },
  ordena: { nombre: "Ordena la frase", texto: "Pon las palabras en su sitio", hay: t => t.frases }
};
const deletreables = t => t.palabras.filter(p => /^[A-Za-z]{3,10}$/.test(p[0]));
const juegosDe = t => Object.keys(JUEGOS).filter(j => JUEGOS[j].hay(t));
const estrellasDe = (p, t, j) => (p.estrellas[t.id] || {})[j] || 0;
const sumaTema = (p, t) => juegosDe(t).reduce((n, j) => n + estrellasDe(p, t, j), 0);
const temaHecho = (p, t) => juegosDe(t).every(j => estrellasDe(p, t, j) > 0);
const sumaIsla = (p, i) => i.temas.reduce((n, t) => n + sumaTema(p, t), 0);
const maxIsla = i => i.temas.reduce((n, t) => n + juegosDe(t).length * 3, 0);

/* Los fallos se guardan para repasarlos; al acertar van desapareciendo. */
function anotar(clave, bien) {
  const p = perfil(); if (!p || !clave) return;
  if (bien) { if (p.fallos[clave]) { p.fallos[clave]--; if (!p.fallos[clave]) delete p.fallos[clave]; } }
  else p.fallos[clave] = Math.min(3, (p.fallos[clave] || 0) + 1);
  guardar();
}
const clavePalabra = (t, w) => `${t.id}|p|${w[0]}`;
const claveCompletar = (t, q) => `${t.id}|c|${q[0]}`;
const claveFrase = (t, f) => `${t.id}|f|${f[0]}`;
function buscarClave(k) {
  const [id, tipo, ...r] = k.split("|"), txt = r.join("|"), t = TEMAS[id];
  if (!t) return null;
  const x = ((tipo === "p" ? t.palabras : tipo === "c" ? t.completar : t.frases) || []).find(e => e[0] === txt);
  return x && { t, tipo, x };
}

/* ---------- voz en inglés ---------- */
let voz = null;
const hayVoz = "speechSynthesis" in window;
function buscarVoz() {
  const v = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang));
  voz = v.find(x => /en.GB/i.test(x.lang)) || v[0] || null;
  document.documentElement.classList.toggle("sin-voz", !voz);
}
if (hayVoz) { buscarVoz(); speechSynthesis.addEventListener("voiceschanged", buscarVoz); }
else document.documentElement.classList.add("sin-voz");
function decir(txt) {
  if (!voz) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt.replace(/\s*\(.*?\)/g, ""));
  u.voice = voz; u.lang = voz.lang; u.rate = .85;
  speechSynthesis.speak(u);
}
const ALTAVOZ = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z"/><path d="M16 8.500q3 3.500 0 7M18.500 6q5 6 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

/* ---------- efectos de sonido ---------- */
let audio;
function sonar(tipo) {
  if (!datos.sonido) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { bien: [660, 880], mal: [220, 180], pop: [500], fin: [523, 659, 784, 1047] }[tipo];
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .1;
      o.type = tipo === "mal" ? "triangle" : "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2);
    });
  } catch (e) { }
}

/* ---------- temporizadores que se cancelan al cambiar de pantalla ---------- */
let limpiezas = [];
const alSalir = f => limpiezas.push(f);
const luego = (f, ms) => { const id = setTimeout(f, ms); alSalir(() => clearTimeout(id)); };
function limpiar() { limpiezas.forEach(f => f()); limpiezas = []; if (hayVoz) speechSynthesis.cancel(); }

/* ---------- preguntas de elegir ---------- */
function otras(t, w, n) {
  const vistos = [w], res = [];
  for (const o of barajar(t.palabras)) {
    if (res.length === n) break;
    if (vistos.some(v => v[0].toLowerCase() === o[0].toLowerCase() || v[1] === o[1])) continue;
    vistos.push(o); res.push(o);
  }
  return res;
}
function preguntaPalabra(t, w, modo) {
  modo = modo || barajar(["es", "en", "oir"])[0];
  const ops = barajar([w, ...otras(t, w, 3)]);
  const base = { clave: clavePalabra(t, w), solucion: `${w[0]} = ${w[1]}`, voz: w[0] };
  if (modo === "es") return { ...base, titulo: "¿Cómo se dice en inglés?", enunciado: `${dibujo(w[2])}<b>${esc(w[1])}</b>`, opciones: ops.map(o => ({ html: esc(o[0]), ok: o === w, en: true })) };
  const significado = ops.map(o => ({ html: `${dibujo(o[2])}<span>${esc(o[1])}</span>`, ok: o === w }));
  if (modo === "en") return { ...base, titulo: "¿Qué significa?", enunciado: `<b lang="en">${esc(w[0])}</b>`, opciones: significado };
  return { ...base, titulo: voz ? "Escucha y elige" : "¿Qué significa?", oir: true, enunciado: `<button class="altavoz" data-decir="${esc(w[0])}" aria-label="Escuchar otra vez">${ALTAVOZ}</button><b class="solo-sin-voz" lang="en">${esc(w[0])}</b><button class="ver con-voz">Ver la palabra</button>`, opciones: significado };
}
function preguntaCompletar(t, q) {
  const [frase, ok, mal, es, tip] = q, entera = frase.replace("___", ok);
  return { clave: claveCompletar(t, q), titulo: "¿Qué falta?", enunciado: `<b lang="en">${esc(frase).replace("___", `<span class="hueco"></span>`)}</b><small>${esc(es)}</small>`,
    opciones: barajar([ok, ...mal]).map(o => ({ html: esc(o), ok: o === ok, en: true })), solucion: entera.replace(/\s*\(.*?\)/g, ""), tip, voz: entera.includes("→") ? ok : entera };
}
function preguntasDe(t) {
  return [...(t.palabras || []).map(w => () => preguntaPalabra(t, w)), ...(t.completar || []).map(q => () => preguntaCompletar(t, q))];
}
/* Reparte las preguntas entre los temas para que salgan todos. */
function mezclaDe(temas, n) {
  const mazos = barajar(temas).map(t => barajar(preguntasDe(t))), res = [];
  while (res.length < n && mazos.some(m => m.length)) for (const m of mazos) if (m.length && res.length < n) res.push(m.pop()());
  return barajar(res);
}
