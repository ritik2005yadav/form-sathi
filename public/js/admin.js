// Officer dashboard: every application, its flags, duplicate clusters and status.
import { STATUS, LANG_NAMES } from '/shared/forms.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, children = []) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
};
let all = [];

const fieldVal = (app, id) => app.fields.find((f) => f.id === id)?.valueEn ?? '';
const citizen = (app) => fieldVal(app, 'name') || fieldVal(app, 'applicant_name') || '—';

function details(app) {
  if (app.formId === 'complaint') return `${fieldVal(app, 'issue_type')}: ${fieldVal(app, 'description')}`;
  if (app.formId === 'pension') return `Age ${fieldVal(app, 'age')} · ${fieldVal(app, 'monthly_income')}/month`;
  return `${fieldVal(app, 'family')} · ${fieldVal(app, 'monthly_income')}/month`;
}

const median = (xs) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;

// The metrics from the pitch: time to complete, voice share, finished without operator help.
function renderImpact(items) {
  const withMeta = items.filter((a) => a.meta?.durationSec > 0);
  const med = median(withMeta.map((a) => a.meta.durationSec));
  const inputs = withMeta.reduce((acc, a) => ({ voice: acc.voice + a.meta.inputs.voice, all: acc.all + a.meta.inputs.voice + a.meta.inputs.text + a.meta.inputs.tap }), { voice: 0, all: 0 });
  const noHelp = items.filter((a) => !a.fields.some((f) => f.flagged)).length;
  const avgRetries = withMeta.length ? withMeta.reduce((n, a) => n + a.meta.retries, 0) / withMeta.length : 0;
  const stat = (n, label) => el('div', { className: 'stat' }, [el('b', { textContent: n }), el('span', { textContent: label })]);
  $('impact').replaceChildren(
    stat(med == null ? '—' : mmss(med), 'median time to complete'),
    stat(inputs.all ? `${Math.round((inputs.voice / inputs.all) * 100)}%` : '—', 'answers given by voice'),
    stat(items.length ? `${Math.round((noHelp / items.length) * 100)}%` : '—', 'finished without operator help'),
    stat(avgRetries.toFixed(1), 'retries per form'),
  );
}

function exportCsv() {
  const cols = ['ref', 'form', 'status', 'language', 'department', 'place', 'filed', 'duration_sec', 'retries', 'voice_answers', 'operator_flags', 'similar_reports'];
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = all.map((a) => [a.ref, a.formTitle.en, a.statusLabel.en, LANG_NAMES[a.lang], a.department, a.place ?? '', a.createdAt,
    a.meta?.durationSec ?? '', a.meta?.retries ?? '', a.meta?.inputs?.voice ?? '', a.fields.filter((f) => f.flagged).map((f) => f.id).join(' '), a.similarReports ?? '']);
  const csv = [cols, ...rows].map((r) => r.map(esc).join(',')).join('\n');
  const link = el('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv' })), download: 'form-saathi-applications.csv' });
  link.click();
  URL.revokeObjectURL(link.href);
}

function toast(text) {
  const t = el('div', { className: 'toast', textContent: text });
  document.body.append(t);
  setTimeout(() => t.remove(), 4500);
}

function renderStats(items) {
  const flagged = items.filter((a) => a.fields.some((f) => f.flagged)).length;
  const open = items.filter((a) => a.status !== 'resolved').length;
  const clusters = items.filter((a) => (a.similarReports ?? 0) > 1).length;
  const stat = (n, label) => el('div', { className: 'stat' }, [el('b', { textContent: String(n) }), el('span', { textContent: label })]);
  $('stats').replaceChildren(
    stat(items.length, 'applications'),
    stat(open, 'open'),
    stat(flagged, 'need operator help'),
    stat(clusters, 'in duplicate clusters'),
  );
}

async function setStatus(ref, status, select) {
  select.disabled = true;
  const res = await fetch(`/api/admin/applications/${encodeURIComponent(ref)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  select.disabled = false;
  if (!res.ok) { toast('Could not update status'); return; }
  const updated = await res.json();
  if (updated.sms) toast(`SMS to citizen (demo) ${updated.sms.to}: ${updated.sms.text}`);
  await load();
}

function render() {
  const fForm = $('fForm').value;
  const fStatus = $('fStatus').value;
  const fFlagged = $('fFlagged').checked;
  const items = all.filter(
    (a) => (!fForm || a.formId === fForm) && (!fStatus || a.status === fStatus) && (!fFlagged || a.fields.some((f) => f.flagged)),
  );
  renderStats(all);
  renderImpact(all);
  $('rows').replaceChildren(
    ...items.map((a) => {
      const select = el('select', {}, Object.keys(STATUS).map((s) => el('option', { value: s, textContent: STATUS[s].en, selected: s === a.status })));
      select.addEventListener('change', () => setStatus(a.ref, select.value, select));
      const badges = [];
      if (a.similarReports > 1) badges.push(el('span', { className: 'tag warn', textContent: `${a.similarReports} similar reports` }));
      const flagged = a.fields.filter((f) => f.flagged).map((f) => f.label.en);
      if (flagged.length) badges.push(el('span', { className: 'tag flag', textContent: `Operator: ${flagged.join(', ')}` }));
      return el('tr', {}, [
        el('td', {}, [el('a', { href: `/receipt.html?ref=${encodeURIComponent(a.ref)}`, target: '_blank', rel: 'noopener', textContent: a.ref })]),
        el('td', { textContent: a.formTitle.en }),
        el('td', { textContent: citizen(a) }),
        el('td', {}, [el('div', { textContent: details(a) }), ...badges, ...(a.photo ? [el('img', { className: 'admin-thumb', src: a.photo, alt: 'Complaint photo' })] : [])]),
        el('td', { textContent: a.place || fieldVal(a, 'location') || '—' }),
        el('td', { textContent: LANG_NAMES[a.lang] }),
        el('td', { textContent: a.department }),
        el('td', {}, [select]),
        el('td', { textContent: new Date(a.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) }),
      ]);
    }),
  );
  if (!items.length) $('rows').append(el('tr', {}, [el('td', { colSpan: 9, textContent: 'No applications match.' })]));
}

async function load() {
  const res = await fetch('/api/admin/applications');
  if (!res.ok) {
    document.querySelector('.admin-main').replaceChildren(el('p', { className: 'demo-note', textContent: 'The officer dashboard is switched off on this public demo. Run the app locally (docker compose up) to see it.' }));
    return false;
  }
  all = await res.json();
  render();
  return true;
}

['fForm', 'fStatus', 'fFlagged'].forEach((id) => $(id).addEventListener('change', render));
$('refresh').addEventListener('click', load);
$('exportCsv').addEventListener('click', exportCsv);
load().then((ok) => { if (ok) setInterval(load, 15000); });
