// Words that identify forms, options and fields in the added languages
// (Tamil, Telugu, Bengali, Marathi, plus Bhojpuri words understood through Hindi).
// Both native script and the romanised forms a speech recogniser may produce.
export default {
  formKeywords: {
    complaint: ['புகார்', 'pugar', 'pugaar', 'ఫిర్యాదు', 'phiryadu', 'firyadu', 'অভিযোগ', 'obhijog', 'abhijog',
      'तक्रार', 'takrar', 'সমস্যা', 'பிரச்சனை', 'prachanai', 'సమస్య', 'samasya'],
    ration: ['ரேஷன்', 'ரேசன்', 'குடும்ப அட்டை', 'kudumba attai', 'రేషన్', 'రేషన్ కార్డు', 'রেশন', 'রেশন কার্ড',
      'रेशन', 'रेशनकार्ड'],
  },
  options: {
    streetlight: ['தெரு விளக்கு', 'theru vilakku', 'వీధి దీపం', 'veedhi deepam', 'রাস্তার আলো', 'স্ট্রিট লাইট',
      'रस्त्यावरील दिवा', 'स्ट्रीट लाईट'],
    road: ['சாலை', 'saalai', 'ரோடு', 'குழி', 'kuzhi', 'பள்ளம்', 'pallam', 'రోడ్డు', 'roddu', 'గుంత', 'గుంతలు', 'gunta',
      'রাস্তা', 'rasta', 'গর্ত', 'gorto', 'রাস্তায়', 'रस्ता', 'रस्त्यावर', 'खड्डा', 'खड्डे', 'khadda'],
    water: ['தண்ணீர்', 'தண்ணி', 'thanni', 'thanneer', 'నీళ్ళు', 'నీళ్లు', 'నీరు', 'neellu', 'জল', 'jol', 'পানি',
      'पाणी', 'नळ'],
    electricity: ['மின்சாரம்', 'minsaram', 'கரண்ட்', 'కరెంటు', 'కరెంట్', 'విద్యుత్', 'বিদ্যুৎ', 'কারেন্ট', 'লাইট',
      'वीज', 'लाईट', 'veej'],
    garbage: ['குப்பை', 'kuppai', 'చెత్త', 'chetta', 'আবর্জনা', 'ময়লা', 'moyla', 'কচরা', 'कचरा', 'कचऱ्याचा'],
    drainage: ['சாக்கடை', 'saakkadai', 'வடிகால்', 'డ్రైనేజీ', 'మురుగు', 'নর্দমা', 'ড্রেন', 'নালা', 'गटार', 'gatar'],
    other: ['மற்றவை', 'ఇతర', 'অন্যান্য', 'इतर'],
  },
  aliases: {
    issue_type: ['வகை', 'రకం', 'ধরন', 'प्रकार'],
    description: ['விவரம்', 'వివరాలు', 'বিবরণ', 'तपशील'],
    location: ['இடம்', 'చోటు', 'ప్రదేశం', 'জায়গা', 'ঠিকানা', 'ठिकाण', 'जागा'],
    landmark: ['அடையாளம்', 'గుర్తు', 'চেনার', 'ओळखीची'],
    duration_days: ['எத்தனை நாளா', 'ఎన్ని రోజులు', 'কবে থেকে', 'कधीपासून'],
    name: ['பெயர்', 'peyar', 'పేరు', 'peru', 'নাম', 'naam', 'नाव', 'naav'],
    applicant_name: ['பெயர்', 'peyar', 'పేరు', 'peru', 'নাম', 'नाव', 'naav'],
    guardian_name: ['அப்பா', 'கணவர்', 'తండ్రి', 'భర్త', 'বাবা', 'স্বামী', 'वडील', 'पती', 'नवरा', 'babuji'],
    address: ['முகவரி', 'mugavari', 'చిరునామా', 'ঠিকানা', 'thikana', 'पत्ता', 'patta'],
    family: ['குடும்பம்', 'కుటుంబం', 'পরিবার', 'कुटुंब', 'परिवार'],
    monthly_income: ['வருமானம்', 'varumanam', 'சம்பளம்', 'ఆదాయం', 'aadayam', 'జీతం', 'আয়', 'রোজগার', 'उत्पन्न', 'utpanna'],
    aadhaar: ['ஆதார்', 'ఆధార్', 'আধার', 'आधार'],
    phone: ['போன்', 'மொபைல்', 'ఫోన్', 'మొబైల్', 'ফোন', 'মোবাইল', 'फोन', 'मोबाइल', 'मोबाईल'],
  },
};
