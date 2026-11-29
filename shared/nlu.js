// Rule-based understanding of spoken answers in Hindi, Kannada, English and mixes of them.
// Works with no API key. Input is whatever the speech recogniser (or the user's keyboard)
// produced: Devanagari, Kannada script, or romanised text like "das hazaar" / "hattu saavira".

const DEVANAGARI = /[ऀ-ॿ]/;
const KANNADA = /[ಀ-೿]/;
const TAMIL = /[஀-௿]/;
const TELUGU = /[ఀ-౿]/;
const BENGALI = /[ঀ-৿]/;

export function normalize(text = '') {
  return String(text)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966)) // Devanagari digits
    .replace(/[೦-೯]/g, (d) => String(d.charCodeAt(0) - 0x0ce6)) // Kannada digits
    .replace(/[௦-௯]/g, (d) => String(d.charCodeAt(0) - 0x0be6)) // Tamil digits
    .replace(/[౦-౯]/g, (d) => String(d.charCodeAt(0) - 0x0c66)) // Telugu digits
    .replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)) // Bengali digits
    .replace(/(\d)[,\s](?=\d{3}\b)/g, '$1') // "10,000" / "10 000" -> "10000"
    .replace(/[.,!?;:।|"'“”‘’()[\]{}…\-–—/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokens(text) {
  const n = normalize(text);
  return n ? n.split(' ') : [];
}

const matchesPhrase = (norm, phrase) => {
  const p = normalize(phrase);
  return p.includes(' ') ? ` ${norm} `.includes(` ${p} `) : norm.split(' ').includes(p);
};
const hasAny = (text, list) => {
  const norm = normalize(text);
  return list.some((w) => matchesPhrase(norm, w));
};

// ---------------------------------------------------------------- numbers
// Value of a single number word. Multipliers (100, 1000, 100000) are combined in parseAmount.
const NUMBER_WORDS = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000,
  lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000,
  // Hindi (romanised)
  shunya: 0, shoonya: 0, sifar: 0, ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4,
  paanch: 5, panch: 5, paach: 5, chhe: 6, chhah: 6, chah: 6, che: 6, saat: 7, sat: 7,
  aath: 8, ath: 8, nau: 9, das: 10, dus: 10, gyarah: 11, gyara: 11, barah: 12, baarah: 12,
  bara: 12, terah: 13, chaudah: 14, pandrah: 15, solah: 16, satrah: 17, atharah: 18,
  unnis: 19, bees: 20, bis: 20, pachchis: 25, pachis: 25, tees: 30, chalis: 40, chaalis: 40,
  pachas: 50, pachaas: 50, sattar: 70, assi: 80, nabbe: 90, sau: 100,
  hazaar: 1000, hazar: 1000, hajar: 1000, hajaar: 1000, dedh: 1.5, dhai: 2.5, dhaai: 2.5,
  // Hindi (Devanagari)
  'शून्य': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6,
  'छे': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12, 'तेरह': 13,
  'चौदह': 14, 'पंद्रह': 15, 'सोलह': 16, 'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20,
  'पच्चीस': 25, 'तीस': 30, 'चालीस': 40, 'पचास': 50, 'साठ': 60, 'सत्तर': 70, 'अस्सी': 80,
  'नब्बे': 90, 'सौ': 100, 'हज़ार': 1000, 'हजार': 1000, 'लाख': 100000, 'डेढ़': 1.5, 'ढाई': 2.5,
  // Kannada (romanised)
  sonne: 0, ondu: 1, ond: 1, eradu: 2, erdu: 2, mooru: 3, muru: 3, naalku: 4, nalku: 4,
  aidu: 5, aaru: 6, elu: 7, yelu: 7, entu: 8, ombattu: 9, hattu: 10, hannondu: 11,
  hanneradu: 12, hadimooru: 13, hadinalku: 14, hadinaidu: 15, hadinaaru: 16, hadinelu: 17,
  hadinentu: 18, hattombattu: 19, ippattu: 20, muvattu: 30, nalavattu: 40, aivattu: 50,
  nooru: 100, nuru: 100, saavira: 1000, savira: 1000, laksha: 100000,
  ibbaru: 2, muvaru: 3, naalvaru: 4, aivaru: 5,
  // Kannada (script)
  'ಸೊನ್ನೆ': 0, 'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7,
  'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9, 'ಹತ್ತು': 10, 'ಹನ್ನೊಂದು': 11, 'ಹನ್ನೆರಡು': 12, 'ಹದಿಮೂರು': 13,
  'ಹದಿನಾಲ್ಕು': 14, 'ಹದಿನೈದು': 15, 'ಹದಿನಾರು': 16, 'ಹದಿನೇಳು': 17, 'ಹದಿನೆಂಟು': 18,
  'ಹತ್ತೊಂಬತ್ತು': 19, 'ಇಪ್ಪತ್ತು': 20, 'ಮೂವತ್ತು': 30, 'ನಲವತ್ತು': 40, 'ಐವತ್ತು': 50,
  'ನೂರು': 100, 'ಸಾವಿರ': 1000, 'ಲಕ್ಷ': 100000, 'ಇಬ್ಬರು': 2, 'ಮೂವರು': 3, 'ನಾಲ್ವರು': 4, 'ಐವರು': 5,
  // Tamil (script and romanised, including spoken forms like மூணு, அஞ்சு, ரெண்டு)
  'பூஜ்யம்': 0, 'ஒன்று': 1, 'ஒண்ணு': 1, 'ஒரு': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'மூணு': 3,
  'நான்கு': 4, 'நாலு': 4, 'ஐந்து': 5, 'அஞ்சு': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9, 'பத்து': 10,
  'பதினொன்று': 11, 'பன்னிரண்டு': 12, 'பதிமூன்று': 13, 'பதினான்கு': 14, 'பதினைந்து': 15, 'பதினாறு': 16,
  'பதினேழு': 17, 'பதினெட்டு': 18, 'பத்தொன்பது': 19, 'இருபது': 20, 'முப்பது': 30, 'நாற்பது': 40, 'ஐம்பது': 50,
  'நூறு': 100, 'ஆயிரம்': 1000, 'லட்சம்': 100000, 'இரண்டாயிரம்': 2000, 'மூவாயிரம்': 3000, 'நாலாயிரம்': 4000,
  'ஐயாயிரம்': 5000, 'ஆறாயிரம்': 6000, 'ஏழாயிரம்': 7000, 'எட்டாயிரம்': 8000, 'பத்தாயிரம்': 10000,
  'பன்னிரண்டாயிரம்': 12000, 'பதினைந்தாயிரம்': 15000, 'இருபதாயிரம்': 20000,
  onnu: 1, ondru: 1, rendu: 2, irandu: 2, moonu: 3, moondru: 3, naalu: 4, naangu: 4, anju: 5, ainthu: 5,
  ezhu: 7, ettu: 8, ombathu: 9, pathu: 10, aayiram: 1000, pathayiram: 10000,
  // Telugu
  'సున్నా': 0, 'ఒకటి': 1, 'ఒక': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7,
  'ఎనిమిది': 8, 'తొమ్మిది': 9, 'పది': 10, 'పదకొండు': 11, 'పన్నెండు': 12, 'పదమూడు': 13, 'పద్నాలుగు': 14,
  'పదిహేను': 15, 'పదహారు': 16, 'పదిహేడు': 17, 'పద్దెనిమిది': 18, 'పందొమ్మిది': 19, 'ఇరవై': 20,
  'ముప్పై': 30, 'నలభై': 40, 'యాభై': 50, 'వంద': 100, 'నూరు': 100, 'వెయ్యి': 1000, 'వేలు': 1000, 'వేల': 1000,
  'లక్ష': 100000, 'పదివేలు': 10000, 'ఇద్దరు': 2, 'ముగ్గురు': 3, 'నలుగురు': 4, 'ఐదుగురు': 5, 'ఆరుగురు': 6,
  okati: 1, moodu: 3, naalugu: 4, enimidi: 8, tommidi: 9, padi: 10, vanda: 100, veyyi: 1000, velu: 1000,
  // Bengali
  'শূন্য': 0, 'এক': 1, 'একটা': 1, 'দুই': 2, 'দু': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'ছয়': 6, 'সাত': 7,
  'আট': 8, 'নয়': 9, 'নয়': 9, 'দশ': 10, 'এগারো': 11, 'বারো': 12, 'তেরো': 13, 'চোদ্দ': 14, 'পনেরো': 15,
  'ষোলো': 16, 'সতেরো': 17, 'আঠারো': 18, 'উনিশ': 19, 'কুড়ি': 20, 'বিশ': 20, 'ত্রিশ': 30, 'চল্লিশ': 40,
  'পঞ্চাশ': 50, 'একশো': 100, 'শো': 100, 'হাজার': 1000, 'লাখ': 100000, 'দেড়': 1.5, 'আড়াই': 2.5,
  dui: 2, chhoy: 6, aat: 8, noy: 9, dosh: 10, baro: 12,
  // Marathi (Devanagari words that differ from Hindi)
  'दोन': 2, 'पाच': 5, 'सहा': 6, 'नऊ': 9, 'दहा': 10, 'अकरा': 11, 'बारा': 12, 'तेरा': 13, 'चौदा': 14,
  'पंधरा': 15, 'सोळा': 16, 'सतरा': 17, 'अठरा': 18, 'एकोणीस': 19, 'वीस': 20, 'चाळीस': 40, 'पन्नास': 50,
  'शंभर': 100, 'एका': 1, 'दीड': 1.5, 'अडीच': 2.5, don: 2, saha: 6, daha: 10, shambhar: 100,
};

// Digits spoken one at a time (phone and Aadhaar numbers). Narrower than NUMBER_WORDS so
// "do" means 2 here only because the question asked for digits.
const DIGIT_WORDS = {
  zero: 0, oh: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  shunya: 0, shoonya: 0, sifar: 0, ek: 1, do: 2, teen: 3, tin: 3, char: 4, chaar: 4, paanch: 5,
  panch: 5, chhe: 6, chhah: 6, che: 6, saat: 7, aath: 8, ath: 8, nau: 9,
  'शून्य': 0, 'ज़ीरो': 0, 'जीरो': 0, 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5,
  'छह': 6, 'छः': 6, 'सात': 7, 'आठ': 8, 'नौ': 9,
  sonne: 0, ondu: 1, eradu: 2, mooru: 3, naalku: 4, nalku: 4, aidu: 5, aaru: 6, elu: 7, entu: 8, ombattu: 9,
  'ಸೊನ್ನೆ': 0, 'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4, 'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7, 'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9,
  'பூஜ்யம்': 0, 'ஒன்று': 1, 'ஒண்ணு': 1, 'இரண்டு': 2, 'ரெண்டு': 2, 'மூன்று': 3, 'மூணு': 3, 'நான்கு': 4,
  'நாலு': 4, 'ஐந்து': 5, 'அஞ்சு': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9,
  'సున్నా': 0, 'ఒకటి': 1, 'రెండు': 2, 'మూడు': 3, 'నాలుగు': 4, 'ఐదు': 5, 'ఆరు': 6, 'ఏడు': 7, 'ఎనిమిది': 8, 'తొమ్మిది': 9,
  'শূন্য': 0, 'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9, 'নয়': 9,
  'दोन': 2, 'पाच': 5, 'सहा': 6, 'नऊ': 9,
  onnu: 1, rendu: 2, moonu: 3, naalu: 4, anju: 5, ezhu: 7, ettu: 8, ombathu: 9,
  okati: 1, moodu: 3, naalugu: 4, enimidi: 8, tommidi: 9, dui: 2, aat: 8, noy: 9, don: 2, saha: 6,
};
const REPEATERS = { double: 2, triple: 3, 'डबल': 2, 'ಡಬಲ್': 2 };

function tokenNumber(tok) {
  const m = tok.match(/^(\d+(?:\.\d+)?)(k)?/);
  if (m) return parseFloat(m[1]) * (m[2] ? 1000 : 1);
  return NUMBER_WORDS[tok] ?? null;
}

// "das hazaar" -> 10000, "baarah hazaar paanch sau" -> 12500, "hattu saavira" -> 10000,
// "dedh lakh" -> 150000, "12000 rupaye" -> 12000.
export function parseAmount(text) {
  let total = 0;
  let current = 0;
  let found = false;
  for (const tok of tokens(text)) {
    const v = tokenNumber(tok);
    if (v == null) continue;
    found = true;
    if (/^\d/.test(tok)) current += v;
    else if (v === 100) current = (current || 1) * 100;
    else if (v >= 1000) {
      total += (current || 1) * v;
      current = 0;
    } else current += v;
  }
  return found ? Math.round(total + current) : null;
}

export function firstNumber(text) {
  for (const tok of tokens(text)) {
    const v = tokenNumber(tok);
    if (v != null) return v;
  }
  return null;
}

// "nau aath chaar paanch zero ..." / "98450 12345" / "double five" -> "98450..."
export function parseDigits(text) {
  let out = '';
  let repeat = 1;
  for (const tok of tokens(text)) {
    if (/^\d+$/.test(tok)) {
      out += tok.repeat(repeat);
      repeat = 1;
    } else if (REPEATERS[tok]) {
      repeat = REPEATERS[tok];
    } else if (DIGIT_WORDS[tok] != null) {
      out += String(DIGIT_WORDS[tok]).repeat(repeat);
      repeat = 1;
    }
  }
  return out;
}

// ------------------------------------------------------------------ yes / no / meta
const NO_WORDS = ['nahi', 'nahin', 'nai', 'na', 'no', 'nope', 'galat', 'wrong', 'illa', 'alla', 'beda',
  'नहीं', 'नही', 'ना', 'गलत', 'ग़लत', 'ಇಲ್ಲ', 'ಅಲ್ಲ', 'ಬೇಡ', 'ತಪ್ಪು', 'tappu',
  'இல்லை', 'இல்ல', 'வேண்டாம்', 'தப்பு', 'illai', 'vendam', 'thappu', 'కాదు', 'లేదు', 'వద్దు', 'తప్పు', 'kaadu',
  'ledu', 'vaddu', 'না', 'নয়', 'ভুল', 'bhul', 'नाही', 'नको', 'चूक', 'nako', 'naikhe', 'nikhe'];
const YES_WORDS = ['haan', 'han', 'haa', 'ha', 'ji', 'haanji', 'sahi', 'theek', 'thik', 'ok', 'okay', 'yes',
  'yeah', 'yep', 'correct', 'right', 'howdu', 'haudu', 'hu', 'sari', 'hoon', 'हाँ', 'हां', 'हा', 'जी', 'सही',
  'ठीक', 'ओके', 'ಹೌದು', 'ಸರಿ', 'ಹೂಂ', 'ಓಕೆ', 'ஆமா', 'ஆமாம்', 'ஆம்', 'சரி', 'aamaa', 'aama', 'aamam',
  'అవును', 'ఔను', 'సరే', 'avunu', 'sare', 'হ্যাঁ', 'হ্যা', 'হাঁ', 'ঠিক', 'hyan', 'thik', 'हो', 'होय', 'बरोबर',
  'hoy', 'barobar'];

const NO_SET = new Set(NO_WORDS.map(normalize));
const YES_SET = new Set(YES_WORDS.map(normalize));
const QUALITY_WORDS = new Set(['sahi', 'theek', 'thik', 'correct', 'right', 'sari', 'sare', 'barobar', 'सही', 'ठीक',
  'ಸರಿ', 'சரி', 'సరే', 'ঠিক', 'बरोबर'].map(normalize));

// "haan" -> true, "nahi" -> false, "haan na" -> true (tag question), "sahi nahi hai" -> false.
export function parseYesNo(text) {
  if (detectMeta(text) === 'dontknow') return null;
  const toks = tokens(text);
  const firstYes = toks.findIndex((t) => YES_SET.has(t));
  const firstNo = toks.findIndex((t) => NO_SET.has(t));
  if (firstNo === -1) return firstYes === -1 ? null : true;
  if (firstYes === -1) return false;
  if (QUALITY_WORDS.has(toks[firstYes]) && firstNo > firstYes) return false; // "sahi nahi"
  return firstYes < firstNo;
}

const META = {
  dontknow: ['pata nahi', 'pata nahin', 'nahi pata', 'nahin pata', 'maloom nahi', 'malum nahi', 'nahi maloom',
    "don't know", 'dont know', 'do not know', 'not sure', 'gottilla', 'gotilla', 'gothilla', 'gotthilla',
    'पता नहीं', 'नहीं पता', 'मालूम नहीं', 'ಗೊತ್ತಿಲ್ಲ', 'ನನಗೆ ಗೊತ್ತಿಲ್ಲ', 'தெரியாது', 'தெரியலை', 'theriyathu',
    'theriyadhu', 'తెలియదు', 'తెలీదు', 'teliyadu', 'জানি না', 'জানিনা', 'jani na', 'माहित नाही', 'माहीत नाही',
    'mahit nahi', 'pata naikhe'],
  skip: ['skip', 'chhodo', 'chodo', 'aage', 'next', 'bitbidi', 'mundhe', 'munde', 'mundake', 'pass',
    'छोड़ो', 'छोड़िए', 'आगे', 'ಮುಂದೆ', 'ಬಿಟ್ಟುಬಿಡಿ', 'ಬಿಡಿ', 'அடுத்து', 'aduthu', 'விடுங்க', 'తర్వాత', 'tarvata',
    'వదిలేయండి', 'পরে', 'pore', 'বাদ দিন', 'पुढे', 'pudhe', 'सोडा'],
  repeat: ['phir se', 'fir se', 'dobara', 'repeat', 'again', 'matte', 'innomme', 'फिर से', 'दोबारा',
    'ಮತ್ತೆ', 'ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ', 'மறுபடி', 'marupadi', 'திரும்ப', 'మళ్ళీ', 'malli', 'আবার', 'abar', 'पुन्हा', 'punha'],
};

export function detectMeta(text) {
  for (const [kind, list] of Object.entries(META)) if (hasAny(text, list)) return kind;
  return null;
}

// ---------------------------------------------------------------- duration
const UNIT_PREFIXES = [
  [1, ['din', 'day', 'dina', 'दिन', 'ದಿನ', 'நாள', 'நாட்க', 'naala', 'రోజు', 'రోజుల', 'roju', 'দিন', 'दिवस', 'divas']],
  [7, ['haft', 'week', 'vaara', 'vara', 'हफ़्त', 'हफ्त', 'सप्ताह', 'ವಾರ', 'வார', 'vaaram', 'వారం', 'వారా',
    'সপ্তাহ', 'হপ্তা', 'आठवड', 'aathavd']],
  [30, ['mahin', 'month', 'tingal', 'महीन', 'माह', 'ತಿಂಗಳ', 'மாத', 'மாச', 'maasam', 'నెల', 'nela', 'মাস', 'महिन']],
  [365, ['saal', 'sal', 'year', 'varsh', 'baras', 'साल', 'वर्ष', 'बरस', 'ವರ್ಷ', 'வருட', 'வருஷ', 'varusham',
    'సంవత్సర', 'ఏడాది', 'বছর', 'bochor']],
];
const YESTERDAY = ['kal', 'yesterday', 'ninne', 'कल', 'ನಿನ್ನೆ', 'நேற்று', 'నిన్న', 'গতকাল', 'কাল', 'काल'];
const TODAY = ['aaj', 'today', 'ivattu', 'indu', 'आज', 'ಇವತ್ತು', 'ಇಂದು', 'இன்று', 'இன்னைக்கு', 'ఈరోజు', 'আজ', 'आज'];

function unitOf(tok) {
  if (tokenNumber(tok) != null) return null; // "naalu" (4) is a number, not "naal" (day)
  for (const [days, prefixes] of UNIT_PREFIXES) {
    if (prefixes.some((p) => tok.startsWith(normalize(p)))) return days;
  }
  return null;
}

// "teen din se" -> 3, "ek hafte se" -> 7, "do mahine" -> 60, "ಮೂರು ದಿನದಿಂದ" -> 3, "kal se" -> 1
export function parseDuration(text) {
  const toks = tokens(text);
  for (let i = 0; i < toks.length; i++) {
    const unit = unitOf(toks[i]);
    if (unit == null) continue;
    let n = null;
    for (let j = i - 1; j >= 0 && j >= i - 2; j--) {
      const v = tokenNumber(toks[j]);
      if (v != null) { n = v; break; }
    }
    return Math.round((n ?? 1) * unit);
  }
  if (hasAny(text, YESTERDAY)) return 1;
  if (hasAny(text, TODAY)) return 0;
  return null;
}

// ---------------------------------------------------------------- family
const PEOPLE_WORDS = ['log', 'logon', 'people', 'persons', 'members', 'member', 'sadasya', 'jan', 'jana',
  'janaru', 'लोग', 'सदस्य', 'जन', 'ಜನ', 'ಜನರು', 'ಸದಸ್ಯರು', 'பேர்', 'per', 'peru', 'நபர்கள்', 'మంది', 'mandi',
  'সদস্য', 'জন', 'jon', 'লোক', 'जण', 'माणसं', 'lok'];
const RELATION_WORDS = {
  self: ['main', 'mai', 'me', 'myself', 'i', 'naanu', 'nanu', 'मैं', 'ನಾನು', 'நான்', 'naan', 'నేను', 'nenu', 'আমি',
    'ami', 'मी', 'hum'],
  spouse: ['biwi', 'bivi', 'patni', 'wife', 'hendati', 'hendthi', 'hendti', 'pati', 'husband', 'ganda',
    'पत्नी', 'बीवी', 'पति', 'ಹೆಂಡತಿ', 'ಗಂಡ', 'ಪತ್ನಿ', 'மனைவி', 'manaivi', 'பொண்டாட்டி', 'கணவர்', 'kanavar',
    'భార్య', 'bharya', 'భర్త', 'স্ত্রী', 'বউ', 'bou', 'স্বামী', 'बायको', 'bayko', 'नवरा', 'navra', 'mehraru'],
  child: ['bachche', 'bachcha', 'bacche', 'bachhe', 'bacha', 'beta', 'beti', 'bete', 'betiyan', 'son', 'sons',
    'daughter', 'daughters', 'child', 'children', 'kids', 'kid', 'makkalu', 'maga', 'magalu', 'बच्चे', 'बच्चा',
    'बच्चों', 'बेटा', 'बेटी', 'बेटे', 'ಮಕ್ಕಳು', 'ಮಗ', 'ಮಗಳು', 'பிள்ளைகள்', 'குழந்தைகள்', 'pillaigal', 'மகன்', 'மகள்',
    'பையன்', 'పిల్లలు', 'pillalu', 'కొడుకు', 'కూతురు', 'ছেলেমেয়ে', 'বাচ্চা', 'ছেলে', 'মেয়ে', 'মেয়ে', 'মুলে', 'मुले',
    'मुलं', 'मुलगा', 'मुलगी', 'laika', 'laikan'],
  mother: ['maa', 'ma', 'mummy', 'mother', 'mata', 'amma', 'माँ', 'मां', 'माता', 'मम्मी', 'ಅಮ್ಮ', 'ತಾಯಿ', 'அம்மா',
    'అమ్మ', 'মা', 'আম্মা', 'आई', 'aai', 'maai'],
  father: ['papa', 'pita', 'father', 'baap', 'appa', 'पिता', 'पापा', 'ಅಪ್ಪ', 'ತಂದೆ', 'அப்பா', 'నాన్న', 'বাবা', 'baba',
    'वडील', 'vadil', 'बाबा', 'babuji'],
  sibling: ['bhai', 'behen', 'behan', 'brother', 'sister', 'anna', 'tamma', 'akka', 'tangi', 'भाई', 'बहन',
    'ಅಣ್ಣ', 'ತಮ್ಮ', 'ಅಕ್ಕ', 'ತಂಗಿ', 'அண்ணன்', 'தம்பி', 'அக்கா', 'தங்கை', 'అన్న', 'తమ్ముడు', 'అక్క', 'చెల్లి',
    'ভাই', 'বোন', 'भाऊ', 'बहीण'],
  grandparent: ['dada', 'dadi', 'nana', 'nani', 'ajji', 'ajja', 'tata', 'grandmother', 'grandfather',
    'दादा', 'दादी', 'नाना', 'नानी', 'ಅಜ್ಜಿ', 'ಅಜ್ಜ', 'ತಾತ', 'பாட்டி', 'தாத்தா', 'అమ్మమ్మ', 'నానమ్మ', 'తాత',
    'দাদু', 'ঠাকুমা', 'দিদিমা', 'আজি', 'आजी', 'आजोबा'],
};
const PLURAL_RELATIONS = new Set(['child', 'sibling', 'grandparent']);
const RELATION_INDEX = new Map();
for (const [rel, words] of Object.entries(RELATION_WORDS)) for (const w of words) RELATION_INDEX.set(normalize(w), rel);
const PEOPLE_SET = new Set(PEOPLE_WORDS.map(normalize));

// "paanch log: main, biwi, do bachche aur maa" -> { count: 5, members: [self, spouse, child, child, mother] }
export function parseFamily(text) {
  let declared = null;
  let pending = null;
  const members = [];
  for (const tok of tokens(text)) {
    const n = tokenNumber(tok);
    if (n != null && n < 50) { pending = n; continue; }
    if (PEOPLE_SET.has(tok)) {
      if (pending != null) declared = pending;
      pending = null;
      continue;
    }
    const rel = RELATION_INDEX.get(tok);
    if (rel) {
      // "do bachche" = 2 children, but "ಐದುಗುರು: ನಾನು" / "five: me" = five people in total, then me.
      const plural = PLURAL_RELATIONS.has(rel);
      if (!plural && pending > 1 && declared == null) declared = pending;
      const k = plural ? pending ?? 1 : 1;
      for (let i = 0; i < k; i++) members.push(rel);
      pending = null;
    }
  }
  const count = declared ?? (members.length || pending);
  return count ? { count: Math.round(count), members } : null;
}

// ---------------------------------------------------------------- choice, names, text
export function parseChoice(text, options) {
  const norm = normalize(text);
  for (const opt of options) {
    if ([opt.id, ...(opt.keywords || [])].some((k) => matchesPhrase(norm, k))) return opt.id;
  }
  return null;
}

const NAME_FILLER = new Set(['mera', 'meri', 'mere', 'my', 'naam', 'name', 'is', 'hai', 'he', 'hain', 'nanna',
  'hesaru', 'ide', 'ji', 'unka', 'unki', 'uska', 'inka', 'father', 'husband', 'pita', 'pati', 'ka', 'ki',
  'मेरा', 'मेरी', 'नाम', 'है', 'जी', 'उनका', 'पिता', 'पति', 'का', 'की', 'ನನ್ನ', 'ಹೆಸರು', 'ಇದೆ', 'ತಂದೆ', 'ಗಂಡನ',
  'என்', 'என்னுடைய', 'பெயர்', 'பேரு', 'en', 'peyar', 'నా', 'పేరు', 'naa', 'peru', 'আমার', 'নাম', 'amar', 'माझे',
  'माझं', 'माझा', 'माझी', 'नाव', 'आहे', 'naav', 'aahe', 'hamar', 'hamaar', 'ba']);

export function parseName(text) {
  const words = String(text).normalize('NFC').replace(/[.,!?;:।"'()]/g, ' ').split(/\s+/).filter(Boolean);
  const kept = words.filter((w) => !NAME_FILLER.has(normalize(w)));
  if (!kept.length || kept.length > 6) return null;
  return kept.map((w) => (/^[a-z]/i.test(w) ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w)).join(' ');
}

const cleanText = (text) => String(text).normalize('NFC').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- intent, status, language
export function detectIntent(text, forms) {
  const norm = normalize(text);
  // Application forms (ration card, pension, ...) are named outright; complaints are
  // recognised from the problem itself ("gaddha", "paani nahi aa raha").
  for (const form of Object.values(forms)) {
    if (form.id !== 'complaint' && form.keywords.some((k) => matchesPhrase(norm, k))) return { formId: form.id, issue: null };
  }
  const issueField = forms.complaint.fields.find((f) => f.id === 'issue_type');
  const issue = parseChoice(text, issueField.options.filter((o) => o.id !== 'other'));
  if (issue || forms.complaint.keywords.some((k) => matchesPhrase(norm, k))) return { formId: 'complaint', issue };
  return { formId: null, issue: null };
}

const STATUS_WORDS = ['status', 'sthiti', 'stithi', 'kahan tak', 'kya hua', 'ellige', 'yelli tanka',
  'स्थिति', 'कहाँ तक', 'कहां तक', 'क्या हुआ', 'ಸ್ಥಿತಿ', 'ಎಲ್ಲಿಗೆ', 'நிலை', 'nilai', 'எங்க வரைக்கும்', 'స్థితి',
  'ఎక్కడ వరకు', 'অবস্থা', 'স্ট্যাটাস', 'কতদূর', 'स्थिती', 'कुठपर्यंत'];

export function detectStatusQuery(text) {
  return hasAny(text, STATUS_WORDS) || extractRef(text) != null;
}

// "FS-2026-00123", "fs 2026 00123", or nine spoken digits "2026 00123"
export function extractRef(text) {
  const m = String(text).toUpperCase().match(/FS[\s-]*(\d{4})[\s-]*(\d{5})/);
  if (m) return `FS-${m[1]}-${m[2]}`;
  const d = parseDigits(text);
  if (d.length === 9) return `FS-${d.slice(0, 4)}-${d.slice(4)}`;
  return null;
}

const LANG_CUES = {
  kn: ['beku', 'ide', 'illa', 'nanna', 'namma', 'nimma', 'hesaru', 'howdu', 'haudu', 'maadi', 'alli', 'enu',
    'yenu', 'gottilla', 'saavira', 'ondu', 'eradu', 'mooru', 'banni', 'kodi', 'agide', 'aagide', 'dinadinda'],
  hi: ['hai', 'hain', 'mera', 'meri', 'mujhe', 'nahi', 'haan', 'kya', 'aur', 'ka', 'ki', 'ke', 'hum', 'hamare',
    'hamari', 'kitne', 'paani', 'naam', 'hazaar', 'se', 'raha', 'rahi', 'chahiye', 'banwana'],
  en: ['the', 'is', 'my', 'want', 'need', 'have', 'yes', 'please', 'name', 'there', 'water', 'since', 'and', 'of'],
  ta: ['enna', 'irukku', 'venum', 'vendum', 'romba', 'thanni', 'theru', 'naan', 'peyar', 'aamaa', 'kuzhi', 'saalai',
    'pugar', 'illai', 'rendu', 'moonu', 'anju'],
  te: ['undi', 'ledu', 'kaavali', 'kavali', 'peru', 'avunu', 'neellu', 'roddu', 'gunta', 'nenu', 'emiti',
    'cheppandi', 'okati', 'moodu'],
  bn: ['ami', 'amar', 'achhe', 'ache', 'nei', 'chai', 'jol', 'bolun', 'hobe', 'korte', 'gorto', 'dosh', 'hajar'],
  mr: ['aahe', 'ahe', 'majha', 'maza', 'mazha', 'pahije', 'kay', 'aamhi', 'khadda', 'takrar', 'naav', 'don', 'paach'],
};
// Marathi and Hindi share Devanagari: tell them apart by common words.
const MARATHI_DEVANAGARI = ['आहे', 'आहेत', 'माझे', 'माझं', 'माझा', 'माझी', 'नाही', 'हवं', 'हवे', 'पाहिजे', 'आम्ही',
  'मला', 'तक्रार', 'खड्डा', 'पाणी', 'नाव', 'आणि', 'झाले', 'करायची', 'काढायचे', 'दिवसांपासून'].map(normalize);
const HINDI_DEVANAGARI = ['है', 'हैं', 'मेरा', 'मेरी', 'नहीं', 'मुझे', 'चाहिए', 'हमारे', 'का', 'की', 'के', 'पानी',
  'और', 'नाम', 'रहा', 'रही', 'गया'].map(normalize);

// Script wins; otherwise count romanised cue words (the recogniser often writes Kannada or
// Hindi speech in Latin letters). Returns null when unsure so the caller keeps the current language.
export function detectLanguage(text) {
  if (KANNADA.test(text)) return 'kn';
  if (TAMIL.test(text)) return 'ta';
  if (TELUGU.test(text)) return 'te';
  if (BENGALI.test(text)) return 'bn';
  const toks = tokens(text);
  if (DEVANAGARI.test(text)) {
    const mr = toks.filter((t) => MARATHI_DEVANAGARI.includes(t)).length;
    const hi = toks.filter((t) => HINDI_DEVANAGARI.includes(t)).length;
    if (mr === hi) return null; // a bare name or place ("कोथरूड") says nothing about the language
    return mr > hi ? 'mr' : 'hi';
  }
  const score = Object.fromEntries(Object.keys(LANG_CUES).map((l) => [l, 0]));
  for (const tok of toks) for (const lang of Object.keys(score)) if (LANG_CUES[lang].includes(tok)) score[lang]++;
  const [best, second] = Object.entries(score).sort((a, b) => b[1] - a[1]);
  return best[1] >= 2 && best[1] > second[1] ? best[0] : null;
}

// "Hindi", "हिंदी", "హిందీ" ... in any script: the citizen asking to switch language.
// Written the way each recogniser would spell the name, so it works even when Chrome is
// listening in the wrong language.
const LANGUAGE_NAMES = {
  hi: ['hindi', 'हिंदी', 'हिन्दी', 'ಹಿಂದಿ', 'இந்தி', 'ஹிந்தி', 'హిందీ', 'হিন্দি'],
  kn: ['kannada', 'कन्नड़', 'कन्नड', 'ಕನ್ನಡ', 'கன்னடம்', 'కన్నడ', 'কন্নড়'],
  ta: ['tamil', 'तमिल', 'ತಮಿಳು', 'தமிழ்', 'தமிழ்ல', 'తమిళం', 'তামিল'],
  te: ['telugu', 'तेलुगु', 'तेलगु', 'ತೆಲುಗು', 'தெலுங்கு', 'తెలుగు', 'తెలుగులో', 'তেলুগু'],
  bn: ['bengali', 'bangla', 'बंगाली', 'बांग्ला', 'ಬಂಗಾಳಿ', 'வங்காளம்', 'బెంగాలీ', 'বাংলা', 'বাংলায়'],
  mr: ['marathi', 'मराठी', 'मराठीत', 'ಮರಾಠಿ', 'மராத்தி', 'మరాఠీ', 'মারাঠি'],
  en: ['english', 'अंग्रेज़ी', 'अंग्रेजी', 'इंग्लिश', 'ಇಂಗ್ಲಿಷ್', 'ஆங்கிலம்', 'ఇంగ్లీష్', 'ইংরেজি', 'इंग्रजी'],
};
const LANGUAGE_NAME_INDEX = new Map();
for (const [lang, names] of Object.entries(LANGUAGE_NAMES)) for (const n of names) LANGUAGE_NAME_INDEX.set(normalize(n), lang);

// Short answers only ("Hindi", "हिंदी में बोलो", "speak in English"), so a name inside a longer
// answer ("my English name is ...") doesn't switch the language.
export function detectLanguageRequest(text) {
  const toks = tokens(text);
  if (!toks.length || toks.length > 5) return null;
  for (const tok of toks) if (LANGUAGE_NAME_INDEX.has(tok)) return LANGUAGE_NAME_INDEX.get(tok);
  return null;
}

// ---------------------------------------------------------------- per-field dispatch
// Returns { ok: true, value } or { ok: false, reason }.
export function parseField(field, text) {
  const raw = cleanText(text);
  if (!raw) return { ok: false, reason: 'empty' };
  switch (field.type) {
    case 'choice': {
      const v = parseChoice(raw, field.options);
      return v ? { ok: true, value: v } : { ok: false, reason: 'no_match' };
    }
    case 'name': {
      const v = parseName(raw);
      return v ? { ok: true, value: v } : { ok: false, reason: 'no_match' };
    }
    case 'amount': {
      const v = parseAmount(raw);
      return v != null && v > 0 ? { ok: true, value: v } : { ok: false, reason: 'no_number' };
    }
    case 'number': {
      const v = parseAmount(raw);
      if (v == null) return { ok: false, reason: 'no_number' };
      if ((field.min != null && v < field.min) || (field.max != null && v > field.max)) return { ok: false, reason: 'out_of_range', got: v };
      return { ok: true, value: v };
    }
    case 'photo':
      return { ok: false, reason: 'needs_photo' }; // photos come from the camera button, not speech
    case 'duration': {
      const v = parseDuration(raw);
      if (v != null) return { ok: true, value: v };
      const n = firstNumber(raw);
      return n != null ? { ok: true, value: Math.round(n) } : { ok: false, reason: 'no_number' };
    }
    case 'family': {
      const v = parseFamily(raw);
      return v ? { ok: true, value: v } : { ok: false, reason: 'no_number' };
    }
    case 'digits': {
      const v = parseDigits(raw);
      if (!v) return { ok: false, reason: 'no_number' };
      if (field.length && v.length !== field.length) return { ok: false, reason: 'digits_len', got: v.length };
      return { ok: true, value: v };
    }
    case 'text':
    case 'location':
    default:
      return raw.length >= 2 ? { ok: true, value: raw } : { ok: false, reason: 'too_short' };
  }
}

// During read-back: "nahi, income baarah hazaar hai" -> { fieldId: 'monthly_income', rest: 'baarah hazaar' }
const CORRECTION_FILLER = new Set(['nahi', 'nahin', 'no', 'galat', 'wrong', 'hai', 'he', 'ka', 'ki', 'ke', 'ko',
  'is', 'should', 'be', 'change', 'badlo', 'badal', 'do', 'ide', 'illa', 'alla', 'beku', 'actually', 'asal',
  'mein', 'नहीं', 'है', 'का', 'की', 'को', 'बदलो', 'ಇಲ್ಲ', 'ಅಲ್ಲ', 'ಇದೆ', 'ಬೇಕು', 'இல்லை', 'இல்ல', 'தப்பு', 'கிடையாது',
  'కాదు', 'లేదు', 'తప్పు', 'না', 'ভুল', 'নয়', 'नाही', 'आहे', 'चूक']);

export function detectCorrection(text, form) {
  const norm = normalize(text);
  // Longer, more specific fields first (guardian before applicant, aadhaar before phone).
  const order = [...form.fields].sort((a, b) => fieldPriority(b) - fieldPriority(a));
  for (const f of order) {
    const hit = (f.aliases || []).find((a) => matchesPhrase(norm, a));
    if (!hit) continue;
    const hitToks = new Set(tokens(hit));
    const rawWords = String(text).normalize('NFC').replace(/[.,!?;:।"'()]/g, ' ').split(/\s+/).filter(Boolean);
    const rest = rawWords.filter((w) => {
      const n = normalize(w);
      return !hitToks.has(n) && !CORRECTION_FILLER.has(n);
    }).join(' ');
    return { fieldId: f.id, rest };
  }
  return null;
}
const fieldPriority = (f) => ({ guardian_name: 3, aadhaar: 2 }[f.id] ?? 0);

export const _internals = { NUMBER_WORDS, DIGIT_WORDS };
