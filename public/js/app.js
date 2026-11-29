// Form Saathi conversation: the citizen speaks, the form fills itself.
import { FORMS, UI, LANGS, LANG_NAMES, t } from '/shared/forms.js';
import * as nlu from '/shared/nlu.js';
import { formatValue, maskAadhaar } from '/shared/format.js';
import { Voice } from './voice.js';
import { locate } from './geo.js';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const voice = new Voice();

const S = {
  lang: initialLang(),
  langChosen: false,
  suggestedLang: null, // from GPS: offered, never forced
  ai: false,
  place: null,
  placePromise: Promise.resolve(null),
  session: 0,
  pending: null, // resolver for the answer we are waiting for
  voiceBlocked: false,
  form: null,
  values: {},
  flags: {},
  activeField: null,
  prefilled: new Set(),
  lastRef: null,
  metrics: { start: Date.now(), retries: 0, inputs: { voice: 0, text: 0, tap: 0 } },
};

function initialLang() {
  const l = (navigator.language || '').toLowerCase().slice(0, 2);
  if (LANGS.includes(l) && l !== 'en') return l;
  return (navigator.language || '').toLowerCase().startsWith('en-in') ? 'hi' : l === 'en' ? 'en' : 'hi';
}

class Cancelled extends Error {}

// ------------------------------------------------------------------ screen helpers
function setLang(lang, { chosen = false } = {}) {
  if (!LANGS.includes(lang)) return;
  S.lang = lang;
  if (chosen) S.langChosen = true;
  document.documentElement.lang = lang;
  renderLangChips();
  applyStaticText();
  renderFields();
  checkTtsVoice();
}

function renderLangChips() {
  const nav = $('langChips');
  nav.replaceChildren(
    ...LANGS.map((l) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = LANG_NAMES[l];
      b.className = ['chip', l === S.lang && 'active', l === S.suggestedLang && l !== S.lang && 'suggest'].filter(Boolean).join(' ');
      b.setAttribute('aria-pressed', String(l === S.lang));
      b.addEventListener('click', () => setLang(l, { chosen: true }));
      return b;
    }),
  );
}

function applyStaticText() {
  $('typeInput').placeholder = t(UI.typeInstead, S.lang);
  $('sendBtn').textContent = t(UI.send, S.lang);
  $('micBtn').setAttribute('aria-label', t(UI.tapToSpeak, S.lang));
  $('refLabel').textContent = t(UI.yourForm, S.lang);
  $('smsHead').textContent = t(UI.smsSent, S.lang);
  $('docsHead').textContent = t(UI.docsToBring, S.lang);
  $('printLink').textContent = t(UI.printForm, S.lang);
  $('statusBtn').textContent = t(UI.checkStatus, S.lang);
  $('newBtn').textContent = t(UI.newForm, S.lang);
  $('shareLink').textContent = t(UI.shareWhatsApp, S.lang);
  $('repeatBtn').querySelector('span').textContent = t(UI.repeat, S.lang);
  $('slowBtn').querySelector('span').textContent = t(UI.slow, S.lang);
  if (!voice.listening) setMicState('idle');
}

function setMicState(state) {
  const labels = { idle: UI.tapToSpeak, listening: UI.listening, speaking: UI.speaking };
  $('micState').textContent = t(labels[state] || UI.tapToSpeak, S.lang);
  $('micBtn').dataset.state = state;
}

function notice(text) {
  const n = $('notice');
  n.textContent = text || '';
  n.classList.toggle('hidden', !text);
}

function addBubble(who, text, source) {
  const li = document.createElement('li');
  li.className = `bubble ${who}`;
  li.textContent = text;
  if (source === 'text') li.dataset.source = '⌨';
  if (source === 'tap') li.dataset.source = '☝';
  $('chat').append(li);
  li.scrollIntoView({ block: 'end', behavior: 'smooth' });
}

function showQuick(buttons) {
  const q = $('quick');
  q.replaceChildren(
    ...(buttons || []).map(({ label, value }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'quick-btn';
      b.textContent = t(label, S.lang);
      b.addEventListener('click', () => deliver({ source: 'tap', quick: value, text: b.textContent }));
      return b;
    }),
  );
}

function renderFields() {
  const form = S.form;
  $('formTitle').textContent = form ? t(form.title, S.lang) : '—';
  const list = $('fields');
  if (!form) { list.replaceChildren(); $('progressFill').style.width = '0%'; return; }
  let done = 0;
  list.replaceChildren(
    ...form.fields.map((f) => {
      const v = S.values[f.id];
      const has = v != null && v !== '';
      if (has || S.flags[f.id]) done++;
      const li = document.createElement('li');
      li.className = ['field', has && 'filled', S.flags[f.id] && 'flagged', S.activeField === f.id && 'active'].filter(Boolean).join(' ');
      const label = document.createElement('span');
      label.className = 'field-label';
      label.textContent = t(f.label, S.lang) + (f.required ? '' : ' ·');
      const value = document.createElement('span');
      value.className = 'field-value';
      value.textContent = has ? formatValue(f, v, S.lang) : S.flags[f.id] ? t(UI.operatorNeeded, S.lang) : '—';
      li.append(label, value);
      if (has && f.type === 'photo') li.append(Object.assign(document.createElement('img'), { className: 'field-photo', src: v, alt: '' }));
      if (has && f.type === 'location' && S.place) {
        const near = document.createElement('span');
        near.className = 'field-note';
        near.textContent = `📍 ${S.place.place}`;
        li.append(near);
      }
      if (S.prefilled.has(f.id)) li.dataset.prefilled = '✓';
      return li;
    }),
  );
  $('progressFill').style.width = `${Math.round((done / form.fields.length) * 100)}%`;
}

function checkTtsVoice() {
  if (voice.ttsSupported && voice.voices.length && !voice.hasVoiceFor(S.lang)) notice(t(UI.noTtsVoice, S.lang));
  else if (voice.sttSupported) notice('');
}

// ------------------------------------------------------------------ input plumbing
// One answer at a time, from whichever comes first: voice, typing, or a button tap.
function waitInput(quick) {
  showQuick(quick);
  return new Promise((resolve) => {
    S.pending = resolve;
    if (voice.sttSupported && !S.voiceBlocked) startListening();
  });
}

function deliver(input) {
  const resolve = S.pending;
  if (!resolve) return;
  S.pending = null;
  voice.stop();
  showQuick(null);
  $('interim').textContent = '';
  setMicState('idle');
  resolve(input);
}

// The app's own voice coming back through the laptop speakers is not an answer.
// An echo is a verbatim stretch (4+ words) of something the app just said. Sharing words is not
// enough: prompts contain example answers, and "I need a ration card" is a real reply.
// Checks the last few lines, since an echo can lag behind by a sentence.
function isEcho(heard, recent = []) {
  const h = nlu.tokens(heard);
  if (h.length < 4) return false;
  const needle = ` ${h.join(' ')} `;
  return recent.some((said) => ` ${nlu.tokens(said).join(' ')} `.includes(needle));
}

async function startListening() {
  if (!S.pending || voice.listening) return;
  const waitingFor = S.pending;
  // Give the speaker a moment to go quiet and the mic a moment to open, then cue the citizen.
  await sleep(350);
  if (S.pending !== waitingFor || voice.listening) return;
  for (let attempt = 0; attempt < 3; attempt++) {
    voice.beep();
    setMicState('listening');
    const res = await voice.listen(S.lang);
    if (S.pending !== waitingFor) return; // answered some other way meanwhile
    const echo = res.text && isEcho(res.text, S.recentSpoken);
    const dropped = !res.text && ['aborted', 'network', 'audio-capture', 'start_failed'].includes(res.error);
    if ((echo || dropped) && attempt < 2) { $('interim').textContent = ''; continue; }
    deliver({ source: 'voice', ...(echo ? { text: '', error: 'no-speech' } : res) });
    return;
  }
}

$('typeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const text = $('typeInput').value.trim();
  if (!text) return;
  $('typeInput').value = '';
  deliver({ source: 'text', text, confidence: 1 });
});

$('micBtn').addEventListener('click', () => {
  if (window.speechSynthesis?.speaking) { voice.stopSpeaking(); return; } // let the citizen interrupt
  if (voice.listening) { voice.current?.stop(); return; }
  if (S.pending) startListening();
});

voice.onInterim = (text) => { $('interim').textContent = text; };
voice.onLevel = (level) => {
  $('meterFill').style.width = `${Math.round(level * 100)}%`;
  $('micRing').style.transform = `scale(${1 + level * 0.6})`;
};

// Lines that shouldn't be repeated after a language switch.
const TRANSIENT = new Set([UI.ack, UI.ackShort, UI.langSwitched, UI.noSpeech, UI.noisy, UI.useButtons, UI.notUnderstood,
  UI.sayAgain, UI.offerLang, UI.skipped, UI.submitting]);
const YES_NO = [{ label: UI.yes, value: 'yes' }, { label: UI.no, value: 'no' }];
const SKIP = [{ label: UI.skip, value: 'skip' }];
const START_CHOICES = [
  { label: FORMS.ration.title, value: 'ration' },
  { label: FORMS.complaint.title, value: 'complaint' },
  { label: FORMS.pension.title, value: 'pension' },
  { label: UI.checkStatus, value: 'status' },
];
const PHOTO_CHOICES = [{ label: UI.addPhoto, value: 'photo' }, { label: UI.skip, value: 'skip' }];

// ------------------------------------------------------------------ conversation
class Conversation {
  constructor() {
    this.sid = ++S.session;
  }

  guard() {
    if (this.sid !== S.session) throw new Cancelled();
  }

  // spokenVars override vars for speech only, e.g. a reference number read digit by digit.
  // lang speaks one sentence in another language (the GPS language offer).
  async say(entry, vars, spokenVars, lang = S.lang) {
    this.guard();
    if (!TRANSIENT.has(entry) && lang === S.lang) this.last = { entry, vars, spokenVars };
    const text = typeof entry === 'string' ? entry : t(entry, lang, vars);
    const spoken = spokenVars ? t(entry, lang, { ...vars, ...spokenVars }) : text;
    addBubble('bot', text);
    S.recentSpoken = [spoken, ...(S.recentSpoken || [])].slice(0, 3);
    setMicState('speaking');
    await voice.speak(spoken, lang);
    this.guard();
    setMicState('idle');
  }

  // Waits for a non-empty answer. Handles silence, noise and a blocked microphone.
  // After two silent attempts the fallback buttons appear.
  async answer({ quick = null, fallback = null } = {}) {
    let silent = 0;
    for (;;) {
      const input = await waitInput(quick ?? (silent >= 2 ? fallback : null));
      this.guard();
      if (input.repeat) {
        if (this.last) await this.say(this.last.entry, this.last.vars, this.last.spokenVars);
        continue;
      }
      if (input.quick) { S.metrics.inputs.tap++; addBubble('user', input.text, 'tap'); return input; }
      if (input.text) {
        S.metrics.inputs[input.source === 'text' ? 'text' : 'voice']++;
        addBubble('user', input.text, input.source);
        const asked = nlu.detectLanguageRequest(input.text);
        if (asked) {
          // "Hindi" / "हिंदी" / "తెలుగు": switch, then repeat the question in the new language.
          setLang(asked, { chosen: true });
          await this.say(UI.langSwitched);
          if (this.last) await this.say(this.last.entry, this.last.vars, this.last.spokenVars);
          continue;
        }
        const detected = nlu.detectLanguage(input.text);
        if (detected && detected !== S.lang) setLang(detected);
        return input;
      }
      if (input.error === 'not-allowed' || input.error === 'service-not-allowed' || input.error === 'unsupported') {
        S.voiceBlocked = true;
        notice(t(UI.noVoice, S.lang));
        quick = quick ?? fallback;
        continue;
      }
      silent++;
      await this.say(input.peakLevel > 0.35 ? UI.noisy : UI.noSpeech);
      if (silent === 2 && fallback) await this.say(UI.useButtons);
    }
  }

  async yesNo() {
    for (let tries = 0; ; tries++) {
      const input = await this.answer({ quick: YES_NO });
      if (input.quick) return input.quick === 'yes';
      const yn = [input.text, ...(input.alternatives || [])].map(nlu.parseYesNo).find((v) => v !== null) ?? null;
      if (yn !== null) return yn;
      await this.say(UI.notUnderstood);
    }
  }

  async start() {
    S.form = null; S.values = {}; S.flags = {}; S.prefilled = new Set(); S.activeField = null;
    renderFields();
    $('receipt').classList.add('hidden');
    await this.say(UI.greeting);
    if (S.suggestedLang && S.suggestedLang !== S.lang && !S.langChosen) {
      await this.say(UI.offerLang, null, null, S.suggestedLang);
    }
    let misses = 0;
    for (;;) {
      const input = await this.answer({ quick: misses >= 2 ? START_CHOICES : null, fallback: START_CHOICES });
      if (input.quick === 'status' || (!input.quick && nlu.detectStatusQuery(input.text))) {
        await this.status(input.quick ? '' : input.text);
        await this.say(UI.greeting);
        continue;
      }
      const candidates = [input.text, ...(input.alternatives || [])];
      const intent = input.quick
        ? { formId: input.quick, issue: null }
        : candidates.map((c) => nlu.detectIntent(c, FORMS)).find((i) => i.formId) ?? { formId: null, issue: null };
      if (intent.formId) return this.fill(intent, input.quick ? '' : input.text);
      misses++;
      await this.say(UI.intentRetry);
    }
  }

  async fill(intent, firstText) {
    S.form = FORMS[intent.formId];
    S.values = {}; S.flags = {}; S.prefilled = new Set();
    S.metrics = { start: Date.now(), retries: 0, inputs: { voice: 0, text: 0, tap: 0 } };
    renderFields();
    await this.say(S.form.intro);

    // Fill whatever the first sentence already told us ("teen din se paani nahi aa raha").
    if (S.form.id === 'complaint' && firstText) {
      if (intent.issue) S.values.issue_type = intent.issue;
      const days = nlu.parseDuration(firstText);
      if (days != null) S.values.duration_days = days;
      if (nlu.tokens(firstText).length >= 4) S.values.description = firstText.trim();
      Object.keys(S.values).forEach((k) => S.prefilled.add(k));
      if (S.prefilled.size) {
        renderFields();
        const labels = S.form.fields.filter((f) => S.prefilled.has(f.id)).map((f) => t(f.label, S.lang));
        await this.say(UI.filledFromSpeech, { fields: labels.join(', ') });
      }
    }

    S.place = S.place ?? (await Promise.race([S.placePromise, sleep(1500).then(() => null)]));
    if (S.place) {
      await this.say(UI.confirmLocation, { place: S.place.place });
      if (!(await this.yesNo())) S.place = null;
    }

    for (const f of S.form.fields) {
      if (S.values[f.id] != null) continue;
      S.activeField = f.id;
      renderFields();
      await this.askField(f);
    }
    S.activeField = null;
    renderFields();
    return this.review();
  }

  setValue(f, value) {
    S.values[f.id] = f.sensitive ? maskAadhaar(value) : value; // raw Aadhaar never leaves this function
    delete S.flags[f.id];
    S.prefilled.delete(f.id);
    renderFields();
  }

  async flagForOperator(f) {
    S.flags[f.id] = 'operator';
    renderFields();
    await this.say(UI.operatorFlag);
  }

  async understandWithAi(f, text) {
    try {
      const res = await fetch('/api/understand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId: S.form.id, fieldId: f.id, text, question: t(f.prompt, 'en') }),
      }).then((r) => r.json());
      if (!res.ok) return { ok: false, reason: res.reason };
      return nlu.parseField(f, res.value);
    } catch {
      return { ok: false, reason: 'ai_unreachable' };
    }
  }

  // Photos come from the camera, not speech: offer the button, accept "skip" by voice.
  async askPhoto(f) {
    await this.say(f.prompt);
    for (let tries = 0; ; tries++) {
      const input = await this.answer({ quick: PHOTO_CHOICES });
      if (input.quick === 'photo') {
        const data = await pickPhoto();
        this.guard();
        if (data) { this.setValue(f, data); await this.say(UI.photoAdded); return; }
        continue;
      }
      const skip = input.quick === 'skip' || nlu.detectMeta(input.text) === 'skip' || nlu.parseYesNo(input.text) === false;
      if (skip || tries >= 1) { await this.say(UI.skipped); return; }
      await this.say(f.help);
    }
  }

  async askField(f) {
    if (f.type === 'photo') return this.askPhoto(f);
    let attempts = 0;
    await this.say(f.prompt);
    for (;;) {
      const input = await this.answer({ quick: f.required ? null : SKIP, fallback: SKIP });
      const meta = input.quick === 'skip' ? 'skip' : nlu.detectMeta(input.text);
      if (meta === 'skip') {
        if (f.required) return this.flagForOperator(f);
        await this.say(UI.skipped);
        return;
      }
      if (meta === 'repeat') { await this.say(f.prompt); continue; }
      if (meta === 'dontknow') {
        if (++attempts >= 3) return this.flagForOperator(f);
        await this.say(f.help);
        continue;
      }

      let parsed = nlu.parseField(f, input.text);
      for (const alt of input.alternatives || []) {
        if (parsed.ok) break;
        const p2 = nlu.parseField(f, alt);
        if (p2.ok) parsed = p2;
      }
      let viaAi = false;
      if (!parsed.ok && parsed.reason !== 'digits_len' && S.ai) {
        parsed = await this.understandWithAi(f, input.text);
        viaAi = parsed.ok;
      }
      this.guard();
      if (!parsed.ok) {
        S.metrics.retries++;
        if (++attempts >= 3) return this.flagForOperator(f);
        if (parsed.reason === 'digits_len') await this.say(UI.invalidDigits, { n: parsed.got, len: f.length });
        else await this.say(attempts === 1 ? UI.notUnderstood : f.help);
        continue;
      }

      const unsure = input.source === 'voice' && input.confidence > 0 && input.confidence < 0.6;
      if (f.confirm || unsure || viaAi) {
        await this.say(UI.confirmValue, { v: shown(f, parsed.value) }, { v: spokenValue(f, parsed.value) });
        if (!(await this.yesNo())) {
          if (++attempts >= 3) return this.flagForOperator(f);
          await this.say(UI.sayAgain);
          continue;
        }
        this.setValue(f, parsed.value);
        return;
      }
      this.setValue(f, parsed.value);
      const echo = !['text', 'location'].includes(f.type);
      await this.say(echo ? UI.ack : UI.ackShort, { v: shown(f, parsed.value) }, { v: spokenValue(f, parsed.value) });
      return;
    }
  }

  readBack(mode) {
    const sep = ['hi', 'mr', 'bn'].includes(S.lang) ? '। ' : '. ';
    return S.form.fields
      .filter((f) => S.values[f.id] != null && formatValue(f, S.values[f.id], S.lang, mode))
      .map((f) => `${t(f.label, S.lang)}: ${formatValue(f, S.values[f.id], S.lang, mode)}`)
      .join(sep);
  }

  async review() {
    await this.say(UI.reviewIntro);
    await this.say({ [S.lang]: '{all}' }, { all: this.readBack('display') }, { all: this.readBack('speech') });
    let first = true;
    for (;;) {
      if (first) await this.say(UI.reviewAsk, { example: t(S.form.reviewExample, S.lang) });
      else await this.say(UI.reviewAskAgain);
      first = false;
      const input = await this.answer({ quick: YES_NO, fallback: YES_NO });
      if (!input.quick && nlu.detectMeta(input.text)) { await this.say(UI.notUnderstood); continue; }
      const correction = input.quick ? null : nlu.detectCorrection(input.text, S.form);
      if (correction) { await this.correct(correction); continue; }
      const yes = input.quick ? input.quick === 'yes' : nlu.parseYesNo(input.text);
      if (yes === true) return this.submit();
      if (yes === null) { await this.say(UI.notUnderstood); continue; }

      // Plain "no": ask which field, offering one button per field.
      await this.say(UI.correctionWhat);
      const fieldButtons = S.form.fields.map((f) => ({ label: f.label, value: f.id }));
      const which = await this.answer({ quick: fieldButtons });
      const target = which.quick ? { fieldId: which.quick, rest: '' } : nlu.detectCorrection(which.text, S.form);
      if (target) await this.correct(target);
      else await this.say(UI.notUnderstood);
    }
  }

  async correct({ fieldId, rest }) {
    const f = S.form.fields.find((x) => x.id === fieldId);
    const parsed = rest ? nlu.parseField(f, rest) : { ok: false };
    let accepted = parsed.ok;
    if (parsed.ok && f.confirm) {
      await this.say(UI.confirmValue, { v: shown(f, parsed.value) }, { v: spokenValue(f, parsed.value) });
      accepted = await this.yesNo();
    }
    if (accepted) this.setValue(f, parsed.value);
    else {
      delete S.values[f.id];
      S.activeField = f.id;
      renderFields();
      await this.askField(f);
      S.activeField = null;
      renderFields();
    }
    if (S.values[f.id] != null) {
      await this.say(UI.updated, { label: t(f.label, S.lang), v: shown(f, S.values[f.id]) }, { v: spokenValue(f, S.values[f.id]) });
    }
  }

  async submit() {
    addBubble('bot', t(UI.submitting, S.lang));
    const body = {
      formId: S.form.id,
      lang: S.lang,
      values: S.values,
      flags: S.flags,
      context: S.place ? { place: S.place.place, district: S.place.district, state: S.place.state } : {},
      meta: {
        durationSec: Math.round((Date.now() - S.metrics.start) / 1000),
        retries: S.metrics.retries,
        inputs: S.metrics.inputs,
      },
    };
    let app;
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      app = await res.json();
    } catch (err) {
      console.error('submit failed', err);
      await this.say(UI.submitFailed);
      const retry = await this.answer({ quick: [{ label: UI.send, value: 'retry' }] });
      if (retry.quick === 'retry' || nlu.parseYesNo(retry.text)) return this.submit();
      return this.after();
    }
    this.guard();
    S.lastRef = app.ref;
    showReceipt(app);
    const docs = t(S.form.docs, S.lang);
    await this.say(UI.submitted, { ref: app.ref, docs: docs.join(', ') }, { ref: spokenRef(app.ref) });
    if (app.similarBefore > 0) await this.say(UI.duplicateNotice, { n: app.similarBefore });
    return this.after();
  }

  async after() {
    for (;;) {
      const choices = [{ label: UI.checkStatus, value: 'status' }, { label: UI.newForm, value: 'new' }];
      const input = await this.answer({ quick: choices });
      if (input.quick === 'new') return new Conversation().start();
      if (input.quick === 'status' || nlu.detectStatusQuery(input.text)) { await this.status(input.text || ''); continue; }
      const intent = nlu.detectIntent(input.text, FORMS);
      if (intent.formId) { $('receipt').classList.add('hidden'); return this.fill(intent, input.text); }
      await this.say(UI.notUnderstood);
    }
  }

  async status(text) {
    let ref = nlu.extractRef(text) || S.lastRef;
    if (!ref) {
      await this.say(UI.statusAskRef);
      const input = await this.answer();
      ref = nlu.extractRef(input.text);
    }
    const res = ref ? await fetch(`/api/applications/${encodeURIComponent(ref)}/status`).catch(() => null) : null;
    this.guard();
    if (!res?.ok) return this.say(UI.statusNotFound);
    const s = await res.json();
    await this.say(UI.statusReply, { ref: s.ref, status: t(s.statusLabel, S.lang) }, { ref: spokenRef(s.ref) });
  }
}

// Same value, two forms: what the screen shows ("98450 12345") and what the voice reads ("9 8 4 5 0 ...").
const shown = (f, v) => formatValue(f, f.sensitive ? maskAadhaar(v) : v, S.lang, 'display');
const spokenValue = (f, v) => formatValue(f, v, S.lang, 'speech');
const spokenRef = (ref) => `F S, ${ref.replace(/\D/g, '').split('').join(' ')}`;

function showReceipt(app) {
  $('refNo').textContent = app.ref;
  $('smsBody').textContent = `${app.sms?.to ?? ''} · ${app.sms?.text ?? ''}`;
  $('docsList').replaceChildren(...t(app.docs, S.lang).map((d) => Object.assign(document.createElement('li'), { textContent: d })));
  $('printLink').href = `/receipt.html?ref=${encodeURIComponent(app.ref)}`;
  $('shareLink').href = `https://wa.me/?text=${encodeURIComponent(app.sms?.text ?? app.ref)}`;
  $('receipt').classList.remove('hidden');
  $('receipt').scrollIntoView({ behavior: 'smooth' });
}

// Camera or gallery → JPEG shrunk to at most 800px, so it fits in one small request.
function pickPhoto() {
  const input = $('photoInput');
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => {
      if (settled) return;
      settled = true;
      clearTimeout(giveUp);
      window.removeEventListener('focus', onFocus);
      input.onchange = null; input.oncancel = null; input.value = '';
      resolve(v);
    };
    // Never wait forever: some browsers don't fire "cancel", or the picker may not open at all.
    const giveUp = setTimeout(() => done(null), 60_000);
    const onFocus = () => setTimeout(() => { if (!input.files?.length) done(null); }, 1500);
    window.addEventListener('focus', onFocus);
    input.oncancel = () => done(null);
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return done(null);
      try {
        const img = await createImageBitmap(file);
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        let data = canvas.toDataURL('image/jpeg', 0.7);
        if (data.length > 380_000) data = canvas.toDataURL('image/jpeg', 0.45);
        done(data.length <= 400_000 ? data : null);
      } catch {
        done(null);
      }
    };
    input.click();
  });
}

$('repeatBtn').addEventListener('click', () => {
  if (window.speechSynthesis?.speaking) return;
  deliver({ repeat: true });
});
$('slowBtn').addEventListener('click', () => {
  const slow = $('slowBtn').getAttribute('aria-pressed') !== 'true';
  $('slowBtn').setAttribute('aria-pressed', String(slow));
  voice.rate = slow ? 0.75 : 0.95;
  localStorage.setItem('fs-slow', slow ? '1' : '0');
});
if (localStorage.getItem('fs-slow') === '1') { $('slowBtn').setAttribute('aria-pressed', 'true'); voice.rate = 0.75; }

async function run(conversation) {
  try {
    await conversation.start();
  } catch (err) {
    if (!(err instanceof Cancelled)) throw err;
  }
}

function restart() {
  voice.stop();
  voice.stopSpeaking();
  deliver({ cancelled: true });
  $('chat').replaceChildren();
  run(new Conversation());
}

$('newBtn').addEventListener('click', restart);
$('statusBtn').addEventListener('click', () => deliver({ source: 'tap', quick: 'status', text: t(UI.checkStatus, S.lang) }));

$('startBtn').addEventListener('click', async () => {
  $('welcome').classList.add('hidden');
  $('app').classList.remove('hidden');
  if (!voice.sttSupported) notice(t(UI.noVoice, S.lang));
  voice.initMeter();
  // Location only suggests a language (Karnataka -> offer Kannada). It never switches on its own:
  // someone in Hyderabad may well speak Hindi, and forcing Telugu would make Chrome mishear them.
  S.placePromise = locate().then((p) => {
    S.place = p;
    if (p && p.lang !== S.lang) { S.suggestedLang = p.lang; renderLangChips(); }
    return p;
  });
  await Promise.race([S.placePromise, sleep(2500)]);
  run(new Conversation());
});

async function init() {
  setLang(S.lang);
  try {
    const cfg = await fetch('/api/config').then((r) => r.json());
    S.ai = cfg.ai;
    $('aiBadge').textContent = cfg.aiNote;
    $('aiBadge').classList.toggle('on', cfg.ai);
  } catch {
    $('aiBadge').textContent = 'offline';
  }
  setTimeout(checkTtsVoice, 800);
}
init();
