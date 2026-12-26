// Conversación por voz con Gemini Live, directo desde el navegador y con la clave de quien practica.
const BASE = 'generativelanguage.googleapis.com';
const EN_VIVO = ['gemini-4-live', 'gemini-3.8-live'];
const DE_TEXTO = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

const aBase64 = b => { let s = ''; for (const c of new Uint8Array(b)) s += String.fromCharCode(c); return btoa(s); };
const deBase64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));

export function explicar(texto = '', codigo = 0) {
  if (/api key|api_key|unregistered|permission|unauthenticated/i.test(texto) || codigo === 401 || codigo === 403) return 'Google no aceptó la clave. Revísala en Ajustes.';
  if (/quota|exhausted|rate/i.test(texto) || codigo === 429) return 'Se acabó la cuota gratis de Google por ahora. Repetir y Cuaderno siguen funcionando.';
  return texto ? 'Google respondió: ' + texto.slice(0, 160) : 'Se cortó la conexión. Intenta otra vez.';
}

export class Vivo {
  // avisos: estado(nombre), texto(quien, trozo), turno(), nota(datos), fin(motivo)
  constructor(opciones, avisos) { Object.assign(this, opciones); this.avisos = avisos; this.fuentes = new Set(); this.modelo = 0; this.vuelta = 0; this.cerrado = false; this.cola = Promise.resolve(); }

  async empezar() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.cuando = 0;
    this.ctx.resume();
    try {
      this.mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (this.cerrado) { this.soltar(); return; }
      await this.ctx.audioWorklet.addModule('captura.js');
    } catch (e) {
      return this.terminar(e?.name === 'NotAllowedError' ? 'El micrófono no tiene permiso. Actívalo en el candado de la barra de direcciones.' : 'No encontré un micrófono que funcione.');
    }
    if (this.cerrado) return;
    this.nodo = new AudioWorkletNode(this.ctx, 'captura');
    this.nodo.port.onmessage = e => { if (this.listo && !this.pausa) this.enviar({ realtimeInput: { audio: { data: aBase64(e.data), mimeType: 'audio/pcm;rate=16000' } } }); };
    this.ctx.createMediaStreamSource(this.mic).connect(this.nodo);
    this.ultima = Date.now();
    this.reloj = setInterval(() => { if (Date.now() - this.ultima > 180000) this.terminar('Cerré la sesión porque hubo tres minutos de silencio.'); }, 5000);
    this.conectar();
  }

  conectar() {
    this.listo = false;
    const ws = this.ws = new WebSocket(`wss://${BASE}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(this.clave)}`);
    ws.onopen = () => ws.send(JSON.stringify({ setup: {
      model: 'models/' + EN_VIVO[this.modelo],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.voz } } } },
      systemInstruction: { parts: [{ text: this.guion }] },
      tools: [{ functionDeclarations: [this.herramienta] }],
      inputAudioTranscription: {}, outputAudioTranscription: {},
      contextWindowCompression: { slidingWindow: {} },
      sessionResumption: this.asa ? { handle: this.asa } : {},
    } }));
    ws.onmessage = e => { this.cola = this.cola.then(async () => { if (ws === this.ws && !this.cerrado) this.recibir(JSON.parse(typeof e.data === 'string' ? e.data : await e.data.text())); }).catch(() => {}); };
    ws.onclose = e => { this.cola = this.cola.then(() => { if (ws === this.ws && !this.cerrado) this.caida(e); }); };
  }

  caida(e) {
    const motivo = e.reason || '';
    if (!this.listo && !this.asa && this.modelo + 1 < EN_VIVO.length && /model|not found|not supported/i.test(motivo)) { this.modelo++; return this.conectar(); }
    if (this.asa && this.vuelta < 3 && !/key|quota|exhausted/i.test(motivo)) { this.vuelta++; this.avisos.estado('conecta'); return this.conectar(); }
    this.terminar(explicar(motivo));
  }

  enviar(m) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }

  recibir(m) {
    if (m.setupComplete) {
      this.listo = true;
      this.avisos.estado('oye');
      if (!this.asa) this.enviar({ realtimeInput: { text: 'Empieza la práctica ahora.' } });
    }
    if (m.sessionResumptionUpdate?.resumable && m.sessionResumptionUpdate.newHandle) this.asa = m.sessionResumptionUpdate.newHandle;
    if (m.goAway && this.asa) { const viejo = this.ws; this.conectar(); viejo.close(); return; }
    if (m.toolCall) this.enviar({ toolResponse: { functionResponses: (m.toolCall.functionCalls || []).map(f => {
      if (f.name === this.herramienta.name) this.avisos.nota(f.args || {});
      return { id: f.id, name: f.name, response: { result: 'guardado', scheduling: 'SILENT' } };
    }) } });
    const s = m.serverContent;
    if (!s) return;
    if (s.interrupted) this.callar();
    if (s.inputTranscription?.text) { this.ultima = Date.now(); this.vuelta = 0; this.avisos.texto('yo', s.inputTranscription.text); }
    if (s.outputTranscription?.text) this.avisos.texto('tutor', s.outputTranscription.text);
    for (const p of s.modelTurn?.parts || []) if (p.inlineData?.data) this.sonar(p.inlineData);
    if (s.turnComplete) this.avisos.turno();
  }

  sonar({ data, mimeType = '' }) {
    const b = deBase64(data), n = b.length >> 1, vista = new DataView(b.buffer), hz = Number(/rate=(\d+)/.exec(mimeType)?.[1]) || 24000;
    if (!n) return;
    const audio = this.ctx.createBuffer(1, n, hz), canal = audio.getChannelData(0);
    for (let i = 0; i < n; i++) canal[i] = vista.getInt16(i * 2, true) / 32768;
    const f = this.ctx.createBufferSource();
    f.buffer = audio; f.connect(this.ctx.destination);
    this.cuando = Math.max(this.cuando, this.ctx.currentTime + 0.05);
    f.start(this.cuando); this.cuando += audio.duration;
    this.ultima = Date.now() + (this.cuando - this.ctx.currentTime) * 1000;
    this.fuentes.add(f); this.avisos.estado('habla');
    f.onended = () => { this.fuentes.delete(f); if (!this.fuentes.size && !this.cerrado) this.avisos.estado('oye'); };
  }

  callar() { for (const f of this.fuentes) { f.onended = null; try { f.stop(); } catch { /* ya terminó */ } } this.fuentes.clear(); this.cuando = 0; this.avisos.estado('oye'); }

  silenciar(si) { this.pausa = si; if (si) this.enviar({ realtimeInput: { audioStreamEnd: true } }); }

  soltar() { clearInterval(this.reloj); this.mic?.getTracks().forEach(t => t.stop()); this.ws?.close(); if (this.ctx?.state !== 'closed') this.ctx?.close(); }

  terminar(motivo = '') { if (this.cerrado) return; this.callar(); this.cerrado = true; this.soltar(); this.avisos.fin(motivo); }
}

// Pide a un modelo de texto una respuesta en JSON.
export async function pedir(clave, texto) {
  let error;
  for (const modelo of DE_TEXTO) {
    const r = await fetch(`https://${BASE}/v1beta/models/${modelo}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': clave },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: texto }] }], generationConfig: { responseMimeType: 'application/json' } }) }).catch(() => null);
    if (!r) { error = 'No hay conexión con Google.'; continue; }
    const j = await r.json().catch(() => ({}));
    if (r.ok) { try { return JSON.parse((j.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('')); } catch { error = 'La respuesta llegó incompleta.'; continue; } }
    error = explicar(j.error?.message, r.status);
    if (r.status === 401 || r.status === 403) break;
  }
  throw new Error(error);
}

// Busca voces de la biblioteca de Google para una región.
export async function buscarVoces(clave, region) {
  const r = await fetch(`https://${BASE}/v1beta/voices?type=prebuilt&page_size=60&language_code=${region}`, { headers: { 'x-goog-api-key': clave } }).catch(() => null);
  if (!r) throw new Error('No hay conexión con Google.');
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(explicar(j.error?.message, r.status));
  return (j.voices || []).filter(v => v.id).map(v => ({ id: String(v.id), nombre: String(v.display_name || v.displayName || v.id) }));
}
