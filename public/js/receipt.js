// Printable filled form: the citizen's language next to English, ready to hand in at the counter.
import { t } from '/shared/forms.js';

const el = (tag, props = {}, children = []) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...children);
  return n;
};

document.getElementById('printBtn').addEventListener('click', () => window.print());

async function main() {
  const paper = document.getElementById('paper');
  const ref = new URLSearchParams(location.search).get('ref') || '';
  const res = await fetch(`/api/applications/${encodeURIComponent(ref)}`);
  if (!res.ok) {
    paper.replaceChildren(el('p', { textContent: 'Form not found.' }));
    return;
  }
  const a = await res.json();
  const bilingual = a.lang !== 'en';
  const rows = a.fields.map((f) =>
    el('tr', {}, [
      el('th', {}, [
        el('span', { textContent: f.label.en }),
        ...(bilingual ? [el('small', { textContent: t(f.label, a.lang) })] : []),
      ]),
      el('td', { textContent: f.flagged ? '[ to be filled by operator ]' : f.value || '—' }),
    ]),
  );
  paper.replaceChildren(
    el('header', { className: 'paper-head' }, [
      el('p', { className: 'paper-kicker', textContent: 'Filled with Form Saathi (prototype, not an official submission)' }),
      el('h1', { textContent: a.officialTitle }),
      el('p', { textContent: bilingual ? t(a.formTitle, a.lang) : '' }),
    ]),
    el('dl', { className: 'paper-meta' }, [
      el('dt', { textContent: 'Reference' }), el('dd', { textContent: a.ref }),
      el('dt', { textContent: 'Filed on' }), el('dd', { textContent: new Date(a.createdAt).toLocaleString('en-IN') }),
      el('dt', { textContent: 'Department' }), el('dd', { textContent: a.department }),
      el('dt', { textContent: 'Status' }), el('dd', { textContent: a.statusLabel.en }),
      ...(a.place ? [el('dt', { textContent: 'Location (GPS)' }), el('dd', { textContent: a.place })] : []),
    ]),
    el('table', { className: 'paper-table' }, [el('tbody', {}, rows)]),
    ...(a.photo ? [el('section', {}, [el('h2', { textContent: 'Photo of the problem' }), el('img', { className: 'paper-photo', src: a.photo, alt: 'Complaint photo' })])] : []),
    el('section', { className: 'paper-docs' }, [
      el('h2', { textContent: 'Status history' }),
      el('ul', { className: 'timeline' }, a.history.map((h) => el('li', { textContent: `${h.label.en} · ${new Date(h.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}` }))),
    ]),
    el('section', { className: 'paper-docs' }, [
      el('h2', { textContent: 'Documents to attach' }),
      el('ul', {}, a.docs.en.map((d, i) => el('li', { textContent: bilingual ? `${d} / ${a.docs[a.lang][i]}` : d }))),
    ]),
    el('footer', { className: 'paper-sign' }, [
      el('div', { textContent: "Applicant's signature / thumb impression" }),
      el('div', { textContent: 'Received by (official)' }),
    ]),
  );
  document.title = `${a.ref} · Form Saathi`;
}
main();
