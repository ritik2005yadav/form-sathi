import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as nlu from '../shared/nlu.js';
import { FORMS, getField } from '../shared/forms.js';
import { formatValue } from '../shared/format.js';

test('amounts in Hindi, Kannada and English', () => {
  assert.equal(nlu.parseAmount('mahine ka das hazaar kama leta hoon'), 10000);
  assert.equal(nlu.parseAmount('बारह हज़ार पाँच सौ'), 12500);
  assert.equal(nlu.parseAmount('hattu saavira'), 10000);
  assert.equal(nlu.parseAmount('ಹನ್ನೆರಡು ಸಾವಿರ'), 12000);
  assert.equal(nlu.parseAmount('dedh lakh'), 150000);
  assert.equal(nlu.parseAmount('Rs 12,000 per month'), 12000);
  assert.equal(nlu.parseAmount('twelve thousand'), 12000);
  assert.equal(nlu.parseAmount('pata nahi'), null);
});

test('digits spoken one by one', () => {
  assert.equal(nlu.parseDigits('nau aath chaar paanch shunya ek do teen chaar paanch'), '9845012345');
  assert.equal(nlu.parseDigits('98450 12345'), '9845012345');
  assert.equal(nlu.parseDigits('nine eight double four'), '9844');
  assert.equal(nlu.parseDigits('ಒಂಬತ್ತು ಎಂಟು ನಾಲ್ಕು'), '984');
  assert.equal(nlu.parseDigits('९८४५०'), '98450');
});

test('yes / no including tag questions and negated agreement', () => {
  assert.equal(nlu.parseYesNo('haan'), true);
  assert.equal(nlu.parseYesNo('हाँ सही है'), true);
  assert.equal(nlu.parseYesNo('ಹೌದು'), true);
  assert.equal(nlu.parseYesNo('nahi'), false);
  assert.equal(nlu.parseYesNo('haan na'), true);
  assert.equal(nlu.parseYesNo('sahi nahi hai'), false);
  assert.equal(nlu.parseYesNo('pata nahi'), null);
  assert.equal(nlu.parseYesNo('something else'), null);
});

test('durations', () => {
  assert.equal(nlu.parseDuration('teen din se paani nahi aa raha'), 3);
  assert.equal(nlu.parseDuration('ek hafte se'), 7);
  assert.equal(nlu.parseDuration('ಮೂರು ದಿನದಿಂದ'), 3);
  assert.equal(nlu.parseDuration('two months'), 60);
  assert.equal(nlu.parseDuration('kal se'), 1);
  assert.equal(nlu.parseDuration('hafte se'), 7);
});

test('family members', () => {
  assert.deepEqual(nlu.parseFamily('Paanch log: main, biwi, do bachche aur maa'), {
    count: 5, members: ['self', 'spouse', 'child', 'child', 'mother'],
  });
  assert.equal(nlu.parseFamily('ಐದು ಜನ: ನಾನು, ಹೆಂಡತಿ, ಇಬ್ಬರು ಮಕ್ಕಳು, ಅಮ್ಮ').count, 5);
  assert.equal(nlu.parseFamily('me, my wife and my mother').count, 3);
  assert.equal(nlu.parseFamily('घर में चार लोग').count, 4);
});

test('intent and issue detection', () => {
  assert.deepEqual(nlu.detectIntent('Mujhe ration card banwana hai', FORMS), { formId: 'ration', issue: null });
  assert.deepEqual(nlu.detectIntent('Road pe bada gaddha hai', FORMS), { formId: 'complaint', issue: 'road' });
  assert.equal(nlu.detectIntent('teen din se paani nahi aa raha', FORMS).issue, 'water');
  assert.equal(nlu.detectIntent('ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿ ಇದೆ', FORMS).issue, 'road');
  assert.equal(nlu.detectIntent('street light kharab hai', FORMS).issue, 'streetlight');
  assert.equal(nlu.detectIntent('hello', FORMS).formId, null);
});

test('names strip filler words', () => {
  assert.equal(nlu.parseName('mera naam ramesh kumar hai'), 'Ramesh Kumar');
  assert.equal(nlu.parseName('मेरा नाम रमेश कुमार है'), 'रमेश कुमार');
  assert.equal(nlu.parseName('ನನ್ನ ಹೆಸರು ರಮೇಶ್'), 'ರಮೇಶ್');
});

test('language detection from script and cue words', () => {
  assert.equal(nlu.detectLanguage('ರಸ್ತೆಯಲ್ಲಿ ಗುಂಡಿ ಇದೆ'), 'kn');
  assert.equal(nlu.detectLanguage('सड़क पर गड्ढा है'), 'hi');
  assert.equal(nlu.detectLanguage('nanna hesaru ramesh, road alli gundi ide'), 'kn');
  assert.equal(nlu.detectLanguage('mera naam ramesh hai'), 'hi');
  assert.equal(nlu.detectLanguage('ok'), null);
});

test('corrections during read-back', () => {
  const form = FORMS.ration;
  assert.deepEqual(nlu.detectCorrection('nahi, income baarah hazaar hai', form), { fieldId: 'monthly_income', rest: 'baarah hazaar' });
  assert.equal(nlu.detectCorrection('pita ka naam Suresh hai', form).fieldId, 'guardian_name');
  assert.equal(nlu.detectCorrection('aadhaar number galat hai', form).fieldId, 'aadhaar');
});

test('status queries and reference numbers', () => {
  assert.equal(nlu.extractRef('mera form FS-2026-00123 kahan tak pahuncha'), 'FS-2026-00123');
  assert.equal(nlu.extractRef('do shunya do chhe shunya shunya ek do teen'), 'FS-2026-00123');
  assert.equal(nlu.detectStatusQuery('Mera form kahan tak pahuncha?'), true);
});

test('parseField validates digit length', () => {
  const phone = getField('ration', 'phone');
  assert.deepEqual(nlu.parseField(phone, '98450 1234'), { ok: false, reason: 'digits_len', got: 9 });
  assert.equal(nlu.parseField(phone, '98450 12345').value, '9845012345');
});

test('formatting for screen and speech', () => {
  assert.equal(formatValue(getField('ration', 'monthly_income'), 10000, 'en'), '₹10,000');
  assert.equal(formatValue(getField('ration', 'phone'), '9845012345', 'hi', 'speech'), '9 8 4 5 0, 1 2 3 4 5');
  assert.equal(formatValue(getField('ration', 'aadhaar'), 'XXXX-XXXX-1234', 'en'), 'XXXX-XXXX-1234');
  assert.equal(formatValue(getField('complaint', 'duration_days'), 7, 'en'), '1 week');
  assert.equal(formatValue(getField('complaint', 'duration_days'), 3, 'hi'), '3 दिन से');
  assert.equal(formatValue(getField('complaint', 'duration_days'), 3, 'kn'), '3 ದಿನದಿಂದ');
  assert.equal(
    formatValue(getField('ration', 'family'), { count: 5, members: ['self', 'spouse', 'child', 'child', 'mother'] }, 'en'),
    '5 people (self, spouse, 2 children, mother)',
  );
});
