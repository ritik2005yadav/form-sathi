// Browser speech: recognition (Web Speech API), speech output (speechSynthesis) and a
// microphone level meter. No keys needed: Chrome and Edge ship Hindi, Kannada and English.
import { LOCALES } from '/shared/forms.js';

export class Voice {
  constructor() {
    this.SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    this.sttSupported = Boolean(this.SR);
    this.ttsSupported = 'speechSynthesis' in window;
    this.level = 0; // 0..1 smoothed microphone level
    this.onLevel = null;
    this.onInterim = null;
    this.current = null;
    this.voices = [];
    if (this.ttsSupported) {
      const load = () => { this.voices = speechSynthesis.getVoices(); };
      load();
      speechSynthesis.addEventListener('voiceschanged', load);
    }
  }

  // Level meter. Asks the browser for noise suppression and echo cancellation on this stream.
  async initMeter() {
    if (this.analyser || !navigator.mediaDevices?.getUserMedia) return Boolean(this.analyser);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true },
      });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += ((v - 128) / 128) ** 2;
        const rms = Math.sqrt(sum / buf.length);
        this.level = this.level * 0.7 + Math.min(1, rms * 4) * 0.3;
        this.onLevel?.(this.level);
        requestAnimationFrame(tick);
      };
      tick();
      this.analyser = analyser;
      return true;
    } catch {
      return false; // permission denied or no microphone: recognition may still prompt on its own
    }
  }

  hasVoiceFor(lang) {
    const want = LOCALES[lang].toLowerCase();
    return this.voices.some((v) => v.lang.toLowerCase().replace('_', '-').startsWith(want.slice(0, 2)));
  }

  speak(text, lang) {
    if (!this.ttsSupported || !text) return Promise.resolve();
    return new Promise((resolve) => {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LOCALES[lang];
      const exact = this.voices.find((v) => v.lang.replace('_', '-') === LOCALES[lang]);
      const near = this.voices.find((v) => v.lang.toLowerCase().startsWith(lang));
      try {
        if (exact || near) u.voice = exact || near;
      } catch { /* fall back to the engine's default voice for u.lang */ }
      u.rate = this.rate ?? 0.95;
      let done = false;
      const finish = () => { if (!done) { done = true; clearTimeout(guard); resolve(); } };
      // Some engines never fire onend; don't let the conversation hang.
      const guard = setTimeout(finish, 2500 + (text.length * 90) / Math.min(1, this.rate ?? 0.95));
      u.onend = finish;
      u.onerror = finish;
      try {
        speechSynthesis.speak(u);
      } catch {
        finish();
      }
    });
  }

  stopSpeaking() {
    if (this.ttsSupported) speechSynthesis.cancel();
  }

  // A short rising tone that tells the citizen "speak now".
  beep() {
    try {
      this.beepCtx ||= new AudioContext();
      const ctx = this.beepCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(990, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch { /* no audio output: the orange mic is the cue */ }
  }

  // Listens until the citizen has finished speaking, not just until the first pause.
  // continuous mode keeps the mic open; we stop after `silenceMs` without new words,
  // after `startTimeoutMs` if nothing was heard at all, or after `maxMs` in total.
  // Resolves { text, confidence, alternatives, error, avgLevel, peakLevel }.
  listen(lang, { silenceMs = 1600, startTimeoutMs = 8000, maxMs = 15000 } = {}) {
    if (!this.sttSupported) return Promise.resolve({ text: '', error: 'unsupported' });
    this.stop();
    return new Promise((resolve) => {
      const rec = new this.SR();
      rec.lang = LOCALES[lang];
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.continuous = true;
      let finalText = '';
      let interim = '';
      let confidence = 0;
      let alternatives = [];
      let error = null;
      let silenceTimer = null;
      const levels = [];
      const sampler = setInterval(() => levels.push(this.level), 100);
      const startTimer = setTimeout(() => { if (!finalText && !interim) rec.stop(); }, startTimeoutMs);
      const maxTimer = setTimeout(() => rec.stop(), maxMs);

      rec.onresult = (e) => {
        // In continuous mode e.results holds the whole utterance so far: rebuild it each time.
        finalText = '';
        interim = '';
        const confs = [];
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) {
            finalText += r[0].transcript + ' ';
            if (r[0].confidence > 0) confs.push(r[0].confidence);
            alternatives = Array.from(r).map((a) => a.transcript.trim());
          } else interim += r[0].transcript;
        }
        confidence = confs.length ? Math.min(...confs) : 0;
        this.onInterim?.((finalText + interim).trim());
        clearTimeout(silenceTimer);
        silenceTimer = setTimeout(() => rec.stop(), silenceMs);
      };
      rec.onerror = (e) => { error = e.error; };
      rec.onend = () => {
        [startTimer, maxTimer, silenceTimer].forEach(clearTimeout);
        clearInterval(sampler);
        if (this.current === rec) this.current = null;
        const avgLevel = levels.length ? levels.reduce((a, b) => a + b, 0) / levels.length : 0;
        const peakLevel = levels.length ? Math.max(...levels) : 0;
        const text = (finalText + interim).replace(/\s+/g, ' ').trim();
        // Alternatives only describe the last segment; keep them only for single-segment answers.
        const alts = alternatives.length > 1 && alternatives[0] === text ? alternatives : [];
        resolve({ text, confidence, alternatives: alts, error: text ? null : error, avgLevel, peakLevel });
      };
      this.current = rec;
      try {
        rec.start();
      } catch {
        [startTimer, maxTimer].forEach(clearTimeout);
        clearInterval(sampler);
        resolve({ text: '', error: 'start_failed' });
      }
    });
  }

  stop() {
    if (this.current) {
      try { this.current.abort(); } catch { /* already stopped */ }
      this.current = null;
    }
  }

  get listening() {
    return Boolean(this.current);
  }
}
