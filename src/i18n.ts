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
  syncedBanner: string;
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
  personaKirana: string;
  personaDriver: string;
  personaBuyer: string;
  drawerCheckTitle: string;
  cashInDrawer: string;
  upiReceived: string;
  udhaarDue: string;
  shareHisaab: string;
  voiceBillBtn: string;
  khataBtn: string;
  addItemsBtn: string;
  waBotBtn: string;
  shopKhataBills: string;
  openKhata: string;
  badgeUdhaar: string;
  badgePaid: string;
  badgeDue: string;
  loginLabel: string;
  outstandingDebtLabel: string;
  txHistoryLabel: string;
  activeTripLabel: string;
  speakStopExpense: string;
  tripTotalLabel: string;
  dieselLabel: string;
  tollsRepairLabel: string;
  highwayPadLabel: string;
  highwayReceiptsLabel: string;
  buyerHeroLabel: string;
  scanShopQR: string;
  speakItems: string;
  buyingForLabel: string;
  forwardBill: string;
  editPayUPI: string;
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
    synced: 'सिंक हो गया',
    syncedBanner: 'सिंक हो गया • सभी रिकॉर्ड अपडेट हैं',
    pendingSync: 'सिंक बाकी',
    offlineMode: 'ऑफ़लाइन मोड',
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
    shareFleetOwner: 'मालिक को WhatsApp करें',
    scanQR: 'QR स्कैन करें',
    myBillQR: 'मेरा बिल QR',
    payViaUPI: 'UPI से भुगतान करें',
    shareWhatsApp: 'WhatsApp पर शेयर करें',
    copyLink: 'लिंक कॉपी करें',
    personaKirana: 'किराना',
    personaDriver: 'ड्राइवर',
    personaBuyer: 'खरीदार',
    drawerCheckTitle: 'आज का दुकान हिसाब • गल्ला चेक',
    cashInDrawer: 'गल्ले में नकद',
    upiReceived: 'UPI प्राप्त',
    udhaarDue: 'उधार बकाया',
    shareHisaab: 'हिसाब शेयर करें',
    voiceBillBtn: 'वॉइस बिल',
    khataBtn: 'खाता',
    addItemsBtn: 'सामान जोड़ें',
    waBotBtn: 'WA बॉट',
    shopKhataBills: 'दुकान खाता और बिल',
    openKhata: 'खाता खोलें',
    badgeUdhaar: 'उधार',
    badgePaid: 'भुगतान',
    badgeDue: 'बाकी',
    loginLabel: 'लॉगिन',
    outstandingDebtLabel: 'बकाया राशि:',
    txHistoryLabel: 'लेन-देन इतिहास',
    activeTripLabel: 'सक्रिय हाईवे ट्रिप',
    speakStopExpense: 'रुकने का खर्च बोलें (हैंड्स-फ़्री)',
    tripTotalLabel: 'कुल ट्रिप',
    dieselLabel: 'डीज़ल',
    tollsRepairLabel: 'टोल और मरम्मत',
    highwayPadLabel: 'हाईवे खर्च पैड (टैप करें)',
    highwayReceiptsLabel: 'हाईवे स्टॉप रसीदें',
    buyerHeroLabel: 'QR स्कैन करें और UPI भुगतान के लिए बिल भेजें',
    scanShopQR: 'दुकान QR स्कैन करें',
    speakItems: 'सामान बोलें',
    buyingForLabel: 'किसके लिए खरीद रहे हैं:',
    forwardBill: 'बिल भेजें',
    editPayUPI: 'बदलें / UPI भरें',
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
    synced: 'సింక్ అయింది',
    syncedBanner: 'సింక్ అయింది • అన్ని వివరాలు తాజాగా ఉన్నాయి',
    pendingSync: 'సింక్ పెండింగ్',
    offlineMode: 'ఆఫ్‌లైన్ మోడ్',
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
    shareFleetOwner: 'ఓనర్‌కు WhatsApp చేయండి',
    scanQR: 'QR స్కాన్',
    myBillQR: 'నా బిల్ QR',
    payViaUPI: 'UPI ద్వారా చెల్లించండి',
    shareWhatsApp: 'WhatsApp లో షేర్',
    copyLink: 'లింక్ కాపీ',
    personaKirana: 'కిరాణా',
    personaDriver: 'డ్రైవర్',
    personaBuyer: 'కొనుగోలుదారు',
    drawerCheckTitle: 'నేటి దుకాణం లెక్క • క్యాష్ చెక్',
    cashInDrawer: 'డ్రాయర్‌లో నగదు',
    upiReceived: 'UPI ద్వారా',
    udhaarDue: 'బాకీ ఉన్నది',
    shareHisaab: 'లెక్క షేర్ చేయండి',
    voiceBillBtn: 'వాయిస్ బిల్',
    khataBtn: 'ఖాతా',
    addItemsBtn: 'వస్తువులు చేర్చు',
    waBotBtn: 'WA బాట్',
    shopKhataBills: 'దుకాణం ఖాతా & బిల్లులు',
    openKhata: 'ఖాతా తెరవండి',
    badgeUdhaar: 'బాకీ',
    badgePaid: 'చెల్లించారు',
    badgeDue: 'బాకీ',
    loginLabel: 'లాగిన్',
    outstandingDebtLabel: 'బాకీ మొత్తం:',
    txHistoryLabel: 'లావాదేవీల చరిత్ర',
    activeTripLabel: 'ప్రస్తుత హైవే ట్రిప్',
    speakStopExpense: 'ఖర్చును మాట్లాడండి (హ్యాండ్స్-ఫ్రీ)',
    tripTotalLabel: 'మొత్తం ట్రిప్',
    dieselLabel: 'డీజిల్',
    tollsRepairLabel: 'టోల్ & రిపేర్',
    highwayPadLabel: 'హైవే ఖర్చు ప్యాడ్',
    highwayReceiptsLabel: 'హైవే స్టాప్ రసీదులు',
    buyerHeroLabel: 'షాప్ QR స్కాన్ చేసి UPI బిల్ పంపండి',
    scanShopQR: 'షాప్ QR స్కాన్',
    speakItems: 'వస్తువులు చెప్పండి',
    buyingForLabel: 'ఎవరి కోసం కొంటున్నారు:',
    forwardBill: 'బిల్ పంపండి',
    editPayUPI: 'మార్చు / UPI చెల్లించు',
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
    synced: 'ஒத்திசைக்கப்பட்டது',
    syncedBanner: 'ஒத்திசைக்கப்பட்டது • அனைத்து பதிவுகளும் புதுப்பிப்பு',
    pendingSync: 'நிலுவையில்',
    offlineMode: 'ஆஃப்லைன் நிலை',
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
    personaKirana: 'மளிகை',
    personaDriver: 'ஓட்டுநர்',
    personaBuyer: 'வாங்குபவர்',
    drawerCheckTitle: 'இன்றைய கடை கணக்கு • பணப் பெட்டி',
    cashInDrawer: 'பெட்டியில் பணம்',
    upiReceived: 'UPI வரவு',
    udhaarDue: 'கடன் பாக்கி',
    shareHisaab: 'கணக்கு பகிர்',
    voiceBillBtn: 'குரல் பில்',
    khataBtn: 'கணக்கு',
    addItemsBtn: 'பொருள் சேர்',
    waBotBtn: 'WA பாட்',
    shopKhataBills: 'கடை கணக்கு & பில்கள்',
    openKhata: 'கணக்கு திற',
    badgeUdhaar: 'கடன்',
    badgePaid: 'செலுத்தியது',
    badgeDue: 'பாக்கி',
    loginLabel: 'உள்நுழை',
    outstandingDebtLabel: 'பாக்கி தொகை:',
    txHistoryLabel: 'பரிவர்த்தனை வரலாறு',
    activeTripLabel: 'தற்போதைய நெடுஞ்சாலை பயணம்',
    speakStopExpense: 'செலவைப் பேசுங்கள் (ஹேண்ட்ஸ்-ஃப்ரீ)',
    tripTotalLabel: 'மொத்த பயணம்',
    dieselLabel: 'டீசல்',
    tollsRepairLabel: 'டோல் & பழுது',
    highwayPadLabel: 'நெடுஞ்சாலை செலவுகள்',
    highwayReceiptsLabel: 'பயண நிறுத்த ரசீதுகள்',
    buyerHeroLabel: 'கடை QR ஸ்கேன் செய்து UPI பில் அனுப்பவும்',
    scanShopQR: 'கடை QR ஸ்கேன்',
    speakItems: 'பொருட்களைப் பேசு',
    buyingForLabel: 'யாருக்காக வாங்குகிறீர்கள்:',
    forwardBill: 'பில் அனுப்பு',
    editPayUPI: 'திருத்து / UPI',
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
    synced: 'सिंक झाले',
    syncedBanner: 'सिंक झाले • सर्व नोंदी अद्ययावत आहेत',
    pendingSync: 'सिंक बाकी',
    offlineMode: 'ऑफलाइन मोड',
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
    personaKirana: 'किराणा',
    personaDriver: 'ड्रायव्हर',
    personaBuyer: 'खरेदीदार',
    drawerCheckTitle: 'आजचा दुकान हिशोब • गल्ला तपासणी',
    cashInDrawer: 'गल्ल्यात रोख',
    upiReceived: 'UPI जमा',
    udhaarDue: 'उधार बाकी',
    shareHisaab: 'हिशोब शेअर करा',
    voiceBillBtn: 'व्हॉइस बिल',
    khataBtn: 'खाते',
    addItemsBtn: 'वस्तू जोडा',
    waBotBtn: 'WA बॉट',
    shopKhataBills: 'दुकान खाते आणि बिले',
    openKhata: 'खाते उघडा',
    badgeUdhaar: 'उधार',
    badgePaid: 'जमा',
    badgeDue: 'बाकी',
    loginLabel: 'लॉगिन',
    outstandingDebtLabel: 'बाकी रक्कम:',
    txHistoryLabel: 'व्यवहार इतिहास',
    activeTripLabel: 'सक्रिय महामार्ग ट्रिप',
    speakStopExpense: 'थांब्याचा खर्च बोला (हँड्स-फ्री)',
    tripTotalLabel: 'एकूण ट्रिप',
    dieselLabel: 'डिझेल',
    tollsRepairLabel: 'टोल आणि दुरुस्ती',
    highwayPadLabel: 'महामार्ग खर्च पॅड',
    highwayReceiptsLabel: 'महामार्ग पावती यादी',
    buyerHeroLabel: 'दुकान QR स्कॅन करा आणि UPI बिल पाठवा',
    scanShopQR: 'दुकान QR स्कॅन',
    speakItems: 'वस्तू बोला',
    buyingForLabel: 'कोणासाठी खरेदी करत आहात:',
    forwardBill: 'बिल पाठवा',
    editPayUPI: 'बदला / UPI भरा',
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
    syncedBanner: 'Synced • All records up to date',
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
    personaKirana: 'Kirana',
    personaDriver: 'Driver',
    personaBuyer: 'Buyer',
    drawerCheckTitle: 'Aaj ka Dukaan Hisaab • Drawer Check',
    cashInDrawer: 'Cash in Drawer',
    upiReceived: 'UPI Received',
    udhaarDue: 'Udhaar Due',
    shareHisaab: 'Share Hisaab',
    voiceBillBtn: 'Voice Bill',
    khataBtn: 'Khata',
    addItemsBtn: 'Add Items',
    waBotBtn: 'WA Bot',
    shopKhataBills: 'Shop Khata & Bills',
    openKhata: 'Open Khata',
    badgeUdhaar: 'Udhaar',
    badgePaid: 'Paid',
    badgeDue: 'Due',
    loginLabel: 'Login',
    outstandingDebtLabel: 'Outstanding Debt:',
    txHistoryLabel: 'Transaction History',
    activeTripLabel: 'Active Highway Trip',
    speakStopExpense: 'Speak Stop Expense (Hands-Free)',
    tripTotalLabel: 'Trip Total',
    dieselLabel: 'Diesel',
    tollsRepairLabel: 'Tolls & Repair',
    highwayPadLabel: 'Highway Expense Pad (Tap to Log)',
    highwayReceiptsLabel: 'Highway Stop Receipts',
    buyerHeroLabel: 'Scan Shop QR & Forward Bill for UPI Payment',
    scanShopQR: 'Scan Shop QR',
    speakItems: 'Speak Items',
    buyingForLabel: 'Buying on behalf of:',
    forwardBill: 'Forward Bill',
    editPayUPI: 'Edit / Pay UPI',
  },
};

const DISPLAY_NAME_MAP: Record<string, Partial<Record<LanguageCode, string>>> = {
  'Sunita Aunty': {
    hi: 'सुनीता आंटी',
    te: 'సునీత ఆంటీ',
    ta: 'சுனிதா ஆன்டி',
    mr: 'सुनीता काकू',
  },
  'Rajesh Garage': {
    hi: 'राजेश गैरेज',
    te: 'రాజేష్ గ్యారేజ్',
    ta: 'ராஜேஷ் கேரேஜ்',
    mr: 'राजेश गॅरेज',
  },
  'Meena Tailors': {
    hi: 'मीना टेलर्स',
    te: 'మీనా టైలర్స్',
    ta: 'மீனா டெய்லர்ஸ்',
    mr: 'मीना टेलर्स',
  },
  'Vikram Bakery': {
    hi: 'विक्रम बेकरी',
    te: 'విక్రమ్ బేకరీ',
    ta: 'விக்ரம் பேக்கரி',
    mr: 'विक्रम बेकरी',
  },
  'Ramesh Kirana': {
    hi: 'रमेश किराना',
    te: 'రమేష్ కిరాణా',
    ta: 'ரமேஷ் மளிகை',
    mr: 'रमेश किराणा',
  },
  'Shree Ganesh Kirana': {
    hi: 'श्री गणेश किराना',
    te: 'శ్రీ గణేష్ కిరాణా',
    ta: 'ஸ்ரீ கணேஷ் மளிகை',
    mr: 'श्री गणेश किराणा',
  },
  'Solapur HP Pump': {
    hi: 'सोलापुर HP पंप',
    te: 'సోలాపూర్ HP పంప్',
    ta: 'சோலாப்பூர் HP பம்ப்',
    mr: 'सोलापूर HP पंप',
  },
  'Pune → Solapur': {
    hi: 'पुणे → सोलापुर',
    te: 'పుణె → సోలాపూర్',
    ta: 'புனே → சோலாப்பூர்',
    mr: 'पुणे → सोलापूर',
  },
};

export function localizeDisplayName(name: string, lang: LanguageCode): string {
  if (lang === 'en') return name;
  return DISPLAY_NAME_MAP[name]?.[lang] || name;
}
