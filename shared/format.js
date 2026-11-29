// Turn stored field values back into words: for the screen, for speech, and for the printed form.
import { RELATIONS, WORDS, t } from './forms.js';

const inr = (n) => Number(n).toLocaleString('en-IN');

// Spoken digits: "9845012345" -> "9 8 4 5 0, 1 2 3 4 5" so speech engines read them one by one.
export function spokenDigits(digits) {
  const groups = digits.length === 10 ? [digits.slice(0, 5), digits.slice(5)] : digits.match(/.{1,4}/g) || [];
  return groups.map((g) => g.split('').join(' ')).join(', ');
}

export const maskAadhaar = (digits) => `XXXX-XXXX-${String(digits).slice(-4)}`;
export const maskPhone = (digits) => (digits ? `XXXXXX${String(digits).slice(-4)}` : '');

function durationWords(days, lang) {
  if (days === 0) return t(WORDS.today, lang);
  const [n, unit] =
    days % 365 === 0 ? [days / 365, WORDS.year]
      : days % 30 === 0 ? [days / 30, WORDS.month]
        : days % 7 === 0 ? [days / 7, WORDS.week]
          : [days, WORDS.day];
  const word = lang === 'en' && n !== 1 ? unit.enPlural : t(unit, lang);
  const since = t(WORDS.since, lang);
  if (lang === 'en') return `${n} ${word}`;
  // Languages like Kannada, Tamil, Telugu, Bengali and Marathi carry "since" inside the word: ದಿನದಿಂದ, நாட்களாக
  if (unit.since?.[lang]) return `${n} ${unit.since[lang]}`;
  return `${n} ${word} ${since}`.trim();
}

function familyWords(value, lang) {
  const counts = {};
  for (const m of value.members || []) counts[m] = (counts[m] || 0) + 1;
  const parts = Object.entries(counts).map(([rel, c]) => (c > 1 ? `${c} ${t(RELATIONS[rel], lang)}` : t(RELATIONS[rel], lang)));
  const head = `${value.count} ${t(WORDS.people, lang)}`;
  return parts.length ? `${head} (${parts.join(', ')})` : head;
}

// mode: 'display' (screen and print) or 'speech' (what the assistant says aloud)
export function formatValue(field, value, lang, mode = 'display') {
  if (value == null || value === '') return '';
  switch (field.type) {
    case 'choice': {
      const opt = field.options.find((o) => o.id === value);
      return opt ? t(opt.label, lang) : String(value);
    }
    case 'amount':
      return mode === 'speech' ? `${value} ${t(WORDS.rupees, lang)}` : `₹${inr(value)}`;
    case 'duration':
      return durationWords(value, lang);
    case 'number':
      return field.id === 'age' ? `${value} ${t(WORDS.yearsOld, lang)}` : String(value);
    case 'photo':
      return mode === 'speech' ? '' : '📷';
    case 'family':
      return mode === 'speech' ? `${value.count} ${t(WORDS.people, lang)}` : familyWords(value, lang);
    case 'digits':
      if (field.sensitive) {
        // Stored value is already masked ("XXXX-XXXX-1234"); raw digits only exist before storing.
        const last4 = String(value).slice(-4);
        return mode === 'speech' ? `${t(WORDS.lastFour, lang)} ${last4.split('').join(' ')}` : maskAadhaar(last4);
      }
      return mode === 'speech' ? spokenDigits(String(value)) : String(value).replace(/^(\d{5})(\d{5})$/, '$1 $2');
    default:
      return String(value);
  }
}
