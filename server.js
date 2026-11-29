import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FORMS, UI, STATUS, RELATIONS, LANGS, getField, t } from './shared/forms.js';
import { formatValue, maskPhone } from './shared/format.js';
import { Store } from './store.js';
import { aiEnabled, aiModel, understand } from './ai.js';
import { seedDemo } from './seed.js';

const here = path.dirname(fileURLToPath(import.meta.url));
// Loopback by default. The Docker image sets HOST=0.0.0.0 inside the container, and
// docker-compose publishes the port on 127.0.0.1 only.
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 3000;
const store = new Store(path.join(here, 'data', 'applications.json'));
// The officer dashboard has no login in this prototype. Set ADMIN_ENABLED=false on any public
// deployment so its routes are switched off rather than left open.
const ADMIN_ENABLED = process.env.ADMIN_ENABLED !== 'false';

if (process.env.SEED_DEMO !== 'false' && store.all().length === 0) await seedDemo(store);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '512kb' })); // room for one compressed complaint photo
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'microphone=(self), geolocation=(self), camera=()',
    'Content-Security-Policy':
      "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'",
  });
  next();
});
app.use('/shared', express.static(path.join(here, 'shared')));
app.use(express.static(path.join(here, 'public')));

// ------------------------------------------------------------------ validation
const REL_IDS = new Set(Object.keys(RELATIONS));
const str = (v, max = 400) => (typeof v === 'string' && v.trim().length > 0 && v.length <= max ? v.trim() : null);

function cleanValue(field, v) {
  switch (field.type) {
    case 'choice':
      return field.options.some((o) => o.id === v) ? v : null;
    case 'amount':
      return Number.isFinite(v) && v >= 0 && v <= 1e9 ? Math.round(v) : null;
    case 'number':
      return Number.isInteger(v) && (field.min == null || v >= field.min) && (field.max == null || v <= field.max) ? v : null;
    case 'photo':
      // A JPEG the browser already shrank to ~800px. Nothing else is accepted.
      return typeof v === 'string' && v.length <= 400_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) ? v : null;
    case 'duration':
      return Number.isInteger(v) && v >= 0 && v <= 36500 ? v : null;
    case 'family':
      if (!v || !Number.isInteger(v.count) || v.count < 1 || v.count > 50) return null;
      if (!Array.isArray(v.members) || v.members.length > 50 || !v.members.every((m) => REL_IDS.has(m))) return null;
      return { count: v.count, members: v.members };
    case 'digits':
      if (field.sensitive) return typeof v === 'string' && /^XXXX-XXXX-\d{4}$/.test(v) ? v : null; // never accept full Aadhaar
      return typeof v === 'string' && new RegExp(`^\\d{${field.length}}$`).test(v) ? v : null;
    default:
      return str(v);
  }
}

function departmentFor(formId, values) {
  if (FORMS[formId].department) return FORMS[formId].department;
  const opt = getField('complaint', 'issue_type').options.find((o) => o.id === values.issue_type);
  return opt?.dept ?? 'Ward Office (General)';
}

const placeKey = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const clusterKey = (a) => (a.formId === 'complaint' ? `${a.values.issue_type}|${placeKey(a.values.location)}` : null);

// How the conversation went, for the impact numbers on the dashboard. Counts only, no content.
function cleanMeta(m) {
  const int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
  return {
    durationSec: int(m?.durationSec, 7200),
    retries: int(m?.retries, 500),
    inputs: { voice: int(m?.inputs?.voice, 500), text: int(m?.inputs?.text, 500), tap: int(m?.inputs?.tap, 500) },
  };
}

// Public view: never includes the full phone number or anything beyond masked Aadhaar.
function publicView(a, extra = {}) {
  const form = FORMS[a.formId];
  const fields = form.fields.map((f) => ({
    id: f.id,
    label: f.label,
    value: f.id === 'phone' ? maskPhone(a.values.phone) : formatValue(f, a.values[f.id], a.lang),
    valueEn: f.id === 'phone' ? maskPhone(a.values.phone) : formatValue(f, a.values[f.id], 'en'),
    flagged: Boolean(a.flags?.[f.id]),
  }));
  return {
    ref: a.ref,
    formId: a.formId,
    formTitle: form.title,
    officialTitle: form.officialTitle,
    lang: a.lang,
    status: a.status,
    statusLabel: STATUS[a.status],
    history: (a.history ?? [{ status: a.status, at: a.createdAt }]).map((h) => ({ ...h, label: STATUS[h.status] })),
    photo: a.values.photo ?? null,
    department: a.department,
    place: a.context?.place ?? null,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt ?? a.createdAt,
    fields,
    docs: form.docs,
    ...extra,
  };
}

// ------------------------------------------------------------------ routes
app.get('/api/config', (req, res) => {
  res.json({
    ai: aiEnabled,
    aiModel: aiEnabled ? aiModel : null,
    aiNote: aiEnabled ? `AI help on (${aiModel})` : 'AI key not set: using built-in parser',
    admin: ADMIN_ENABLED,
    languages: LANGS,
  });
});

app.post('/api/understand', async (req, res) => {
  const { formId, fieldId, text, question } = req.body || {};
  const field = getField(formId, fieldId);
  const answer = str(text, 500);
  if (!field || !answer) return res.status(400).json({ ok: false, reason: 'bad_request' });
  if (!aiEnabled) return res.json({ ok: false, reason: 'ai_disabled' });
  res.json(await understand(field, answer, str(question, 500) ?? ''));
});

app.post('/api/applications', async (req, res) => {
  const { formId, lang, values = {}, flags = {}, context = {}, meta = {} } = req.body || {};
  const form = FORMS[formId];
  if (!form || !LANGS.includes(lang)) return res.status(400).json({ error: 'Unknown form or language' });

  const clean = {};
  const cleanFlags = {};
  for (const f of form.fields) {
    if (flags[f.id] === 'operator') cleanFlags[f.id] = 'operator';
    if (values[f.id] == null) continue;
    const v = cleanValue(f, values[f.id]);
    if (v == null) return res.status(400).json({ error: `Invalid value for ${f.id}` });
    clean[f.id] = v;
  }
  const missing = form.fields.filter((f) => f.required && clean[f.id] == null && !cleanFlags[f.id]);
  if (missing.length) return res.status(400).json({ error: `Missing: ${missing.map((f) => f.id).join(', ')}` });

  const ref = store.newRef();
  const now = new Date().toISOString();
  const application = {
    ref,
    formId,
    lang,
    values: clean,
    flags: cleanFlags,
    context: { place: str(context.place, 120), district: str(context.district, 80), state: str(context.state, 80) },
    department: departmentFor(formId, clean),
    status: 'submitted',
    history: [{ status: 'submitted', at: now }],
    meta: cleanMeta(meta),
    createdAt: now,
  };
  // Tell the citizen if neighbours already reported the same problem at the same place.
  const similarBefore = formId === 'complaint' ? store.all().filter((a) => clusterKey(a) === clusterKey(application)).length : 0;
  await store.add(application);

  const smsText = t(UI.smsText, lang, { form: t(form.title, lang), ref });
  // Prototype: SMS is simulated. A real gateway (MSG91, Twilio, etc.) would be called here.
  console.log(`[sms:mock] to ${maskPhone(clean.phone) || 'n/a'}: ${smsText}`);
  res.status(201).json(publicView(application, { sms: { to: maskPhone(clean.phone), text: smsText }, similarBefore }));
});

const REF_RE = /^FS-\d{4}-\d{5}$/;

app.get('/api/applications/:ref', (req, res) => {
  const a = REF_RE.test(req.params.ref) && store.get(req.params.ref);
  if (!a) return res.status(404).json({ error: 'Not found' });
  res.json(publicView(a));
});

app.get('/api/applications/:ref/status', (req, res) => {
  const a = REF_RE.test(req.params.ref) && store.get(req.params.ref);
  if (!a) return res.status(404).json({ error: 'Not found' });
  res.json({ ref: a.ref, formId: a.formId, status: a.status, statusLabel: STATUS[a.status], updatedAt: a.updatedAt ?? a.createdAt });
});

// Officer dashboard data. Prototype only: on a public deployment this must sit behind real
// authentication for officials before it is exposed (see README, "Before a public launch").
app.use('/api/admin', (req, res, next) => (ADMIN_ENABLED ? next() : res.status(404).json({ error: 'Dashboard disabled on this deployment' })));

app.get('/api/admin/applications', (req, res) => {
  const items = store.all();
  const clusters = new Map();
  for (const a of items) {
    const k = clusterKey(a);
    if (k) clusters.set(k, (clusters.get(k) || 0) + 1);
  }
  res.json(items.map((a) => publicView(a, { similarReports: clusterKey(a) ? clusters.get(clusterKey(a)) : null, meta: a.meta ?? null })));
});

app.patch('/api/admin/applications/:ref', async (req, res) => {
  const status = req.body?.status;
  if (!REF_RE.test(req.params.ref) || !STATUS[status]) return res.status(400).json({ error: 'Bad request' });
  const current = store.get(req.params.ref);
  if (!current) return res.status(404).json({ error: 'Not found' });
  const history = [...(current.history ?? [{ status: current.status, at: current.createdAt }]), { status, at: new Date().toISOString() }];
  const a = await store.update(req.params.ref, { status, history });
  const smsText = t(UI.statusSms, a.lang, { ref: a.ref, status: t(STATUS[status], a.lang) });
  console.log(`[sms:mock] to ${maskPhone(a.values.phone) || 'n/a'}: ${smsText}`);
  res.json(publicView(a, { sms: { to: maskPhone(a.values.phone), text: smsText } }));
});

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed' || err?.type === 'entity.too.large') return res.status(400).json({ error: 'Bad request body' });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

app.listen(PORT, HOST, () => {
  console.log(`Form Saathi running on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(aiEnabled ? `AI help on (${aiModel})` : 'AI key not set: using built-in parser');
});
