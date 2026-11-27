import { LanguageCode } from './types';

export interface LanguageConfig {
  code: LanguageCode;
  label: string;
  shortLabel: string;
  speechLocale: string;
}

export const LANGUAGES: LanguageConfig[] = [
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिन्दी / EN', speechLocale: 'hi-IN' },
  { code: 'te', label: 'తెలుగు', shortLabel: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'ta', label: 'தமிழ்', shortLabel: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'mr', label: 'मराठी', shortLabel: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'en', label: 'EN', shortLabel: 'EN', speechLocale: 'en-IN' },
];

export const UI_STRINGS: Record<LanguageCode, {
  greeting: string;
  shopOwner: string;
  dailySales: string;
  received: string;
  outstanding: string;
  dueToday: string;
  quickActions: string;
  customerAccounts: string;
  tripExpenses: string;
  qrBills: string;
  recentTransactions: string;
  navHome: string;
  navAccounts: string;
  navExpenses: string;
  navQR: string;
  speakLabel: string;
  synced: string;
  pendingSync: string;
  offlineMode: string;
  newVoiceBill: string;
  confirmSave: string;
  tapToSpeak: string;
  listening: string;
  searchCustomers: string;
  totalUdhaar: string;
  collected: string;
  recordPayment: string;
  voiceAdd: string;
  tripSummary: string;
  shareFleetOwner: string;
  scanQR: string;
  myBillQR: string;
  payViaUPI: string;
  shareWhatsApp: string;
  copyLink: string;
}> = {
  hi: {
    greeting: 'नमस्ते,',
    shopOwner: 'शर्मा जी',
    dailySales: 'आज की बिक्री',
    received: 'प्राप्त भुगतान',
    outstanding: 'कुल उधार',
    dueToday: 'आज बकाया',
    quickActions: 'त्वरित कार्य',
    customerAccounts: 'ग्राहक खाता',
    tripExpenses: 'ट्रिप खर्च',
    qrBills: 'QR बिल',
    recentTransactions: 'हाल के लेन-देन',
    navHome: 'होम',
    navAccounts: 'खाता',
    navExpenses: 'खर्च',
    navQR: 'QR',
    speakLabel: 'बोलें',
    synced: 'Synced',
    pendingSync: 'Pending Sync',
    offlineMode: 'Offline Mode',
    newVoiceBill: 'नया वॉइस बिल',
    confirmSave: 'पुष्टि करें और सेव करें',
    tapToSpeak: 'बोलने के लिए टैप करें',
    listening: 'सुन रहे हैं...',
    searchCustomers: 'ग्राहक खोजें या बोलें...',
    totalUdhaar: 'कुल उधार',
    collected: 'प्राप्त',
    recordPayment: 'भुगतान दर्ज करें',
    voiceAdd: 'वॉइस से जोड़ें',
    tripSummary: 'ट्रिप सारांश',
    shareFleetOwner: 'फ्लीट मालिक को WhatsApp करें',
    scanQR: 'QR स्कैन करें',
    myBillQR: 'मेरा बिल QR',
    payViaUPI: 'UPI से भुगतान करें',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    copyLink: 'लिंक कॉपी करें',
  },
  te: {
    greeting: 'నమస్తే,',
    shopOwner: 'శర్మ గారు',
    dailySales: 'నేటి అమ్మకాలు',
    received: 'వచ్చిన మొత్తం',
    outstanding: 'బాకీ మొత్తం',
    dueToday: 'ఈరోజు బాకీ',
    quickActions: 'త్వరిత చర్యలు',
    customerAccounts: 'ఖాతాదారులు',
    tripExpenses: 'ట్రిప్ ఖర్చులు',
    qrBills: 'QR బిల్లులు',
    recentTransactions: 'ఇటీవలి లావాదేవీలు',
    navHome: 'హోమ్',
    navAccounts: 'ఖాతాలు',
    navExpenses: 'ఖర్చులు',
    navQR: 'QR',
    speakLabel: 'మాట్లాడండి',
    synced: 'Synced',
    pendingSync: 'Pending Sync',
    offlineMode: 'Offline Mode',
    newVoiceBill: 'కొత్త వాయిస్ బిల్',
    confirmSave: 'నిర్ధారించి సేవ్ చేయండి',
    tapToSpeak: 'మాట్లాడటానికి నొక్కండి',
    listening: 'వింటున్నాము...',
    searchCustomers: 'కస్టమర్‌ను వెతకండి...',
    totalUdhaar: 'మొత్తం బాకీ',
    collected: 'వసూలు',
    recordPayment: 'చెల్లింపు నమోదు',
    voiceAdd: 'వాయిస్ యాడ్',
    tripSummary: 'ట్రిప్ సారాంశం',
    shareFleetOwner: 'ఫ్లీట్ ఓనర్‌కు WhatsApp చేయండి',
    scanQR: 'QR స్కాన్',
    myBillQR: 'నా బిల్ QR',
    payViaUPI: 'UPI ద్వారా చెల్లించండి',
    shareWhatsApp: 'WhatsApp లో షేర్',
    copyLink: 'లింక్ కాపీ',
  },
  ta: {
    greeting: 'வணக்கம்,',
    shopOwner: 'சர்மா ஜி',
    dailySales: 'இன்றைய விற்பனை',
    received: 'பெற்ற தொகை',
    outstanding: 'மொத்த கடன்',
    dueToday: 'இன்று பாக்கி',
    quickActions: 'விரைவு செயல்கள்',
    customerAccounts: 'வாடிக்கையாளர் கணக்கு',
    tripExpenses: 'பயண செலவுகள்',
    qrBills: 'QR பில்கள்',
    recentTransactions: 'சமீபத்திய பரிவர்த்தனைகள்',
    navHome: 'முகப்பு',
    navAccounts: 'கணக்கு',
    navExpenses: 'செலவு',
    navQR: 'QR',
    speakLabel: 'பேசுங்கள்',
    synced: 'Synced',
    pendingSync: 'Pending Sync',
    offlineMode: 'Offline Mode',
    newVoiceBill: 'புதிய குரல் பில்',
    confirmSave: 'உறுதி செய்து சேமி',
    tapToSpeak: 'பேச தட்டவும்',
    listening: 'கேட்கிறது...',
    searchCustomers: 'வாடிக்கையாளரைத் தேடு...',
    totalUdhaar: 'மொத்த பாக்கி',
    collected: 'வசூல்',
    recordPayment: 'பணம் பதிவு செய்',
    voiceAdd: 'குரல் சேர்',
    tripSummary: 'பயணச் சுருக்கம்',
    shareFleetOwner: 'WhatsApp-இல் பகிரவும்',
    scanQR: 'QR ஸ்கேன்',
    myBillQR: 'என் பில் QR',
    payViaUPI: 'UPI மூலம் செலுத்து',
    shareWhatsApp: 'WhatsApp பகிர்',
    copyLink: 'இணைப்பு நகல்',
  },
  mr: {
    greeting: 'नमस्कार,',
    shopOwner: 'शर्मा जी',
    dailySales: 'आजची विक्री',
    received: 'मिळालेले पैसे',
    outstanding: 'एकूण उधार',
    dueToday: 'आज देणे',
    quickActions: 'त्वरित कृती',
    customerAccounts: 'ग्राहक खाते',
    tripExpenses: 'ट्रिप खर्च',
    qrBills: 'QR बिले',
    recentTransactions: 'अलीकडील व्यवहार',
    navHome: 'होम',
    navAccounts: 'खाते',
    navExpenses: 'खर्च',
    navQR: 'QR',
    speakLabel: 'बोला',
    synced: 'Synced',
    pendingSync: 'Pending Sync',
    offlineMode: 'Offline Mode',
    newVoiceBill: 'नवीन व्हॉइस बिल',
    confirmSave: 'निश्चित करा आणि सेव्ह करा',
    tapToSpeak: 'बोलण्यासाठी टॅप करा',
    listening: 'ऐकत आहे...',
    searchCustomers: 'ग्राहक शोधा किंवा बोला...',
    totalUdhaar: 'एकूण उधार',
    collected: 'वसूल',
    recordPayment: 'पेमेंट नोंदवा',
    voiceAdd: 'व्हॉइस जोडा',
    tripSummary: 'ट्रिप सारांश',
    shareFleetOwner: 'मालकाला WhatsApp करा',
    scanQR: 'QR स्कॅन करा',
    myBillQR: 'माझे बिल QR',
    payViaUPI: 'UPI ने भरा',
    shareWhatsApp: 'WhatsApp वर शेअर करा',
    copyLink: 'लिंक कॉपी करा',
  },
  en: {
    greeting: 'Namaste,',
    shopOwner: 'Sharma Ji',
    dailySales: 'Daily Sales',
    received: 'Received',
    outstanding: 'Outstanding',
    dueToday: 'Due Today',
    quickActions: 'Quick Actions',
    customerAccounts: 'Customer Accounts',
    tripExpenses: 'Trip Expenses',
    qrBills: 'QR Bills',
    recentTransactions: 'Recent Transactions',
    navHome: 'Home',
    navAccounts: 'Accounts',
    navExpenses: 'Expenses',
    navQR: 'QR',
    speakLabel: 'Speak / बोलें',
    synced: 'Synced',
    pendingSync: 'Pending Sync',
    offlineMode: 'Offline Mode',
    newVoiceBill: 'New Voice Bill',
    confirmSave: 'Confirm & Save',
    tapToSpeak: 'Tap to Speak',
    listening: 'Listening...',
    searchCustomers: 'Search or speak name...',
    totalUdhaar: 'Total Udhaar',
    collected: 'Collected',
    recordPayment: 'Record Payment',
    voiceAdd: 'Voice Add',
    tripSummary: 'Trip Summary',
    shareFleetOwner: 'Share with Fleet Owner',
    scanQR: 'Scan QR',
    myBillQR: 'My Bill QR',
    payViaUPI: 'Pay via UPI',
    shareWhatsApp: 'Share on WhatsApp',
    copyLink: 'Copy Link',
  },
};
