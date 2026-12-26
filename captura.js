// Convierte el micrófono a PCM de 16 bits y 16 kHz, en bloques de 40 ms.
class Captura extends AudioWorkletProcessor {
  constructor() { super(); this.paso = sampleRate / 16000; this.pos = 0; this.suma = 0; this.n = 0; this.buf = new Int16Array(640); this.i = 0; }
  process(entradas) {
    const x = entradas[0][0];
    if (!x) return true;
    for (const v of x) {
      this.suma += v; this.n++; this.pos++;
      if (this.pos >= this.paso) {
        this.pos -= this.paso;
        const m = Math.max(-1, Math.min(1, this.suma / this.n));
        this.suma = 0; this.n = 0;
        this.buf[this.i++] = m * 32767;
        if (this.i === this.buf.length) { this.port.postMessage(this.buf.slice().buffer); this.i = 0; }
      }
    }
    return true;
  }
}
registerProcessor('captura', Captura);
