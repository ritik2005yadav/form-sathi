import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as nlu from '../shared/nlu.js';
import { FORMS, UI, STATUS, RELATIONS, WORDS, LANGS, LOCALES, getField } from '../shared/forms.js';
import { formatValue } from '../shared/format.js';

test('seven languages are registered with speech locales', () => {
  assert.deepEqual([...LANGS].sort(), ['bn', 'en', 'hi', 'kn', 'mr', 'ta', 'te']);
  for (const l of LANGS) assert.match(LOCALES[l], /^[a-z]{2}-IN$/);
});

test('every language has every sentence, label, prompt and help line', () => {
  const missing = [];
  const check = (entry, where) => { for (const l of LANGS) if (entry?.[l] == null || entry[l] === '') missing.push(`${l}: ${where}`); };
  for (const [k, v] of Object.entries(UI)) check(v, `UI.${k}`);
  for (const [k, v] of Object.entries(STATUS)) check(v, `STATUS.${k}`);
  for (const [k, v] of Object.entries(RELATIONS)) check(v, `RELATIONS.${k}`);
  for (const k of ['rupees', 'people', 'lastFour', 'today', 'day', 'week', 'month', 'year']) check(WORDS[k], `WORDS.${k}`);
  for (const form of Object.values(FORMS)) {
    for (const k of ['title', 'intro', 'docs', 'reviewExample']) check(form[k], `${form.id}.${k}`);
    for (const f of form.fields) {
      for (const k of ['label', 'prompt', 'help']) check(f[k], `${form.id}.${f.id}.${k}`);
      for (const o of f.options || []) check(o.label, `${form.id}.${f.id}.${o.id}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('placeholders survive translation', () => {
  for (const [k, v] of Object.entries(UI)) {
    const want = (v.en.match(/\{\w+\}/g) || []).sort().join();
    for (const l of LANGS) assert.equal((v[l].match(/\{\w+\}/g) || []).sort().join(), want, `${l} UI.${k}`);
  }
});

test('language detection for each script, and Marathi vs Hindi', () => {
  assert.equal(nlu.detectLanguage('சாலையில் பெரிய குழி இருக்கு'), 'ta');
  assert.equal(nlu.detectLanguage('రోడ్డు మీద పెద్ద గుంత ఉంది'), 'te');
  assert.equal(nlu.detectLanguage('রাস্তায় বড় গর্ত হয়েছে'), 'bn');
  assert.equal(nlu.detectLanguage('रस्त्यावर मोठा खड्डा आहे'), 'mr');
  assert.equal(nlu.detectLanguage('सड़क पर बड़ा गड्ढा है'), 'hi');
  assert.equal(nlu.detectLanguage('कोथरूड, दुसरी गल्ली'), null); // no signal: keep the current language
});

test('intents and issues in the new languages', () => {
  assert.deepEqual(nlu.detectIntent('எனக்கு ரேஷன் கார்டு வேணும்', FORMS), { formId: 'ration', issue: null });
  assert.equal(nlu.detectIntent('மூணு நாளா தண்ணி வரலை', FORMS).issue, 'water');
  assert.equal(nlu.detectIntent('రోడ్డు మీద పెద్ద గుంత ఉంది', FORMS).issue, 'road');
  assert.equal(nlu.detectIntent('পাড়ায় খুব ময়লা জমেছে', FORMS).issue, 'garbage');
  assert.equal(nlu.detectIntent('मला रेशन कार्ड काढायचे आहे', FORMS).formId, 'ration');
  assert.equal(nlu.detectIntent('गल्लीत गटार तुंबले आहे', FORMS).issue, 'drainage');
  assert.equal(nlu.detectIntent('हमार गली में पानी नइखे आवत', FORMS).issue, 'water'); // Bhojpuri
});

test('amounts in the new languages', () => {
  assert.equal(nlu.parseAmount('பத்தாயிரம்'), 10000);
  assert.equal(nlu.parseAmount('பன்னிரண்டு ஆயிரம்'), 12000);
  assert.equal(nlu.parseAmount('పది వేలు'), 10000);
  assert.equal(nlu.parseAmount('పన్నెండు వేలు'), 12000);
  assert.equal(nlu.parseAmount('দশ হাজার টাকা'), 10000);
  assert.equal(nlu.parseAmount('দেড় লাখ'), 150000);
  assert.equal(nlu.parseAmount('दहा हजार'), 10000);
  assert.equal(nlu.parseAmount('बारा हजार पाचशे'), 12000); // fused "पाचशे" is not split; whole thousands still parsed
});

test('digits, yes/no and durations in the new languages', () => {
  assert.equal(nlu.parseDigits('ஒன்பது எட்டு நாலு ஐந்து'), '9845');
  assert.equal(nlu.parseDigits('తొమ్మిది ఎనిమిది నాలుగు ఐదు'), '9845');
  assert.equal(nlu.parseDigits('নয় আট চার পাঁচ'), '9845');
  assert.equal(nlu.parseDigits('नऊ आठ चार पाच'), '9845');
  assert.equal(nlu.parseDigits('௯௮௪௫'), '9845');
  for (const yes of ['ஆமா', 'సరే', 'হ্যাঁ', 'हो', 'होय']) assert.equal(nlu.parseYesNo(yes), true, yes);
  for (const no of ['இல்லை', 'కాదు', 'না', 'नाही']) assert.equal(nlu.parseYesNo(no), false, no);
  assert.equal(nlu.parseYesNo('ঠিক না'), false);
  assert.equal(nlu.parseDuration('மூணு நாளா'), 3);
  assert.equal(nlu.parseDuration('ஒரு வாரமா'), 7);
  assert.equal(nlu.parseDuration('మూడు రోజులుగా'), 3);
  assert.equal(nlu.parseDuration('তিন দিন ধরে'), 3);
  assert.equal(nlu.parseDuration('तीन दिवसांपासून'), 3);
  assert.equal(nlu.parseDuration('एका आठवड्यापासून'), 7);
  assert.equal(nlu.parseDuration('naalu naala'), 4);
});

test('family members in the new languages', () => {
  assert.equal(nlu.parseFamily('அஞ்சு பேர்: நான், மனைவி, ரெண்டு பிள்ளைகள், அம்மா').count, 5);
  assert.deepEqual(nlu.parseFamily('ఐదుగురు: నేను, భార్య, ఇద్దరు పిల్లలు, అమ్మ'), {
    count: 5, members: ['self', 'spouse', 'child', 'child', 'mother'],
  });
  assert.equal(nlu.parseFamily('পাঁচ জন: আমি, স্ত্রী, দুই ছেলেমেয়ে আর মা').count, 5);
  assert.equal(nlu.parseFamily('पाच जण: मी, बायको, दोन मुले आणि आई').count, 5);
});

test('names and corrections in the new languages', () => {
  assert.equal(nlu.parseName('என் பெயர் லட்சுமி'), 'லட்சுமி');
  assert.equal(nlu.parseName('నా పేరు రమేష్'), 'రమేష్');
  assert.equal(nlu.parseName('আমার নাম রিয়া দাস'), 'রিয়া দাস');
  assert.equal(nlu.parseName('माझे नाव सुनील पाटील आहे'), 'सुनील पाटील');
  assert.deepEqual(nlu.detectCorrection('இல்லை, வருமானம் பன்னிரண்டாயிரம்', FORMS.ration), { fieldId: 'monthly_income', rest: 'பன்னிரண்டாயிரம்' });
  assert.equal(nlu.detectCorrection('ঠিকানা ভুল', FORMS.ration).fieldId, 'address');
  assert.equal(nlu.detectCorrection('उत्पन्न बारा हजार आहे', FORMS.ration).fieldId, 'monthly_income');
});

test('durations read naturally in every language', () => {
  const f = getField('complaint', 'duration_days');
  assert.equal(formatValue(f, 3, 'ta'), '3 நாட்களாக');
  assert.equal(formatValue(f, 7, 'te'), '1 వారాలుగా');
  assert.equal(formatValue(f, 3, 'bn'), '3 দিন ধরে');
  assert.equal(formatValue(f, 3, 'mr'), '3 दिवसांपासून');
});

test('saying a language name switches language, in any script', () => {
  assert.equal(nlu.detectLanguageRequest('Hindi'), 'hi');
  assert.equal(nlu.detectLanguageRequest('हिंदी में बोलो'), 'hi');
  assert.equal(nlu.detectLanguageRequest('హిందీ'), 'hi'); // Hindi heard by a Telugu recogniser
  assert.equal(nlu.detectLanguageRequest('तेलुगु'), 'te');
  assert.equal(nlu.detectLanguageRequest('speak in English'), 'en');
  assert.equal(nlu.detectLanguageRequest('ಕನ್ನಡ'), 'kn');
  assert.equal(nlu.detectLanguageRequest('மேரா நாம் Hindi wala lamba sentence hai jo naam ke baare mein hai'), null);
  assert.equal(nlu.detectLanguageRequest('mujhe ration card chahiye'), null);
});

test('pension form: intent in every language, age parsing and range', () => {
  for (const said of ['mujhe pension chahiye', 'मुझे बुढ़ापा पेंशन चाहिए', 'ನನಗೆ ಪಿಂಚಣಿ ಬೇಕು', 'எனக்கு ஓய்வூதியம் வேணும்',
    'నాకు పింఛన్ కావాలి', 'আমার বার্ধক্য ভাতা চাই', 'मला निवृत्तीवेतन हवे आहे']) {
    assert.equal(nlu.detectIntent(said, FORMS).formId, 'pension', said);
  }
  const age = getField('pension', 'age');
  assert.equal(nlu.parseField(age, 'meri umar 68 saal hai').value, 68);
  assert.equal(nlu.parseField(age, 'sixty eight').value, 68);
  assert.equal(nlu.parseField(age, '250').reason, 'out_of_range');
  assert.equal(formatValue(age, 68, 'hi'), '68 साल');
  assert.equal(formatValue(age, 68, 'ta'), '68 வயது');
  // pension reuses ration fields, so their translations are shared
  assert.equal(getField('pension', 'monthly_income'), getField('ration', 'monthly_income'));
});
