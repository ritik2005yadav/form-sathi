// Form templates and every sentence Form Saathi speaks. Hindi, Kannada and English live here;
// Tamil, Telugu, Bengali and Marathi are merged in from ./i18n/ at the bottom of this file.
// Shared by the browser (conversation) and the server (validation, receipts, SMS text).
import ta from './i18n/ta.js';
import te from './i18n/te.js';
import bn from './i18n/bn.js';
import mr from './i18n/mr.js';
import match from './i18n/match.js';

export const LANGS = ['hi', 'kn', 'en'];
export const LOCALES = { hi: 'hi-IN', kn: 'kn-IN', en: 'en-IN' };
export const LANG_NAMES = { hi: 'हिंदी', kn: 'ಕನ್ನಡ', en: 'English' };

// Translate: pick the string for `lang` (fall back to English) and fill {placeholders}.
export function t(entry, lang, vars = {}) {
  if (entry == null) return '';
  const raw = typeof entry === 'string' ? entry : (entry[lang] ?? entry.en ?? '');
  if (Array.isArray(raw)) return raw;
  return String(raw).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? `{${k}}`));
}

export const UI = {
  greeting: {
    hi: 'नमस्ते, मैं फ़ॉर्म साथी हूँ। बताइए, आपको क्या काम है? जैसे राशन कार्ड बनवाना है, या कोई शिकायत करनी है।',
    kn: 'ನಮಸ್ಕಾರ, ನಾನು ಫಾರ್ಮ್ ಸಾಥಿ. ನಿಮಗೆ ಏನು ಸಹಾಯ ಬೇಕು? ಉದಾಹರಣೆಗೆ ರೇಷನ್ ಕಾರ್ಡ್ ಬೇಕು, ಅಥವಾ ದೂರು ಕೊಡಬೇಕು.',
    en: 'Namaste, I am Form Saathi. Tell me what you need, for example a ration card, or to file a complaint.',
  },
  intentRetry: {
    hi: 'माफ़ कीजिए, समझ नहीं पाया। राशन कार्ड चाहिए, या शिकायत करनी है?',
    kn: 'ಕ್ಷಮಿಸಿ, ಅರ್ಥವಾಗಲಿಲ್ಲ. ರೇಷನ್ ಕಾರ್ಡ್ ಬೇಕಾ, ಅಥವಾ ದೂರು ಕೊಡಬೇಕಾ?',
    en: "Sorry, I didn't get that. Do you need a ration card, or want to file a complaint?",
  },
  notUnderstood: {
    hi: 'मैं समझ नहीं पाया, एक बार फिर बोलिए?',
    kn: 'ಅರ್ಥವಾಗಲಿಲ್ಲ, ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ?',
    en: "I didn't catch that, could you say it once more?",
  },
  noSpeech: {
    hi: 'आवाज़ नहीं आई। थोड़ा पास आकर बोलिए।',
    kn: 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಹತ್ತಿರ ಬಂದು ಮಾತನಾಡಿ.',
    en: "I couldn't hear you. Please come a little closer and speak.",
  },
  noisy: {
    hi: 'यहाँ बहुत शोर है। फ़ोन मुँह के पास रखकर बोलिए।',
    kn: 'ಇಲ್ಲಿ ತುಂಬಾ ಗದ್ದಲ ಇದೆ. ಫೋನ್ ಬಾಯಿಯ ಹತ್ತಿರ ಇಟ್ಟು ಮಾತನಾಡಿ.',
    en: "It's very noisy here. Hold the phone close to your mouth and speak.",
  },
  useButtons: {
    hi: 'आप नीचे दिए बटन भी दबा सकते हैं।',
    kn: 'ಕೆಳಗಿನ ಬಟನ್ ಕೂಡ ಒತ್ತಬಹುದು.',
    en: 'You can also tap the buttons below.',
  },
  operatorFlag: {
    hi: 'कोई बात नहीं, यह जानकारी ऑपरेटर बाद में भर देंगे। आगे बढ़ते हैं।',
    kn: 'ಪರವಾಗಿಲ್ಲ, ಈ ಮಾಹಿತಿಯನ್ನು ಆಪರೇಟರ್ ನಂತರ ತುಂಬುತ್ತಾರೆ. ಮುಂದೆ ಹೋಗೋಣ.',
    en: "No problem, an operator will fill this in later. Let's move on.",
  },
  confirmValue: {
    hi: 'आपने {v} बोला, सही है?',
    kn: 'ನೀವು {v} ಅಂತ ಹೇಳಿದ್ರಿ, ಸರಿನಾ?',
    en: 'You said {v}, is that right?',
  },
  sayAgain: {
    hi: 'ठीक है, फिर से बताइए।',
    kn: 'ಸರಿ, ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ.',
    en: 'Okay, please say it again.',
  },
  ack: { hi: '{v}, ठीक है।', kn: '{v}, ಸರಿ.', en: '{v}, got it.' },
  ackShort: { hi: 'ठीक है।', kn: 'ಸರಿ.', en: 'Got it.' },
  skipped: { hi: 'ठीक है, इसे छोड़ते हैं।', kn: 'ಸರಿ, ಇದನ್ನು ಬಿಡೋಣ.', en: 'Okay, skipping this.' },
  invalidDigits: {
    hi: 'यह {n} अंक हुए, {len} अंक चाहिए। फिर से बोलिए।',
    kn: 'ಇದು {n} ಅಂಕಿ, {len} ಅಂಕಿ ಬೇಕು. ಇನ್ನೊಮ್ಮೆ ಹೇಳಿ.',
    en: 'That was {n} digits, I need {len}. Please say it again.',
  },
  filledFromSpeech: {
    hi: 'आपकी बात से {fields} भर दिया है।',
    kn: 'ನೀವು ಹೇಳಿದ್ದರಿಂದ {fields} ತುಂಬಿದೆ.',
    en: 'I filled {fields} from what you said.',
  },
  confirmLocation: {
    hi: 'आप {place} के पास हैं, सही है?',
    kn: 'ನೀವು {place} ಹತ್ತಿರ ಇದ್ದೀರಾ, ಸರಿನಾ?',
    en: 'You are near {place}, is that right?',
  },
  reviewIntro: {
    hi: 'अब मैं आपका फ़ॉर्म पढ़कर सुनाता हूँ।',
    kn: 'ಈಗ ನಿಮ್ಮ ಅರ್ಜಿಯನ್ನು ಓದಿ ಹೇಳುತ್ತೇನೆ.',
    en: "Now I'll read your form back to you.",
  },
  reviewAsk: {
    hi: 'सब सही है? कुछ बदलना है तो बताइए, जैसे — {example}।',
    kn: 'ಎಲ್ಲಾ ಸರಿನಾ? ಏನಾದರೂ ಬದಲಾಯಿಸಬೇಕಾದರೆ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ — {example}.',
    en: 'Is everything correct? If something needs changing, just say it, like: {example}.',
  },
  reviewAskAgain: { hi: 'अब सब सही है?', kn: 'ಈಗ ಎಲ್ಲಾ ಸರಿನಾ?', en: 'Is everything correct now?' },
  correctionWhat: {
    hi: 'क्या बदलना है? जैसे बोलिए — नाम, आय, या फ़ोन नंबर।',
    kn: 'ಏನು ಬದಲಾಯಿಸಬೇಕು? ಹೆಸರು, ಆದಾಯ, ಅಥವಾ ಫೋನ್ ನಂಬರ್ ಅಂತ ಹೇಳಿ.',
    en: 'What should I change? Say name, income, or phone number.',
  },
  updated: {
    hi: 'ठीक है, {label} बदल दिया: {v}।',
    kn: 'ಸರಿ, {label} ಬದಲಾಯಿಸಿದೆ: {v}.',
    en: 'Okay, updated {label}: {v}.',
  },
  submitting: { hi: 'फ़ॉर्म जमा कर रहा हूँ…', kn: 'ಅರ್ಜಿ ಸಲ್ಲಿಸುತ್ತಿದ್ದೇನೆ…', en: 'Submitting your form…' },
  submitted: {
    hi: 'आपका फ़ॉर्म जमा हो गया। नंबर है {ref}। SMS भेज दिया है। साथ ले जाने वाले कागज़: {docs}।',
    kn: 'ನಿಮ್ಮ ಅರ್ಜಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ. ಸಂಖ್ಯೆ {ref}. SMS ಕಳುಹಿಸಲಾಗಿದೆ. ತೆಗೆದುಕೊಂಡು ಹೋಗಬೇಕಾದ ದಾಖಲೆಗಳು: {docs}.',
    en: 'Your form is submitted. Your number is {ref}. An SMS has been sent. Documents to bring: {docs}.',
  },
  submitFailed: {
    hi: 'माफ़ कीजिए, अभी जमा नहीं हो पाया। थोड़ी देर बाद फिर कोशिश कीजिए।',
    kn: 'ಕ್ಷಮಿಸಿ, ಈಗ ಸಲ್ಲಿಸಲು ಆಗಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    en: "Sorry, I couldn't submit right now. Please try again in a little while.",
  },
  statusAskRef: {
    hi: 'अपना फ़ॉर्म नंबर बताइए। FS के बाद वाले अंक बोलिए।',
    kn: 'ನಿಮ್ಮ ಅರ್ಜಿ ಸಂಖ್ಯೆ ಹೇಳಿ. FS ನಂತರದ ಅಂಕಿಗಳನ್ನು ಹೇಳಿ.',
    en: 'Tell me your form number. Say the digits after FS.',
  },
  statusReply: {
    hi: 'फ़ॉर्म {ref} की स्थिति: {status}।',
    kn: 'ಅರ್ಜಿ {ref} ಸ್ಥಿತಿ: {status}.',
    en: 'Status of form {ref}: {status}.',
  },
  statusNotFound: { hi: 'यह नंबर नहीं मिला।', kn: 'ಈ ಸಂಖ್ಯೆ ಸಿಗಲಿಲ್ಲ.', en: "I couldn't find that number." },
  offerLang: {
    hi: 'हिंदी में बात करने के लिए "हिंदी" बोलिए।',
    kn: 'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಲು "ಕನ್ನಡ" ಅಂತ ಹೇಳಿ.',
    en: 'To continue in English, say "English".',
  },
  langSwitched: {
    hi: 'ठीक है, अब हिंदी में बात करते हैं।',
    kn: 'ಸರಿ, ಈಗ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡೋಣ.',
    en: "Okay, let's continue in English.",
  },
  smsText: {
    hi: 'फ़ॉर्म साथी: आपका {form} फ़ॉर्म जमा हुआ। नंबर {ref}। स्थिति जानने के लिए यही नंबर बताएं।',
    kn: 'ಫಾರ್ಮ್ ಸಾಥಿ: ನಿಮ್ಮ {form} ಅರ್ಜಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ. ಸಂಖ್ಯೆ {ref}. ಸ್ಥಿತಿ ತಿಳಿಯಲು ಈ ಸಂಖ್ಯೆ ಹೇಳಿ.',
    en: 'Form Saathi: your {form} form is submitted. Number {ref}. Quote this number to check status.',
  },
  duplicateNotice: {
    hi: 'इसी जगह पर यही समस्या {n} और लोगों ने भी बताई है। आपकी शिकायत उनके साथ जोड़ दी गई है, ताकि इसे जल्दी देखा जाए।',
    kn: 'ಇದೇ ಸ್ಥಳದಲ್ಲಿ ಇದೇ ಸಮಸ್ಯೆಯನ್ನು ಇನ್ನೂ {n} ಜನ ಹೇಳಿದ್ದಾರೆ. ನಿಮ್ಮ ದೂರನ್ನು ಅವರ ಜೊತೆ ಸೇರಿಸಲಾಗಿದೆ, ಇದರಿಂದ ಬೇಗ ಗಮನಿಸುತ್ತಾರೆ.',
    en: '{n} other people have reported the same problem at this place. Your complaint has been added to theirs, so it gets attention sooner.',
    ta: 'இதே இடத்தில் இதே பிரச்சனையை இன்னும் {n} பேர் சொல்லியிருக்காங்க. உங்க புகாரையும் அவங்களோட சேர்த்துட்டோம், அதனால சீக்கிரம் கவனிப்பாங்க.',
    te: 'ఇదే చోట ఇదే సమస్యను ఇంకా {n} మంది చెప్పారు. మీ ఫిర్యాదును వాళ్ళతో కలిపాం, కాబట్టి త్వరగా చూస్తారు.',
    bn: 'এই জায়গায় একই সমস্যার কথা আরও {n} জন জানিয়েছেন। আপনার অভিযোগ তাঁদের সঙ্গে যুক্ত করা হয়েছে, তাই তাড়াতাড়ি দেখা হবে।',
    mr: 'याच ठिकाणी हीच समस्या आणखी {n} जणांनी सांगितली आहे. तुमची तक्रार त्यांच्यासोबत जोडली आहे, त्यामुळे लवकर लक्ष दिले जाईल.',
  },
  statusSms: {
    hi: 'फ़ॉर्म साथी: आपके फ़ॉर्म {ref} की स्थिति अब है: {status}।',
    kn: 'ಫಾರ್ಮ್ ಸಾಥಿ: ನಿಮ್ಮ ಅರ್ಜಿ {ref} ಸ್ಥಿತಿ ಈಗ: {status}.',
    en: 'Form Saathi: the status of your form {ref} is now: {status}.',
    ta: 'ஃபார்ம் சாத்தி: உங்க படிவம் {ref} நிலை இப்போ: {status}.',
    te: 'ఫారమ్ సాథీ: మీ ఫారమ్ {ref} స్థితి ఇప్పుడు: {status}.',
    bn: 'ফর্ম সাথী: আপনার ফর্ম {ref}-এর অবস্থা এখন: {status}।',
    mr: 'फॉर्म साथी: तुमच्या फॉर्म {ref} ची स्थिती आता: {status}.',
  },
  photoAdded: { hi: 'फ़ोटो जुड़ गई।', kn: 'ಫೋಟೋ ಸೇರಿಸಲಾಗಿದೆ.', en: 'Photo added.', ta: 'போட்டோ சேர்த்தாச்சு.', te: 'ఫోటో జోడించాను.', bn: 'ছবি যোগ হয়েছে।', mr: 'फोटो जोडला.' },
  addPhoto: { hi: 'फ़ोटो लें', kn: 'ಫೋಟೋ ತೆಗೆಯಿರಿ', en: 'Take photo', ta: 'போட்டோ எடுங்க', te: 'ఫోటో తీయండి', bn: 'ছবি তুলুন', mr: 'फोटो काढा' },
  repeat: { hi: 'फिर से सुनें', kn: 'ಮತ್ತೆ ಕೇಳಿ', en: 'Repeat', ta: 'மறுபடி கேளுங்க', te: 'మళ్ళీ వినండి', bn: 'আবার শুনুন', mr: 'पुन्हा ऐका' },
  slow: { hi: 'धीरे बोलें', kn: 'ನಿಧಾನವಾಗಿ', en: 'Speak slower', ta: 'மெதுவா பேசு', te: 'నెమ్మదిగా', bn: 'ধীরে বলুন', mr: 'हळू बोला' },
  shareWhatsApp: { hi: 'WhatsApp पर भेजें', kn: 'WhatsApp ಗೆ ಕಳುಹಿಸಿ', en: 'Share on WhatsApp', ta: 'WhatsApp-ல அனுப்பு', te: 'WhatsApp లో పంపండి', bn: 'WhatsApp-এ পাঠান', mr: 'WhatsApp वर पाठवा' },
  // Screen-only labels
  start: { hi: 'शुरू करें', kn: 'ಪ್ರಾರಂಭಿಸಿ', en: 'Start' },
  tapToSpeak: { hi: 'बोलने के लिए दबाएँ', kn: 'ಮಾತನಾಡಲು ಒತ್ತಿ', en: 'Tap to speak' },
  listening: { hi: 'सुन रहा हूँ…', kn: 'ಕೇಳುತ್ತಿದ್ದೇನೆ…', en: 'Listening…' },
  speaking: { hi: 'बोल रहा हूँ…', kn: 'ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ…', en: 'Speaking…' },
  typeInstead: { hi: 'या यहाँ लिखें…', kn: 'ಅಥವಾ ಇಲ್ಲಿ ಬರೆಯಿರಿ…', en: 'Or type here…' },
  send: { hi: 'भेजें', kn: 'ಕಳುಹಿಸಿ', en: 'Send' },
  yes: { hi: 'हाँ', kn: 'ಹೌದು', en: 'Yes' },
  no: { hi: 'नहीं', kn: 'ಇಲ್ಲ', en: 'No' },
  skip: { hi: 'आगे', kn: 'ಮುಂದೆ', en: 'Skip' },
  checkStatus: { hi: 'स्थिति देखें', kn: 'ಸ್ಥಿತಿ ನೋಡಿ', en: 'Check status' },
  newForm: { hi: 'नया फ़ॉर्म', kn: 'ಹೊಸ ಅರ್ಜಿ', en: 'New form' },
  printForm: { hi: 'फ़ॉर्म प्रिंट / PDF', kn: 'ಅರ್ಜಿ ಪ್ರಿಂಟ್ / PDF', en: 'Print / save PDF' },
  operatorNeeded: { hi: 'ऑपरेटर मदद', kn: 'ಆಪರೇಟರ್ ಸಹಾಯ', en: 'Operator help needed' },
  yourForm: { hi: 'आपका फ़ॉर्म', kn: 'ನಿಮ್ಮ ಅರ್ಜಿ', en: 'Your form' },
  smsSent: { hi: 'SMS भेजा गया (डेमो)', kn: 'SMS ಕಳುಹಿಸಲಾಗಿದೆ (ಡೆಮೋ)', en: 'SMS sent (demo)' },
  docsToBring: { hi: 'साथ ले जाएँ', kn: 'ತೆಗೆದುಕೊಂಡು ಹೋಗಿ', en: 'Documents to bring' },
  noVoice: {
    hi: 'इस ब्राउज़र में आवाज़ पहचान नहीं है। Chrome या Edge खोलें, या नीचे लिखें।',
    kn: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಇಲ್ಲ. Chrome ಅಥವಾ Edge ಬಳಸಿ, ಅಥವಾ ಕೆಳಗೆ ಬರೆಯಿರಿ.',
    en: 'Voice input is not available in this browser. Use Chrome or Edge, or type below.',
  },
  noTtsVoice: {
    hi: 'इस डिवाइस पर हिंदी आवाज़ नहीं मिली, जवाब स्क्रीन पर लिखे हैं।',
    kn: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಇಲ್ಲ, ಉತ್ತರಗಳು ಪರದೆಯ ಮೇಲೆ ಇವೆ.',
    en: 'No voice for this language on this device; replies are shown on screen.',
  },
};

export const STATUS = {
  submitted: { hi: 'जमा हो गया', kn: 'ಸಲ್ಲಿಸಲಾಗಿದೆ', en: 'Submitted' },
  in_review: { hi: 'जाँच चल रही है', kn: 'ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ', en: 'Under review' },
  resolved: { hi: 'काम पूरा हो गया', kn: 'ಪೂರ್ಣಗೊಂಡಿದೆ', en: 'Completed' },
};

// Words used when formatting values back to the citizen.
export const WORDS = {
  rupees: { hi: 'रुपये', kn: 'ರೂಪಾಯಿ', en: 'rupees' },
  people: { hi: 'लोग', kn: 'ಜನ', en: 'people' },
  lastFour: { hi: 'आख़िरी चार अंक', kn: 'ಕೊನೆಯ ನಾಲ್ಕು ಅಂಕಿ', en: 'last four digits' },
  today: { hi: 'आज से', kn: 'ಇವತ್ತಿನಿಂದ', en: 'since today' },
  day: { hi: 'दिन', kn: 'ದಿನ', en: 'day', enPlural: 'days', since: { kn: 'ದಿನದಿಂದ' } },
  week: { hi: 'हफ़्ते', kn: 'ವಾರ', en: 'week', enPlural: 'weeks', since: { kn: 'ವಾರದಿಂದ' } },
  month: { hi: 'महीने', kn: 'ತಿಂಗಳು', en: 'month', enPlural: 'months', since: { kn: 'ತಿಂಗಳಿನಿಂದ' } },
  year: { hi: 'साल', kn: 'ವರ್ಷ', en: 'year', enPlural: 'years', since: { kn: 'ವರ್ಷದಿಂದ' } },
  since: { hi: 'से', kn: 'ದಿಂದ', en: '' },
  near: { hi: 'के पास', kn: 'ಹತ್ತಿರ', en: 'near' },
  yearsOld: { hi: 'साल', kn: 'ವರ್ಷ', en: 'years', ta: 'வயது', te: 'ఏళ్ళు', bn: 'বছর', mr: 'वर्षे' },
};

export const RELATIONS = {
  self: { hi: 'स्वयं', kn: 'ನಾನು', en: 'self' },
  spouse: { hi: 'पति/पत्नी', kn: 'ಪತಿ/ಪತ್ನಿ', en: 'spouse' },
  child: { hi: 'बच्चे', kn: 'ಮಕ್ಕಳು', en: 'children' },
  mother: { hi: 'माँ', kn: 'ಅಮ್ಮ', en: 'mother' },
  father: { hi: 'पिता', kn: 'ಅಪ್ಪ', en: 'father' },
  sibling: { hi: 'भाई/बहन', kn: 'ಸಹೋದರ/ಸಹೋದರಿ', en: 'siblings' },
  grandparent: { hi: 'दादा/दादी', kn: 'ಅಜ್ಜ/ಅಜ್ಜಿ', en: 'grandparents' },
};

const NAME_PROMPT = {
  hi: 'आपका पूरा नाम क्या है?',
  kn: 'ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು ಏನು?',
  en: 'What is your full name?',
};
const NAME_HELP = {
  hi: 'बस अपना नाम बोलिए, जैसे — रमेश कुमार।',
  kn: 'ನಿಮ್ಮ ಹೆಸರು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ — ರಮೇಶ್ ಕುಮಾರ್.',
  en: 'Just say your name, for example: Ramesh Kumar.',
};
const APPLICANT_LABEL = { hi: 'आवेदक का नाम', kn: 'ಅರ್ಜಿದಾರರ ಹೆಸರು', en: 'Applicant name' };
const PHONE_FIELD = {
  id: 'phone',
  type: 'digits',
  length: 10,
  required: true,
  confirm: true,
  label: { hi: 'मोबाइल नंबर', kn: 'ಮೊಬೈಲ್ ನಂಬರ್', en: 'Mobile number' },
  aliases: ['phone', 'mobile', 'फ़ोन', 'फोन', 'मोबाइल', 'ಫೋನ್', 'ಮೊಬೈಲ್'],
  prompt: {
    hi: 'आपका मोबाइल नंबर बताइए। एक-एक अंक बोल सकते हैं।',
    kn: 'ನಿಮ್ಮ ಮೊಬೈಲ್ ನಂಬರ್ ಹೇಳಿ. ಒಂದೊಂದೇ ಅಂಕಿ ಹೇಳಬಹುದು.',
    en: 'Tell me your mobile number. You can say it digit by digit.',
  },
  help: {
    hi: 'दस अंक का नंबर, जिस पर SMS आएगा।',
    kn: 'SMS ಬರುವ ಹತ್ತು ಅಂಕಿಯ ನಂಬರ್.',
    en: 'The ten-digit number where you will get the SMS.',
  },
};

export const FORMS = {
  complaint: {
    id: 'complaint',
    title: { hi: 'नागरिक शिकायत', kn: 'ನಾಗರಿಕ ದೂರು', en: 'Civic complaint' },
    officialTitle: 'Public Grievance / Civic Complaint Form',
    intro: {
      hi: 'ठीक है, आपकी शिकायत दर्ज करते हैं।',
      kn: 'ಸರಿ, ನಿಮ್ಮ ದೂರು ದಾಖಲಿಸೋಣ.',
      en: "Okay, let's register your complaint.",
    },
    reviewExample: { hi: 'जगह गांधी नगर है', kn: 'ಸ್ಥಳ ಗಾಂಧಿನಗರ', en: 'location is Gandhi Nagar' },
    keywords: ['shikayat', 'shikayaat', 'complaint', 'complain', 'शिकायत', 'ದೂರು', 'dooru', 'samasya', 'समस्या', 'ಸಮಸ್ಯೆ', 'problem'],
    docs: {
      hi: ['समस्या की फ़ोटो (अगर हो)'],
      kn: ['ಸಮಸ್ಯೆಯ ಫೋಟೋ (ಇದ್ದರೆ)'],
      en: ['A photo of the problem, if you have one'],
    },
    fields: [
      {
        id: 'issue_type',
        type: 'choice',
        required: true,
        label: { hi: 'समस्या का प्रकार', kn: 'ಸಮಸ್ಯೆಯ ವಿಧ', en: 'Issue type' },
        aliases: ['prakar', 'type', 'प्रकार', 'ವಿಧ'],
        prompt: {
          hi: 'किस तरह की समस्या है? सड़क, पानी, बिजली, कचरा, या नाली?',
          kn: 'ಯಾವ ರೀತಿಯ ಸಮಸ್ಯೆ? ರಸ್ತೆ, ನೀರು, ವಿದ್ಯುತ್, ಕಸ, ಅಥವಾ ಚರಂಡಿ?',
          en: 'What kind of problem is it? Road, water, electricity, garbage, or drainage?',
        },
        help: {
          hi: 'बस एक शब्द बोलिए, जैसे — पानी।',
          kn: 'ಒಂದೇ ಪದ ಹೇಳಿ, ಉದಾಹರಣೆಗೆ — ನೀರು.',
          en: 'Just say one word, like: water.',
        },
        // Order matters: "street light" must win over "light".
        options: [
          {
            id: 'streetlight',
            label: { hi: 'स्ट्रीट लाइट', kn: 'ಬೀದಿ ದೀಪ', en: 'Streetlight' },
            dept: 'Electrical (Street Lighting) Department',
            keywords: ['streetlight', 'street light', 'street lights', 'khamba', 'खंभा', 'स्ट्रीट लाइट', 'ಬೀದಿ ದೀಪ', 'beedi deepa', 'ಸ್ಟ್ರೀಟ್ ಲೈಟ್'],
          },
          {
            id: 'road',
            label: { hi: 'सड़क / गड्ढा', kn: 'ರಸ್ತೆ / ಗುಂಡಿ', en: 'Road / pothole' },
            dept: 'Roads & Infrastructure Department',
            keywords: ['road', 'pothole', 'potholes', 'gaddha', 'gadda', 'gaddhe', 'gadde', 'sadak', 'sadhak', 'rasta', 'raste', 'rasthe', 'gundi', 'गड्ढा', 'गड्ढे', 'गड्डा', 'सड़क', 'सड़क', 'रास्ता', 'ರಸ್ತೆ', 'ಗುಂಡಿ'],
          },
          {
            id: 'water',
            label: { hi: 'पानी', kn: 'ನೀರು', en: 'Water supply' },
            dept: 'Water Supply Board',
            keywords: ['water', 'paani', 'pani', 'neer', 'neeru', 'nal', 'tap', 'पानी', 'नल', 'ನೀರು'],
          },
          {
            id: 'electricity',
            label: { hi: 'बिजली', kn: 'ವಿದ್ಯುತ್', en: 'Electricity' },
            dept: 'Electricity Distribution Company',
            keywords: ['electricity', 'bijli', 'light', 'current', 'karent', 'power', 'vidyut', 'बिजली', 'करंट', 'लाइट', 'ವಿದ್ಯುತ್', 'ಕರೆಂಟ್', 'ಲೈಟ್'],
          },
          {
            id: 'garbage',
            label: { hi: 'कचरा', kn: 'ಕಸ', en: 'Garbage' },
            dept: 'Solid Waste Management Department',
            keywords: ['garbage', 'kachra', 'kachara', 'kooda', 'kasa', 'waste', 'dustbin', 'trash', 'कचरा', 'कूड़ा', 'ಕಸ'],
          },
          {
            id: 'drainage',
            label: { hi: 'नाली / सीवर', kn: 'ಚರಂಡಿ', en: 'Drainage / sewage' },
            dept: 'Drainage & Sewerage Department',
            keywords: ['drain', 'drainage', 'naali', 'nali', 'gutter', 'sewage', 'sewer', 'charandi', 'नाली', 'सीवर', 'गटर', 'ಚರಂಡಿ'],
          },
          {
            id: 'other',
            label: { hi: 'अन्य', kn: 'ಇತರೆ', en: 'Other' },
            dept: 'Ward Office (General)',
            keywords: ['other', 'anya', 'kuch aur', 'अन्य', 'ಬೇರೆ', 'ಇತರೆ'],
          },
        ],
      },
      {
        id: 'description',
        type: 'text',
        required: true,
        label: { hi: 'विवरण', kn: 'ವಿವರ', en: 'Description' },
        aliases: ['vivran', 'details', 'description', 'विवरण', 'ವಿವರ'],
        prompt: {
          hi: 'थोड़ा विस्तार से बताइए, क्या हुआ है?',
          kn: 'ಏನಾಗಿದೆ ಅಂತ ಸ್ವಲ್ಪ ವಿವರವಾಗಿ ಹೇಳಿ.',
          en: 'Tell me a little more about what happened.',
        },
        help: {
          hi: 'जैसे — गली में बड़ा गड्ढा है, गाड़ियाँ फँस रही हैं।',
          kn: 'ಉದಾಹರಣೆಗೆ — ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ.',
          en: 'For example: there is a big pothole in our lane.',
        },
      },
      {
        id: 'photo',
        type: 'photo',
        required: false,
        label: { hi: 'फ़ोटो', kn: 'ಫೋಟೋ', en: 'Photo', ta: 'போட்டோ', te: 'ఫోటో', bn: 'ছবি', mr: 'फोटो' },
        aliases: ['photo', 'photu', 'फ़ोटो', 'फोटो', 'ಫೋಟೋ', 'போட்டோ', 'ఫోటో', 'ছবি'],
        prompt: {
          hi: 'अगर हो सके तो समस्या की फ़ोटो लीजिए। नीचे "फ़ोटो लें" दबाइए, या "आगे" बोलिए।',
          kn: 'ಸಾಧ್ಯವಾದರೆ ಸಮಸ್ಯೆಯ ಫೋಟೋ ತೆಗೆಯಿರಿ. ಕೆಳಗೆ "ಫೋಟೋ ತೆಗೆಯಿರಿ" ಒತ್ತಿ, ಅಥವಾ "ಮುಂದೆ" ಅಂತ ಹೇಳಿ.',
          en: 'If you can, take a photo of the problem. Tap "Take photo" below, or say "skip".',
          ta: 'முடிஞ்சா பிரச்சனையோட போட்டோ எடுங்க. கீழே "போட்டோ எடுங்க" அழுத்துங்க, அல்லது "அடுத்து"னு சொல்லுங்க.',
          te: 'వీలైతే సమస్య ఫోటో తీయండి. కింద "ఫోటో తీయండి" నొక్కండి, లేదా "తర్వాత" అని చెప్పండి.',
          bn: 'পারলে সমস্যার একটা ছবি তুলুন। নিচে "ছবি তুলুন" টিপুন, অথবা "পরে" বলুন।',
          mr: 'शक्य असल्यास समस्येचा फोटो काढा. खाली "फोटो काढा" दाबा, किंवा "पुढे" म्हणा.',
        },
        help: {
          hi: 'फ़ोटो से अधिकारी को समस्या जल्दी समझ आती है।',
          kn: 'ಫೋಟೋ ಇದ್ದರೆ ಅಧಿಕಾರಿಗಳಿಗೆ ಬೇಗ ಅರ್ಥವಾಗುತ್ತದೆ.',
          en: 'A photo helps the official understand the problem quickly.',
          ta: 'போட்டோ இருந்தா அதிகாரிக்கு சீக்கிரம் புரியும்.',
          te: 'ఫోటో ఉంటే అధికారికి త్వరగా అర్థమవుతుంది.',
          bn: 'ছবি থাকলে আধিকারিক তাড়াতাড়ি বুঝতে পারেন।',
          mr: 'फोटोमुळे अधिकाऱ्यांना समस्या लवकर समजते.',
        },
      },
      {
        id: 'location',
        type: 'location',
        required: true,
        label: { hi: 'जगह', kn: 'ಸ್ಥಳ', en: 'Location' },
        aliases: ['jagah', 'location', 'ilaka', 'ilaaka', 'jaga', 'sthala', 'जगह', 'इलाका', 'ಸ್ಥಳ', 'ಜಾಗ'],
        prompt: {
          hi: 'यह समस्या कहाँ है? मोहल्ले या इलाक़े का नाम बताइए।',
          kn: 'ಈ ಸಮಸ್ಯೆ ಎಲ್ಲಿದೆ? ಏರಿಯಾ ಹೆಸರು ಹೇಳಿ.',
          en: 'Where is this problem? Tell me the area or locality name.',
        },
        help: {
          hi: 'जैसे — इंदिरानगर, दूसरी गली।',
          kn: 'ಉದಾಹರಣೆಗೆ — ಜಯನಗರ, ಎರಡನೇ ಕ್ರಾಸ್.',
          en: 'For example: Jayanagar, second cross.',
        },
      },
      {
        id: 'landmark',
        type: 'text',
        required: false,
        label: { hi: 'पहचान की जगह', kn: 'ಗುರುತಿನ ಸ್ಥಳ', en: 'Landmark' },
        aliases: ['landmark', 'pehchan', 'pehchaan', 'guruthu', 'पहचान', 'ಗುರುತು'],
        prompt: {
          hi: 'पास में कोई पहचान की जगह है? जैसे मंदिर, स्कूल या दुकान।',
          kn: 'ಹತ್ತಿರ ಯಾವುದಾದರೂ ಗುರುತಿನ ಸ್ಥಳ ಇದೆಯಾ? ದೇವಸ್ಥಾನ, ಶಾಲೆ ಅಥವಾ ಅಂಗಡಿ.',
          en: 'Is there a landmark nearby, like a temple, school, or shop?',
        },
        help: {
          hi: "अगर नहीं पता तो 'आगे' बोलिए।",
          kn: "ಗೊತ್ತಿಲ್ಲದಿದ್ದರೆ 'ಮುಂದೆ' ಅಂತ ಹೇಳಿ.",
          en: "If you're not sure, just say 'skip'.",
        },
      },
      {
        id: 'duration_days',
        type: 'duration',
        required: false,
        label: { hi: 'कब से', kn: 'ಎಷ್ಟು ದಿನದಿಂದ', en: 'Since' },
        aliases: ['kab se', 'since', 'duration', 'कब से', 'ಎಷ್ಟು ದಿನ'],
        prompt: {
          hi: 'यह समस्या कब से है?',
          kn: 'ಈ ಸಮಸ್ಯೆ ಎಷ್ಟು ದಿನದಿಂದ ಇದೆ?',
          en: 'Since when has this problem been there?',
        },
        help: {
          hi: 'जैसे — तीन दिन से, या एक हफ़्ते से।',
          kn: 'ಉದಾಹರಣೆಗೆ — ಮೂರು ದಿನದಿಂದ, ಅಥವಾ ಒಂದು ವಾರದಿಂದ.',
          en: 'For example: three days, or one week.',
        },
      },
      {
        id: 'name',
        type: 'name',
        required: true,
        label: { hi: 'नाम', kn: 'ಹೆಸರು', en: 'Name' },
        aliases: ['naam', 'name', 'hesaru', 'नाम', 'ಹೆಸರು'],
        prompt: NAME_PROMPT,
        help: NAME_HELP,
      },
      PHONE_FIELD,
    ],
  },

  ration: {
    id: 'ration',
    title: { hi: 'राशन कार्ड आवेदन', kn: 'ರೇಷನ್ ಕಾರ್ಡ್ ಅರ್ಜಿ', en: 'Ration card application' },
    officialTitle: 'Application for New Ration Card (NFSA)',
    department: 'Food & Civil Supplies Department',
    intro: {
      hi: 'ठीक है, राशन कार्ड का फ़ॉर्म भरते हैं। बस दो-तीन मिनट लगेंगे।',
      kn: 'ಸರಿ, ರೇಷನ್ ಕಾರ್ಡ್ ಅರ್ಜಿ ತುಂಬೋಣ. ಎರಡು ಮೂರು ನಿಮಿಷ ಸಾಕು.',
      en: "Okay, let's fill the ration card form. It takes two or three minutes.",
    },
    reviewExample: { hi: 'आय बारह हज़ार है', kn: 'ಆದಾಯ ಹನ್ನೆರಡು ಸಾವಿರ', en: 'income is twelve thousand' },
    keywords: ['ration', 'rashan', 'raashan', 'rasan', 'राशन', 'रासन', 'ರೇಷನ್', 'ಪಡಿತರ', 'padithara', 'ration card'],
    docs: {
      hi: ['आधार कार्ड', 'पते का सबूत, जैसे बिजली बिल', 'आय प्रमाण पत्र', 'परिवार की फ़ोटो'],
      kn: ['ಆಧಾರ್ ಕಾರ್ಡ್', 'ವಿಳಾಸ ಪುರಾವೆ, ಉದಾ: ಕರೆಂಟ್ ಬಿಲ್', 'ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ', 'ಕುಟುಂಬದ ಫೋಟೋ'],
      en: ['Aadhaar card', 'Address proof, like an electricity bill', 'Income certificate', 'Family photo'],
    },
    fields: [
      {
        id: 'applicant_name',
        type: 'name',
        required: true,
        confirm: true,
        label: APPLICANT_LABEL,
        aliases: ['naam', 'name', 'hesaru', 'नाम', 'ಹೆಸರು'],
        prompt: {
          hi: 'राशन कार्ड किसके नाम पर बनेगा? पूरा नाम बताइए।',
          kn: 'ರೇಷನ್ ಕಾರ್ಡ್ ಯಾರ ಹೆಸರಿನಲ್ಲಿ? ಪೂರ್ಣ ಹೆಸರು ಹೇಳಿ.',
          en: 'Whose name should the ration card be in? Tell me the full name.',
        },
        help: NAME_HELP,
      },
      {
        id: 'guardian_name',
        type: 'name',
        required: true,
        label: { hi: 'पिता / पति का नाम', kn: 'ತಂದೆ / ಗಂಡನ ಹೆಸರು', en: "Father's / husband's name" },
        // Checked before applicant_name during corrections ("pita ka naam" also contains "naam").
        aliases: ['pita', 'pati', 'papa', 'father', 'husband', 'tande', 'ganda', 'पिता', 'पति', 'ತಂದೆ', 'ಗಂಡ'],
        prompt: {
          hi: 'पिता या पति का नाम क्या है?',
          kn: 'ತಂದೆ ಅಥವಾ ಗಂಡನ ಹೆಸರು ಏನು?',
          en: "What is your father's or husband's name?",
        },
        help: NAME_HELP,
      },
      {
        id: 'address',
        type: 'location',
        required: true,
        label: { hi: 'पता', kn: 'ವಿಳಾಸ', en: 'Address' },
        aliases: ['address', 'vilasa', 'pata', 'पता', 'ವಿಳಾಸ'],
        prompt: {
          hi: 'आपके घर का पता बताइए — मोहल्ला, गली और मकान नंबर।',
          kn: 'ನಿಮ್ಮ ಮನೆಯ ವಿಳಾಸ ಹೇಳಿ — ಏರಿಯಾ, ರಸ್ತೆ, ಮನೆ ನಂಬರ್.',
          en: 'Tell me your home address: locality, street and house number.',
        },
        help: {
          hi: 'जो पता आपके बिजली बिल पे लिखा होता है।',
          kn: 'ನಿಮ್ಮ ಕರೆಂಟ್ ಬಿಲ್ ಮೇಲೆ ಇರುವ ವಿಳಾಸ.',
          en: 'The address printed on your electricity bill.',
        },
      },
      {
        id: 'family',
        type: 'family',
        required: true,
        label: { hi: 'परिवार के सदस्य', kn: 'ಕುಟುಂಬದ ಸದಸ್ಯರು', en: 'Family members' },
        aliases: ['parivar', 'family', 'members', 'sadasya', 'kutumba', 'log', 'janaru', 'परिवार', 'सदस्य', 'लोग', 'ಕುಟುಂಬ', 'ಜನ'],
        prompt: {
          hi: 'घर में कितने लोग रहते हैं, और कौन-कौन?',
          kn: 'ಮನೆಯಲ್ಲಿ ಎಷ್ಟು ಜನ ಇದ್ದೀರಿ, ಯಾರು ಯಾರು?',
          en: 'How many people live in your home, and who are they?',
        },
        help: {
          hi: 'जैसे — पाँच लोग: मैं, पत्नी, दो बच्चे और माँ।',
          kn: 'ಉದಾಹರಣೆಗೆ — ಐದು ಜನ: ನಾನು, ಹೆಂಡತಿ, ಇಬ್ಬರು ಮಕ್ಕಳು, ಅಮ್ಮ.',
          en: 'For example: five people, me, my wife, two children and my mother.',
        },
      },
      {
        id: 'monthly_income',
        type: 'amount',
        required: true,
        confirm: true,
        label: { hi: 'मासिक आय', kn: 'ತಿಂಗಳ ಆದಾಯ', en: 'Monthly income' },
        aliases: ['aay', 'aamdani', 'kamai', 'kamaai', 'income', 'salary', 'aadaya', 'sambala', 'आय', 'कमाई', 'आमदनी', 'ಆದಾಯ', 'ಸಂಬಳ'],
        prompt: {
          hi: 'पूरे घर की महीने की कमाई कितनी है?',
          kn: 'ಮನೆಯ ತಿಂಗಳ ಒಟ್ಟು ಆದಾಯ ಎಷ್ಟು?',
          en: "What is your household's total monthly income?",
        },
        help: {
          hi: 'अंदाज़ा बता दीजिए, जैसे — दस हज़ार।',
          kn: 'ಅಂದಾಜು ಹೇಳಿ, ಉದಾಹರಣೆಗೆ — ಹತ್ತು ಸಾವಿರ.',
          en: 'An estimate is fine, like ten thousand.',
        },
      },
      {
        id: 'aadhaar',
        type: 'digits',
        length: 12,
        required: false,
        confirm: true,
        sensitive: true, // only the last four digits are ever stored or sent to the server
        label: { hi: 'आधार नंबर', kn: 'ಆಧಾರ್ ಸಂಖ್ಯೆ', en: 'Aadhaar number' },
        aliases: ['aadhaar', 'aadhar', 'adhar', 'adhaar', 'आधार', 'ಆಧಾರ್'],
        prompt: {
          hi: "आधार नंबर बताइए। अगर अभी नहीं बताना, तो 'आगे' बोलिए।",
          kn: "ಆಧಾರ್ ನಂಬರ್ ಹೇಳಿ. ಈಗ ಬೇಡ ಅಂದರೆ 'ಮುಂದೆ' ಅಂತ ಹೇಳಿ.",
          en: "Tell me your Aadhaar number. If you'd rather not now, say 'skip'.",
        },
        help: {
          hi: 'आधार कार्ड पे बारह अंक का नंबर होता है।',
          kn: 'ಆಧಾರ್ ಕಾರ್ಡ್ ಮೇಲೆ ಹನ್ನೆರಡು ಅಂಕಿಯ ನಂಬರ್ ಇರುತ್ತದೆ.',
          en: "It's the twelve-digit number on your Aadhaar card.",
        },
      },
      PHONE_FIELD,
    ],
  },
};

// Old-age pension reuses the ration form's field definitions, so their questions and
// translations come for free. Only the applicant question and age are new.
const R = (id) => FORMS.ration.fields.find((f) => f.id === id);
FORMS.pension = {
  id: 'pension',
  title: { hi: 'वृद्धावस्था पेंशन आवेदन', kn: 'ವೃದ್ಧಾಪ್ಯ ವೇತನ ಅರ್ಜಿ', en: 'Old-age pension application', ta: 'முதியோர் ஓய்வூதிய விண்ணப்பம்', te: 'వృద్ధాప్య పింఛన్ దరఖాస్తు', bn: 'বার্ধক্য ভাতার আবেদন', mr: 'वृद्धापकाळ निवृत्तीवेतन अर्ज' },
  officialTitle: 'Application for Old Age Pension (NSAP / State scheme)',
  department: 'Social Welfare Department',
  intro: {
    hi: 'ठीक है, वृद्धावस्था पेंशन का फ़ॉर्म भरते हैं। बस दो-तीन मिनट लगेंगे।',
    kn: 'ಸರಿ, ವೃದ್ಧಾಪ್ಯ ವೇತನ ಅರ್ಜಿ ತುಂಬೋಣ. ಎರಡು ಮೂರು ನಿಮಿಷ ಸಾಕು.',
    en: "Okay, let's fill the old-age pension form. It takes two or three minutes.",
    ta: 'சரி, முதியோர் ஓய்வூதிய படிவத்தை நிரப்பலாம். ரெண்டு மூணு நிமிஷம் தான் ஆகும்.',
    te: 'సరే, వృద్ధాప్య పింఛన్ ఫారమ్ నింపుదాం. రెండు మూడు నిమిషాలు చాలు.',
    bn: 'ঠিক আছে, বার্ধক্য ভাতার ফর্ম ভরি। দু-তিন মিনিট লাগবে।',
    mr: 'ठीक आहे, वृद्धापकाळ निवृत्तीवेतनाचा फॉर्म भरूया. फक्त दोन-तीन मिनिटे लागतील.',
  },
  reviewExample: { hi: 'उम्र 68 साल है', kn: 'ವಯಸ್ಸು 68', en: 'age is 68', ta: 'வயது 68', te: 'వయస్సు 68', bn: 'বয়স 68', mr: 'वय 68 आहे' },
  keywords: ['pension', 'penshan', 'पेंशन', 'पेन्शन', 'वृद्धावस्था', 'बुढ़ापा', 'budhapa', 'vridha', 'ಪಿಂಚಣಿ', 'ವೃದ್ಧಾಪ್ಯ',
    'ಪೆನ್ಷನ್', 'ஓய்வூதியம்', 'பென்ஷன்', 'పింఛన్', 'పెన్షన్', 'పింఛను', 'পেনশন', 'ভাতা', 'निवृत्तीवेतन'],
  docs: {
    hi: ['आधार कार्ड', 'उम्र का सबूत, जैसे जन्म प्रमाण पत्र या वोटर कार्ड', 'आय प्रमाण पत्र', 'बैंक पासबुक', 'पासपोर्ट साइज़ फ़ोटो'],
    kn: ['ಆಧಾರ್ ಕಾರ್ಡ್', 'ವಯಸ್ಸಿನ ಪುರಾವೆ, ಉದಾ: ಮತದಾರರ ಚೀಟಿ', 'ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ', 'ಬ್ಯಾಂಕ್ ಪಾಸ್‌ಬುಕ್', 'ಪಾಸ್‌ಪೋರ್ಟ್ ಅಳತೆಯ ಫೋಟೋ'],
    en: ['Aadhaar card', 'Age proof, like a birth certificate or voter ID', 'Income certificate', 'Bank passbook', 'Passport-size photo'],
    ta: ['ஆதார் அட்டை', 'வயது சான்று, உதாரணமா வாக்காளர் அட்டை', 'வருமான சான்றிதழ்', 'வங்கி பாஸ்புக்', 'பாஸ்போர்ட் அளவு போட்டோ'],
    te: ['ఆధార్ కార్డు', 'వయస్సు రుజువు, ఉదా: ఓటర్ కార్డు', 'ఆదాయ ధ్రువపత్రం', 'బ్యాంక్ పాస్‌బుక్', 'పాస్‌పోర్ట్ సైజు ఫోటో'],
    bn: ['আধার কার্ড', 'বয়সের প্রমাণ, যেমন ভোটার কার্ড', 'আয়ের শংসাপত্র', 'ব্যাংকের পাসবই', 'পাসপোর্ট সাইজের ছবি'],
    mr: ['आधार कार्ड', 'वयाचा पुरावा, जसे मतदार ओळखपत्र', 'उत्पन्नाचा दाखला', 'बँक पासबुक', 'पासपोर्ट आकाराचा फोटो'],
  },
  fields: [
    {
      id: 'applicant_name',
      type: 'name',
      required: true,
      confirm: true,
      label: APPLICANT_LABEL,
      aliases: ['naam', 'name', 'hesaru', 'नाम', 'ಹೆಸರು'],
      prompt: {
        hi: 'पेंशन किसके नाम पर चाहिए? पूरा नाम बताइए।',
        kn: 'ವೇತನ ಯಾರ ಹೆಸರಿನಲ್ಲಿ ಬೇಕು? ಪೂರ್ಣ ಹೆಸರು ಹೇಳಿ.',
        en: 'Who is the pension for? Tell me the full name.',
        ta: 'ஓய்வூதியம் யார் பேர்ல வேணும்? முழு பெயரை சொல்லுங்க.',
        te: 'పింఛన్ ఎవరి పేరు మీద కావాలి? పూర్తి పేరు చెప్పండి.',
        bn: 'ভাতা কার নামে হবে? পুরো নাম বলুন।',
        mr: 'निवृत्तीवेतन कोणाच्या नावावर हवे आहे? पूर्ण नाव सांगा.',
      },
      help: NAME_HELP,
    },
    {
      id: 'age',
      type: 'number',
      min: 18,
      max: 120,
      required: true,
      confirm: true,
      label: { hi: 'उम्र', kn: 'ವಯಸ್ಸು', en: 'Age', ta: 'வயது', te: 'వయస్సు', bn: 'বয়স', mr: 'वय' },
      aliases: ['age', 'umar', 'umr', 'उम्र', 'उमर', 'vayasu', 'ವಯಸ್ಸು', 'வயது', 'வயசு', 'వయస్సు', 'বয়স', 'वय'],
      prompt: {
        hi: 'उनकी उम्र कितनी है?',
        kn: 'ಅವರ ವಯಸ್ಸು ಎಷ್ಟು?',
        en: 'How old are they?',
        ta: 'அவங்க வயசு என்ன?',
        te: 'వారి వయస్సు ఎంత?',
        bn: 'ওঁর বয়স কত?',
        mr: 'त्यांचे वय किती आहे?',
      },
      help: {
        hi: 'साल में बताइए, जैसे — 68 साल। पेंशन के लिए आमतौर पर 60 साल या ज़्यादा उम्र चाहिए।',
        kn: 'ವರ್ಷಗಳಲ್ಲಿ ಹೇಳಿ, ಉದಾ — 68. ಸಾಮಾನ್ಯವಾಗಿ 60 ವರ್ಷ ಅಥವಾ ಹೆಚ್ಚು ಬೇಕು.',
        en: 'Say it in years, like 68. Usually you need to be 60 or older.',
        ta: 'வருஷத்துல சொல்லுங்க, உதாரணமா — 68. பொதுவா 60 வயசு அல்லது அதுக்கு மேல வேணும்.',
        te: 'సంవత్సరాల్లో చెప్పండి, ఉదా — 68. సాధారణంగా 60 ఏళ్ళు లేదా అంతకంటే ఎక్కువ ఉండాలి.',
        bn: 'বছরে বলুন, যেমন — 68। সাধারণত 60 বছর বা তার বেশি হতে হয়।',
        mr: 'वर्षांत सांगा, जसे — 68. साधारणपणे 60 वर्षे किंवा जास्त वय हवे.',
      },
    },
    R('guardian_name'),
    R('address'),
    R('monthly_income'),
    R('aadhaar'),
    R('phone'),
  ],
};

export function getField(formId, fieldId) {
  return FORMS[formId]?.fields.find((f) => f.id === fieldId) ?? null;
}

// ------------------------------------------------------------------ language packs
const setIn = (obj, code, value, where) => {
  if (!obj || typeof obj !== 'object') throw new Error(`Language pack ${code}: unknown key ${where}`);
  obj[code] = value;
};

export function addLanguage(pack) {
  const { code } = pack;
  if (!LANGS.includes(code)) LANGS.push(code);
  LOCALES[code] = pack.locale;
  LANG_NAMES[code] = pack.name;
  for (const [k, v] of Object.entries(pack.UI)) setIn(UI[k], code, v, `UI.${k}`);
  for (const [k, v] of Object.entries(pack.STATUS)) setIn(STATUS[k], code, v, `STATUS.${k}`);
  for (const [k, v] of Object.entries(pack.RELATIONS)) setIn(RELATIONS[k], code, v, `RELATIONS.${k}`);
  for (const [k, v] of Object.entries(pack.WORDS)) {
    if (typeof v === 'string') setIn(WORDS[k], code, v, `WORDS.${k}`);
    else {
      setIn(WORDS[k], code, v.word, `WORDS.${k}`);
      WORDS[k].since = { ...WORDS[k].since, [code]: v.since };
    }
  }
  for (const [formId, fp] of Object.entries(pack.FORMS)) {
    const form = FORMS[formId];
    for (const key of ['title', 'intro', 'docs', 'reviewExample']) setIn(form[key], code, fp[key], `${formId}.${key}`);
    for (const [fieldId, ff] of Object.entries(fp.fields)) {
      const field = getField(formId, fieldId);
      if (!field) throw new Error(`Language pack ${code}: unknown field ${formId}.${fieldId}`);
      for (const key of ['label', 'prompt', 'help']) setIn(field[key], code, ff[key], `${formId}.${fieldId}.${key}`);
      for (const [optId, label] of Object.entries(ff.options || {})) {
        setIn(field.options.find((o) => o.id === optId)?.label, code, label, `${formId}.${fieldId}.options.${optId}`);
      }
    }
  }
}

function addMatchWords(m) {
  const addUnique = (list, words) => { for (const w of words) if (!list.includes(w)) list.push(w); };
  for (const [formId, words] of Object.entries(m.formKeywords)) addUnique(FORMS[formId].keywords, words);
  const issue = getField('complaint', 'issue_type');
  for (const [optId, words] of Object.entries(m.options)) addUnique(issue.options.find((o) => o.id === optId).keywords, words);
  for (const form of Object.values(FORMS)) {
    for (const f of form.fields) if (m.aliases[f.id]) addUnique((f.aliases ||= []), m.aliases[f.id]);
  }
}

[ta, te, bn, mr].forEach(addLanguage);
addMatchWords(match);
