// Fictional sample applications so the officer dashboard isn't empty on first start.
// Disable with SEED_DEMO=false.
const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString();

const SAMPLES = [
  {
    formId: 'complaint', lang: 'kn', status: 'in_review', createdAt: daysAgo(3),
    values: { issue_type: 'road', description: 'ರಸ್ತೆಯಲ್ಲಿ ದೊಡ್ಡ ಗುಂಡಿ ಇದೆ, ಬೈಕ್ ಬೀಳುತ್ತಿವೆ', location: 'Indiranagar 2nd cross', duration_days: 7, name: 'ಲಕ್ಷ್ಮಿ', phone: '9000000011' },
    context: { place: 'Bengaluru, Karnataka', district: 'Bengaluru Urban', state: 'Karnataka' },
    department: 'Roads & Infrastructure Department',
  },
  {
    formId: 'complaint', lang: 'en', status: 'submitted', createdAt: daysAgo(2),
    values: { issue_type: 'road', description: 'Big pothole near the bus stop', location: 'Indiranagar 2nd Cross', landmark: 'Bus stop', duration_days: 5, name: 'Arjun Rao', phone: '9000000012' },
    context: { place: 'Bengaluru, Karnataka', district: 'Bengaluru Urban', state: 'Karnataka' },
    department: 'Roads & Infrastructure Department',
  },
  {
    formId: 'complaint', lang: 'hi', status: 'submitted', createdAt: daysAgo(1),
    values: { issue_type: 'water', description: 'तीन दिन से पानी नहीं आ रहा', location: 'गोमती नगर, सेक्टर 4', duration_days: 3, name: 'सुनीता देवी', phone: '9000000013' },
    context: { place: 'Lucknow, Uttar Pradesh', district: 'Lucknow', state: 'Uttar Pradesh' },
    department: 'Water Supply Board',
  },
  {
    formId: 'ration', lang: 'hi', status: 'submitted', createdAt: daysAgo(1),
    values: { applicant_name: 'रमेश कुमार', guardian_name: 'मोहन लाल', address: 'मकान 12, अलीगंज, लखनऊ', family: { count: 5, members: ['self', 'spouse', 'child', 'child', 'mother'] }, monthly_income: 10000, aadhaar: 'XXXX-XXXX-4821', phone: '9000000014' },
    context: { place: 'Lucknow, Uttar Pradesh', district: 'Lucknow', state: 'Uttar Pradesh' },
    department: 'Food & Civil Supplies Department',
  },
  {
    formId: 'ration', lang: 'kn', status: 'resolved', createdAt: daysAgo(9),
    values: { applicant_name: 'ಮಂಜುನಾಥ್', guardian_name: 'ಶಿವಣ್ಣ', address: 'ಮನೆ 45, ಜಯನಗರ', family: { count: 3, members: ['self', 'spouse', 'child'] }, monthly_income: 8000, phone: '9000000015' },
    flags: { aadhaar: 'operator' },
    context: { place: 'Mysuru, Karnataka', district: 'Mysuru', state: 'Karnataka' },
    department: 'Food & Civil Supplies Department',
  },
  {
    formId: 'complaint', lang: 'ta', status: 'submitted', createdAt: daysAgo(0.5),
    values: { issue_type: 'water', description: 'மூணு நாளா தண்ணி வரலை', location: 'அண்ணா நகர், மதுரை', duration_days: 3, name: 'மீனாட்சி', phone: '9000000016' },
    context: { place: 'Madurai, Tamil Nadu', district: 'Madurai', state: 'Tamil Nadu' },
    department: 'Water Supply Board',
  },
  {
    formId: 'ration', lang: 'bn', status: 'in_review', createdAt: daysAgo(4),
    values: { applicant_name: 'রিয়া দাস', guardian_name: 'সুবীর দাস', address: 'বাড়ি ৭, বেহালা', family: { count: 4, members: ['self', 'spouse', 'child', 'mother'] }, monthly_income: 9000, aadhaar: 'XXXX-XXXX-7310', phone: '9000000017' },
    context: { place: 'Kolkata, West Bengal', district: 'Kolkata', state: 'West Bengal' },
    department: 'Food & Civil Supplies Department',
  },
];

SAMPLES.push({
  formId: 'pension', lang: 'hi', status: 'submitted', createdAt: daysAgo(2),
  values: { applicant_name: 'कमला देवी', age: 71, guardian_name: 'स्व. रामप्रसाद', address: 'गाँव बिहटा, पटना', monthly_income: 3000, phone: '9000000018' },
  flags: { aadhaar: 'operator' },
  context: { place: 'Patna, Bihar', district: 'Patna', state: 'Bihar' },
  department: 'Social Welfare Department',
});

// Plausible conversation stats so the dashboard's impact numbers aren't empty on first start.
const SAMPLE_META = [[142, 1, 9, 0, 1], [118, 0, 8, 1, 0], [165, 2, 9, 0, 2], [201, 3, 10, 1, 1], [97, 0, 7, 0, 1], [133, 1, 8, 0, 1], [176, 2, 9, 1, 2], [188, 2, 10, 0, 3]];

export async function seedDemo(store) {
  for (const [i, s] of SAMPLES.entries()) {
    const [durationSec, retries, voice, text, tap] = SAMPLE_META[i % SAMPLE_META.length];
    await store.add({
      ref: store.newRef(), flags: {}, demo: true,
      history: [{ status: 'submitted', at: s.createdAt }, ...(s.status !== 'submitted' ? [{ status: s.status, at: s.createdAt }] : [])],
      meta: { durationSec, retries, inputs: { voice, text, tap } },
      ...s,
    });
  }
}
