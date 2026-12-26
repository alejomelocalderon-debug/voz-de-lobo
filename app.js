import { IDIOMAS, ACENTOS, MODOS, NIVELES, VOCES } from './datos.js';
import { Vivo, pedir, buscarVoces } from './vivo.js';

const $ = i => document.getElementById(i);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = String(x); return e; };
const boton = (x, f, c) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; };
const S = v => typeof v === 'string' ? v.trim() : '';

/* ---------- memoria en este navegador ---------- */
const LUGAR = 'voz-de-lobo', LLAVE = 'voz-de-lobo-clave';
const vacio = () => ({ v: 1, acento: 'americano', nivel: { en: 'B2' }, tiempo: {}, mazo: [], perfil: {}, frases: {}, voz: {}, voces: {}, quien: '' });
const objeto = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
function sanear(x) {
  const d = objeto(x), n = vacio();
  for (const k of ['nivel', 'tiempo', 'perfil', 'frases', 'voz', 'voces']) if (d[k]) n[k] = objeto(d[k]);
  n.quien = S(d.quien);
  n.mazo = (Array.isArray(d.mazo) ? d.mazo : []).filter(c => c && S(c.t) && ACENTOS.some(a => a.id === c.acento));
  if (ACENTOS.some(a => a.id === d.acento)) n.acento = d.acento;
  return n;
}
let datos, clave = '';
try { datos = sanear(JSON.parse(localStorage.getItem(LUGAR))); } catch { datos = vacio(); }
try { clave = localStorage.getItem(LLAVE) || ''; } catch { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem(LUGAR, JSON.stringify(datos)); } catch { avisar('Este navegador no deja guardar tu avance.'); } };

const acento = () => ACENTOS.find(a => a.id === datos.acento);
const idioma = () => IDIOMAS.find(i => i.id === acento().idioma);
const nivel = () => datos.nivel[acento().idioma] || 'Desde cero';
const nativo = () => acento().idioma === 'es';
const perfil = id => objeto(datos.perfil[id]);
const lista = x => Array.isArray(x) ? x : [];

/* ---------- días y repaso ---------- */
const DIA = 86400000, CAJAS = [0, 1, 3, 7, 16, 35];
const fecha = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const aDia = f => Math.round(Date.parse(f + 'T00:00:00Z') / DIA);
const hoy = () => aDia(fecha());
const vencidas = id => datos.mazo.filter(c => c.acento === id && c.toca <= hoy());
function sumar(seg) { const k = fecha() + '|' + datos.acento; datos.tiempo[k] = (datos.tiempo[k] || 0) + Math.round(seg); guardar(); }
function minutos(dias, id) { let s = 0; for (const [k, v] of Object.entries(datos.tiempo)) { const [f, a] = k.split('|'); if (hoy() - aDia(f) < dias && (!id || a === id)) s += Number(v) || 0; } return Math.round(s / 60); }
function racha() { const f = new Set(Object.keys(datos.tiempo).map(k => aDia(k.split('|')[0]))); let d = hoy(), n = 0; if (!f.has(d)) d--; while (f.has(d)) { n++; d--; } return n; }
function plan() {
  return ACENTOS.map(a => {
    const ult = Math.max(-1, ...Object.keys(datos.tiempo).filter(k => k.endsWith('|' + a.id)).map(k => aDia(k.split('|')[0])));
    const dias = ult < 0 ? null : hoy() - ult, cartas = vencidas(a.id).length, debil = lista(perfil(a.id).debil).length;
    const puntos = (dias === null ? 5 : Math.min(dias, 14) * 0.9) + cartas * 1.5 + debil * 1.2 + (a.idioma === 'en' ? 4 : a.idioma === 'es' ? 0 : 2) - (dias === 0 ? 8 : 0);
    const porque = cartas ? (cartas === 1 ? '1 frase por repasar' : cartas + ' frases por repasar') : dias === null ? 'sin estrenar' : dias === 0 ? 'ya practicado hoy' : dias === 1 ? 'la última vez fue ayer' : 'hace ' + dias + ' días';
    return { a, puntos, porque };
  }).sort((x, y) => y.puntos - x.puntos).filter((p, i, t) => t.findIndex(q => q.a.idioma === p.a.idioma) === i).slice(0, 3);
}
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
function anotar(x, id = datos.acento) {
  const t = S(x.t); if (!t) return;
  const k = id + '-' + hash(t), ya = datos.mazo.find(c => c.id === k);
  if (ya) { ya.caja = 0; ya.toca = hoy(); } else datos.mazo.push({ id: k, acento: id, t, r: S(x.r), es: S(x.es), dijo: S(x.dijo), porque: S(x.porque), caja: 0, toca: hoy() });
  guardar(); pintarTabs();
}
function calificar(c, bien) { c.caja = bien ? Math.min(c.caja + 1, CAJAS.length - 1) : 0; c.toca = hoy() + (bien ? CAJAS[c.caja] : 1); sumar(10); pintar(); }

/* ---------- avisos ---------- */
let borrarAviso;
function avisar(t, accion) { clearTimeout(borrarAviso); $('aviso').replaceChildren(t || ''); if (accion) $('aviso').append(' ', accion); if (t) borrarAviso = setTimeout(() => $('aviso').replaceChildren(), 12000); }
const cara = c => { $('cara').className = 'cara ' + (c || ''); };

/* ---------- pantalla ---------- */
let pestana = 'hablar', modo = 'taller', sesion = null, charla = [], resumen = null, cierre = false, resultados = {}, pidiendo = false;
const TABS = [['hablar', 'Hablar'], ['repetir', 'Repetir'], ['cuaderno', 'Cuaderno'], ['ajustes', 'Ajustes']];
const ocupado = () => { if (sesion) avisar('Cierra primero la conversación.'); return !!sesion; };
function elegir(id) { if (id === datos.acento || ocupado()) return; callarTodo(); datos.acento = id; charla = []; resumen = null; guardar(); pintar(); }

function pintarSelector() {
  const l = acento().idioma;
  $('idiomas').replaceChildren(...IDIOMAS.map(i => { const b = boton('', () => { if (i.id !== acento().idioma) elegir(ACENTOS.find(a => a.idioma === i.id).id); }); b.append(el('b', '', i.saludo), el('span', '', i.nombre)); b.setAttribute('aria-pressed', i.id === l); return b; }));
  const mios = ACENTOS.filter(a => a.idioma === l), grupos = [...new Set(mios.map(a => a.grupo || ''))];
  $('acentos').hidden = mios.length < 2;
  $('acentos').replaceChildren(...grupos.map(g => { const d = el('div', 'grupo'); if (g) d.append(el('p', 'suave', g)); const f = el('div', 'fila'); f.append(...mios.filter(a => (a.grupo || '') === g).map(a => { const b = boton(a.nombre, () => elegir(a.id)); b.setAttribute('aria-pressed', a.id === datos.acento); return b; })); d.append(f); return d; }));
}
function pintarHoy() {
  const n = racha(), m = minutos(7);
  $('cuenta').textContent = m || n ? `${m ? m + (m === 1 ? ' minuto' : ' minutos') : 'Menos de un minuto'} en los últimos siete días. ${n === 1 ? 'Un día seguido.' : n + ' días seguidos.'}` : 'Todavía no hay minutos. Empieza con uno.';
  $('hoy').replaceChildren(...plan().map(p => { const b = boton('', () => elegir(p.a.id)); b.append(el('b', '', p.a.nombre), el('span', 'suave', p.porque)); return b; }));
}
function pintarTabs() {
  const n = vencidas(datos.acento).length;
  $('tabs').replaceChildren(...TABS.map(([k, t]) => { const b = boton(k === 'cuaderno' && n ? `${t} (${n})` : t, () => { if (k !== pestana && !ocupado()) { callarTodo(); pestana = k; pintar(); } }); b.role = 'tab'; b.setAttribute('aria-selected', k === pestana); return b; }));
  for (const [k] of TABS) $('p-' + k).hidden = k !== pestana;
}
function pintarRasgos() {
  const a = acento(), p = perfil(a.id);
  $('nombre').textContent = a.nombre;
  $('rasgos').replaceChildren(...a.rasgos.map(r => el('li', '', r)));
  $('foco').hidden = !p.foco; $('foco').textContent = p.foco ? 'Tu foco ahora: ' + p.foco : '';
}
function pintarHablar() {
  $('sinclave').hidden = !!clave; $('conclave').hidden = !clave;
  $('caja-nivel').hidden = nativo(); $('nivel').value = nivel();
  $('modos').replaceChildren(...MODOS.map(m => { const b = boton(m.nombre, () => { if (!ocupado()) { modo = m.id; pintarHablar(); } }); b.setAttribute('aria-pressed', m.id === modo); return b; }));
  $('modo-texto').textContent = MODOS.find(m => m.id === modo).texto;
  const vs = [...VOCES.map(v => ({ id: v, nombre: v })), ...lista(datos.voces[datos.acento])];
  $('voz').replaceChildren(...vs.map(v => { const o = el('option', '', v.nombre); o.value = v.id; return o; }));
  $('voz').value = datos.voz[datos.acento] || VOCES[0];
  $('voz').disabled = $('nivel').disabled = $('buscar').disabled = !!sesion;
  $('empezar').textContent = sesion ? 'Terminar' : cierre ? 'Preparando tu resumen' : 'Empezar a hablar';
  $('empezar').disabled = cierre;
  $('pausa').hidden = !sesion; $('pausa').textContent = sesion?.pausa ? 'Abrir micrófono' : 'Cerrar micrófono';
  pintarCharla();
}
function pintarCharla() {
  $('charla').replaceChildren(...charla.map(t => el('p', 't ' + t.quien, t.texto)));
  $('resumen').hidden = !resumen;
  if (resumen) $('resumen').replaceChildren(el('h3', '', 'Lo que te llevas'), el('p', '', resumen.bien), el('p', '', 'Próxima vez: ' + resumen.foco), el('p', 'suave', 'Ya ajusté tu próxima práctica y sumé frases nuevas en Repetir.'));
}

/* ---------- hablar ---------- */
const HERRAMIENTA = { name: 'anotar', description: 'Guarda en el cuaderno una corrección importante que acabas de hacer. Úsala en silencio, sin mencionarla.', parameters: { type: 'OBJECT', properties: {
  frase: { type: 'STRING', description: 'La frase correcta, en el idioma y acento practicado' }, lectura: { type: 'STRING', description: 'Romanización si es tailandés o coreano; si no, vacío' },
  traduccion: { type: 'STRING', description: 'Traducción al español; vacío si ya es español' }, dijo: { type: 'STRING', description: 'Lo que dijo la persona' }, porque: { type: 'STRING', description: 'Qué ajustar, en una frase en español' } }, required: ['frase', 'porque'] } };
function guion() {
  const a = acento(), p = perfil(a.id), cartas = vencidas(a.id).slice(0, 5).map(c => c.t);
  return [`Eres entrenador o entrenadora de voz y dialectos para artistas escénicos. La persona habla español de Colombia como lengua materna y practica en voz alta contigo.`,
    datos.quien && `Sobre la persona, según ella: ${datos.quien.slice(0, 600)}`,
    nativo() ? `Practica el acento ${a.nombre} del español. Habla tú siempre con ese acento, natural y respetuoso, sin caricatura ni burla.` : `Practica ${idioma().nombre}, acento ${a.nombre}. Su nivel es ${nivel()}. Habla en ${idioma().nombre} con ese acento y a la velocidad de ese nivel. ${['Desde cero', 'A1'].includes(nivel()) ? 'Da las explicaciones en español, con frases muy cortas en el idioma, y espera a que las repita.' : 'Usa español solo si se queda sin salida.'}`,
    `Rasgos del acento: ${a.rasgos.join(' ')}`,
    `Qué hacer: ${MODOS.find(m => m.id === modo).guion}`,
    p.foco && `Foco de esta sesión, según las anteriores: ${p.foco}`,
    lista(p.debil).length && `Le ha costado: ${p.debil.join('; ')}. Vuelve sobre esto con ejemplos nuevos.`,
    cartas.length && `Frases por repasar, haz que aparezcan: ${cartas.join(' | ')}`,
    `Escucha de verdad su pronunciación y su melodía. Corrige máximo una cosa por turno. Sé concreto: di el sonido, la sílaba y cómo mover la boca. Si no escuchaste bien, pide que repita. No felicites sin motivo ni inventes errores.`,
    `Habla poco: una a tres frases por turno, y deja hablar. Cuando corrijas algo importante, llama a la función anotar.`].filter(Boolean).join('\n');
}
function decir(quien, trozo) {
  const u = charla.at(-1);
  if (u?.quien === quien && !u.lista) { u.texto += trozo; $('charla').lastChild.textContent = u.texto; }
  else { if (u) u.lista = true; charla.push({ quien, texto: trozo }); $('charla').append(el('p', 't ' + quien, trozo)); }
  $('charla').scrollTop = $('charla').scrollHeight;
}
function empezar() {
  if (sesion) return sesion.terminar();
  callarTodo(); charla = []; resumen = null; avisar('');
  const id = datos.acento, inicio = Date.now(); let abierto = false;
  sesion = new Vivo({ clave, voz: datos.voz[id] || VOCES[0], guion: guion(), herramienta: HERRAMIENTA }, {
    estado: e => { if (e !== 'conecta') abierto = true; cara(e === 'conecta' ? 'piensa' : e); $('estado').textContent = { conecta: 'Conectando', oye: 'Te escucho', habla: 'Habla el tutor' }[e]; },
    texto: decir, turno: () => { const u = charla.at(-1); if (u) u.lista = true; },
    nota: f => anotar({ t: f.frase, r: f.lectura, es: f.traduccion, dijo: f.dijo, porque: f.porque }, id),
    fin: motivo => { sesion = null; cara(''); $('estado').textContent = ''; if (abierto) sumar((Date.now() - inicio) / 1000); if (motivo) avisar(motivo); if (charla.some(t => t.quien === 'yo')) cerrar(id); pintar(); },
  });
  cara('piensa'); $('estado').textContent = 'Conectando'; pintarHablar(); sesion.empezar();
}
const aFrases = x => lista(x).map(f => [S(f?.t), S(f?.r), S(f?.es)]).filter(f => f[0]).slice(0, 6);
const lectura = a => a.id === 'tailandes' ? 'romanización con marcas de tono' : a.id === 'coreano' ? 'romanización revisada oficial' : 'cadena vacía';
function sumarFrases(id, nuevas) { const base = ACENTOS.find(a => a.id === id).frases, vistas = new Set(base.map(f => f[0])); datos.frases[id] = [...nuevas, ...lista(datos.frases[id])].filter(f => Array.isArray(f) && !vistas.has(f[0]) && vistas.add(f[0])).slice(0, 18); }
async function cerrar(id) {
  cierre = true;
  const a = ACENTOS.find(x => x.id === id), p = perfil(id), notas = datos.mazo.filter(c => c.acento === id && c.porque).slice(-8).map(c => `${c.t}: ${c.porque}`);
  try {
    const r = objeto(await pedir(clave, `Analiza esta práctica de voz del acento o idioma "${a.nombre}" y prepara la siguiente. Tienes la transcripción y las correcciones de quien oyó el audio. No juzgues la pronunciación más allá de esas correcciones.
Dificultades previas: ${lista(p.debil).join('; ') || 'ninguna'}. Quita las superadas y suma las nuevas, máximo cuatro.
Responde en español, de tú, breve y honesto, solo con JSON: {"bien":"qué salió bien, con un ejemplo","foco":"una sola cosa para la próxima sesión","debil":["dificultad"],"frases":[{"t":"frase nueva que entrene esas dificultades, en el idioma y acento practicado","r":"${lectura(a)}","es":"${a.idioma === 'es' ? 'cadena vacía' : 'traducción'}"}]} con cinco frases.
Correcciones:\n${notas.join('\n') || 'ninguna'}\nTranscripción:\n${charla.map(t => (t.quien === 'yo' ? 'Persona: ' : 'Tutor: ') + t.texto).join('\n').slice(-12000)}`));
    if (!S(r.foco)) throw new Error('El resumen llegó incompleto.');
    datos.perfil[id] = { foco: S(r.foco), debil: lista(r.debil).map(S).filter(Boolean).slice(0, 4), dia: fecha() };
    sumarFrases(id, aFrases(r.frases)); guardar();
    if (id === datos.acento) resumen = { bien: S(r.bien), foco: S(r.foco) };
  } catch (e) { avisar(e.message + ' Tus notas del cuaderno sí quedaron.'); }
  cierre = false; pintar();
}

/* ---------- repetir con las voces del navegador ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let oido = null, grabador = null, grabacion = {};
function voces() { const v = window.speechSynthesis?.getVoices() || [], n = x => x.lang.replace('_', '-').toLowerCase(), q = acento().voz.toLowerCase(); const ex = v.filter(x => n(x) === q); return { exacta: ex.find(x => /natural|online/i.test(x.name)) || ex[0], parecida: v.find(x => n(x).startsWith(q.slice(0, 2))) }; }
function leer(texto, ritmo = 1) {
  if (!window.speechSynthesis) return avisar('Este navegador no lee en voz alta. Prueba con Edge o Chrome.');
  const { exacta, parecida } = voces(), v = exacta || parecida;
  if (!v) return avisar('Tu dispositivo no tiene voz para ' + acento().nombre + '. Edge, en el computador, trae la mayoría.');
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(texto); u.voice = v; u.lang = v.lang; u.rate = ritmo;
  u.onstart = () => cara('habla'); u.onend = u.onerror = () => cara(''); speechSynthesis.speak(u);
}
function callarTodo() { window.speechSynthesis?.cancel(); try { oido?.abort(); } catch { /* nada */ } oido = null; if (grabador?.state === 'recording') grabador.stop(); cara(''); }
const limpiar = s => s.normalize('NFC').toLowerCase().replace(/[’`]/g, "'").replace(/[.,!?¿¡;:"“”]/g, '');
export function comparar(quiero, oi, letras) {
  const ver = letras ? [...quiero.replace(/\s/g, '')].filter(limpiar) : quiero.split(/\s+/).filter(w => limpiar(w)), a = ver.map(limpiar), b = letras ? [...limpiar(oi).replace(/\s/g, '')] : limpiar(oi).split(/\s+/);
  const m = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = a[i] === b[j] ? m[i + 1][j + 1] + 1 : Math.max(m[i + 1][j], m[i][j + 1]);
  const ok = new Set(); let i = 0, j = 0;
  while (i < a.length && j < b.length) if (a[i] === b[j]) { ok.add(i); i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++;
  const pct = Math.round(m[0][0] / a.length * 100);
  return { pct, oi, marcas: letras ? [[quiero, pct >= 90]] : ver.map((w, k) => [w, ok.has(k)]) };
}
function repetir(k, texto) {
  if (oido) return oido.stop();
  window.speechSynthesis?.cancel(); let final = '', fallo = ''; const r = oido = new SR();
  r.lang = acento().voz; r.interimResults = true; r.continuous = true; r.clave = k;
  r.onresult = e => { final = [...e.results].map(x => x[0].transcript).join(' '); };
  r.onerror = e => { fallo = e.error; };
  r.onend = () => { if (oido !== r) return; oido = null; cara(''); if (final.trim()) { resultados[k] = comparar(texto, final.trim(), acento().letras); sumar(10); } else avisar(/not-allowed|service/.test(fallo) ? 'El micrófono no tiene permiso en este navegador.' : fallo === 'language-not-supported' ? 'Este navegador no reconoce este idioma.' : 'No te oí. Acércate y prueba de nuevo.'); pintar(); };
  try { r.start(); cara('oye'); } catch { oido = null; avisar('El micrófono no abrió. Toca otra vez.'); }
  pintar();
}
async function grabar(k) {
  if (grabador?.state === 'recording') return grabador.stop();
  let mic; try { mic = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return avisar('No pude abrir el micrófono.'); }
  const partes = [], g = grabador = new MediaRecorder(mic); g.clave = k;
  g.ondataavailable = e => partes.push(e.data);
  g.onstop = () => { mic.getTracks().forEach(t => t.stop()); if (grabacion[k]) URL.revokeObjectURL(grabacion[k]); grabacion[k] = URL.createObjectURL(new Blob(partes, { type: g.mimeType })); cara(''); sumar(10); pintar(); };
  g.start(); cara('oye'); pintar();
}
function ficha([t, r, es], extra = []) {
  const k = datos.acento + t, res = resultados[k], d = el('div', 'ficha'), p = el('p', 'frase'); p.lang = acento().voz;
  if (res) res.marcas.forEach(([w, ok], i) => { if (i) p.append(' '); p.append(el('span', ok ? 'si' : 'no', w)); }); else p.textContent = t;
  d.append(p); if (r) d.append(el('p', 'lectura', r)); if (es) d.append(el('p', 'suave', es));
  if (res) d.append(el('p', '', `${res.pct >= 90 ? 'Se entendió completa.' : res.pct >= 60 ? 'Casi.' : 'Otra vez, sin prisa.'} Oí: ${res.oi}`));
  const f = el('div', 'fila'), on = oido?.clave === k, gr = grabador?.state === 'recording' && grabador.clave === k;
  f.append(boton('Oír', () => leer(t)), boton('Lento', () => leer(t, 0.7)));
  if (SR) f.append(boton(on ? 'Listo' : 'Repetir', () => repetir(k, t), 'jade' + (on ? ' on' : '')));
  if (window.MediaRecorder) f.append(boton(gr ? 'Parar' : 'Grabarme', () => grabar(k), gr ? 'on' : ''));
  if (grabacion[k]) f.append(boton('Oírme', () => { new Audio(grabacion[k]).play().catch(() => avisar('No pude reproducir la grabación.')); }));
  f.append(...extra); d.append(f); return d;
}
function pintarRepetir() {
  const a = acento(), { exacta } = voces();
  $('aviso-voz').textContent = a.idioma === 'es' && a.grupo === 'Colombia' ? 'Aquí la voz del navegador es colombiana general. El acento propio lo trabajas en Hablar.' : exacta ? '' : 'Tu navegador no trae voz de ' + a.nombre + '. Usaré la más cercana. Edge, en el computador, trae más.';
  $('nuevas').hidden = !clave; $('nuevas').disabled = pidiendo; $('nuevas').textContent = pidiendo ? 'Escribiendo frases' : 'Traer frases nuevas';
  $('frases').replaceChildren(...[...lista(datos.frases[a.id]), ...a.frases].map(f => ficha(f, [boton('Al cuaderno', e => { anotar({ t: f[0], r: f[1], es: f[2] }); e.target.textContent = 'Guardada'; e.target.disabled = true; })])));
}
async function nuevas() {
  const a = acento(), p = perfil(a.id); pidiendo = true; pintarRepetir();
  try {
    const f = aFrases(await pedir(clave, `Escribe cinco frases cortas para practicar en voz alta ${a.idioma === 'es' ? `el acento ${a.nombre} del español, con expresiones locales reales y respetuosas` : `${idioma().nombre}, acento ${a.nombre}, nivel ${nivel()}`}. Son para un artista escénico. ${a.id === 'tailandes' ? 'Usa ครับ. ' : ''}Rasgos: ${a.rasgos.join(' ')} ${lista(p.debil).length ? 'Entrena sobre todo: ' + p.debil.join('; ') + '.' : ''} No repitas: ${[...lista(datos.frases[a.id]), ...a.frases].map(x => x[0]).join(' | ')}. Responde solo con un arreglo JSON de {"t":"frase","r":"${lectura(a)}","es":"${a.idioma === 'es' ? 'cadena vacía' : 'traducción'}"}.`));
    if (!f.length) throw new Error('No llegaron frases. Intenta otra vez.');
    sumarFrases(a.id, f); guardar();
  } catch (e) { avisar(e.message); }
  pidiendo = false; pintar();
}
function pintarCuaderno() {
  const todas = datos.mazo.filter(c => c.acento === datos.acento), v = vencidas(datos.acento), luego = todas.length - v.length;
  $('mazo').replaceChildren(...v.map(c => {
    const d = ficha([c.t, c.r, c.es], [boton('Me salió', () => calificar(c, true)), boton('Todavía no', () => calificar(c, false)), boton('Quitar', () => { datos.mazo = datos.mazo.filter(x => x !== c); guardar(); pintar(); avisar('Fuera del cuaderno.', boton('Deshacer', () => { datos.mazo.push(c); guardar(); avisar(''); pintar(); })); })]);
    if (c.dijo) d.prepend(el('p', 'suave', 'Dijiste: ' + c.dijo)); if (c.porque) d.insertBefore(el('p', '', c.porque), d.lastChild); return d;
  }));
  $('mazo-nota').textContent = v.length ? '' : luego ? 'Nada por repasar hoy.' : 'Página en blanco. Lo que corrija el tutor llega solo aquí.';
  $('mazo-luego').textContent = luego ? (luego === 1 ? '1 frase vuelve otro día.' : luego + ' frases vuelven otro día.') : '';
}
function pintar() {
  pintarHoy(); pintarSelector(); pintarTabs(); pintarRasgos(); pintarHablar();
  if (pestana === 'repetir') pintarRepetir();
  if (pestana === 'cuaderno') pintarCuaderno();
  if (pestana === 'ajustes') { $('estado-clave').textContent = clave ? 'Hay una clave guardada en este navegador.' : 'Todavía no hay clave.'; $('borrar-clave').hidden = !clave; }
}

/* ---------- eventos ---------- */
$('empezar').onclick = empezar;
$('pausa').onclick = () => { sesion?.silenciar(!sesion.pausa); pintarHablar(); };
$('nivel').append(...NIVELES.map(n => el('option', '', n)));
$('nivel').onchange = e => { datos.nivel[acento().idioma] = e.target.value; guardar(); };
$('voz').onchange = e => { datos.voz[datos.acento] = e.target.value; guardar(); };
$('buscar').onclick = async () => {
  const a = acento(); $('buscar').disabled = true;
  try { const v = await buscarVoces(clave, a.voz); if (v.length) { datos.voces[a.id] = v; datos.voz[a.id] = v[0].id; guardar(); avisar(`Encontré ${v.length} voces para ${a.voz}. Elige la que más te guste.`); } else avisar('Google no tiene voces propias para ' + a.voz + '. El tutor imitará el acento con una voz general.'); } catch (e) { avisar(e.message); }
  pintar();
};
$('nuevas').onclick = nuevas;
$('ir-ajustes').onclick = () => { pestana = 'ajustes'; pintar(); $('clave').focus(); };
$('form-clave').onsubmit = e => { e.preventDefault(); const c = $('clave').value.trim(); if (!c) return; clave = c; $('clave').value = ''; let ok = true; try { localStorage.setItem(LLAVE, c); } catch { ok = false; } avisar(ok ? 'Clave guardada solo en este navegador.' : 'Usaré la clave hasta que cierres la página. Este navegador no deja guardarla.'); pestana = 'hablar'; pintar(); };
$('borrar-clave').onclick = () => { clave = ''; try { localStorage.removeItem(LLAVE); } catch { /* nada */ } pintar(); };
$('quien').value = datos.quien; $('quien').onchange = e => { datos.quien = e.target.value.trim(); guardar(); avisar('El tutor lo sabrá en la próxima sesión.'); };
$('exportar').onclick = () => { const u = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 1)], { type: 'application/json' })), a = el('a'); a.href = u; a.download = `voz-de-lobo-${fecha()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
$('importar').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const x = JSON.parse(await f.text()); if (x?.v !== 1) throw 0; const antes = datos; datos = sanear(x); guardar(); $('quien').value = datos.quien; pintar(); avisar('Avance cargado.', boton('Deshacer', () => { datos = antes; guardar(); $('quien').value = datos.quien; avisar(''); pintar(); })); } catch { avisar('Ese archivo no es un avance de Voz de lobo.'); } };
window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (pestana === 'repetir' && !oido) pintarRepetir(); });
addEventListener('pagehide', () => sesion?.terminar());
pintar();
