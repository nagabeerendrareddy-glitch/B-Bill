export interface AppFeatureGuide {
  id: string;
  title: string;
  keywords: string[];
  answer: string;
}

export const APP_FEATURES_KB: AppFeatureGuide[] = [
  {
    id: 'voice-billing',
    title: 'Voice Billing & Multi-Item Cart',
    keywords: ['speak', 'voice', 'bill', 'mic', 'bolen', 'correction', 'nahi', 'noisy', 'multiple'],
    answer:
      'Tap the center Speak button and say items one by one (e.g., "Ramesh ko 2 kg atta 120 udhaar", then "1L oil 180"). Each item stays in your draft list. Say "120, no, 140" to fix a price, or tap "Generate Bill & Go to Bill" when finished.',
  },
  {
    id: 'khata-accounts',
    title: 'Customer Accounts & Khata',
    keywords: ['khata', 'account', 'customer', 'payment', 'jama', 'reminder', 'debt'],
    answer:
      'Open Accounts (Khata) to see every customer’s due balance. Tap a customer to Record Payment (Cash/UPI), Voice Add items, Edit/Delete entries (with confirmation), or send a WhatsApp payment reminder.',
  },
  {
    id: 'kirana-drawer',
    title: 'Kirana Drawer Check & Shop Catalog',
    keywords: ['kirana', 'drawer', 'hisaab', 'catalog', 'shop item', 'price list', 'add item'],
    answer:
      'In Kirana mode, the Home screen shows Aaj ka Dukaan Hisaab (Cash in Drawer vs UPI Received vs Udhaar Due) with 1-tap Share Hisaab. Tap "Add Items" (or say "Add item Sugar 60") to manage products & prices for any shop type.',
  },
  {
    id: 'driver-trips',
    title: 'Driver Trip Expenses & Neckband Mode',
    keywords: ['driver', 'trip', 'route', 'diesel', 'toll', 'puncture', 'neckband', 'truck', 'fleet'],
    answer:
      'Switch to Driver mode or open Expenses. Tap "+ Add Trip" (or say "Add trip Pune to Mumbai MH-12-AB-1234") if no fixed route is assigned. Use Neckband Hands-Free or say "Solapur HP pump pe 8,500 diesel aur 600 puncture" and share the summary with your fleet owner on WhatsApp.',
  },
  {
    id: 'buyer-qr',
    title: 'Buyer QR Scan, Auto-Pricing & To-Supply',
    keywords: ['qr', 'scan', 'buyer', 'supply', 'upi', 'receipt', 'forward'],
    answer:
      'Open QR and tap "Scan Shop QR" (or Live Camera) to open the entire shop menu. Tap +/- quantities for automatic price calculation, then choose "Pay Now via UPI" or "Send to Shopkeeper • Pay After Receiving" to queue it in the shopkeeper’s To-Supply list.',
  },
  {
    id: 'languages-voice-models',
    title: '5 Languages & Neural Voice Models',
    keywords: ['language', 'hindi', 'telugu', 'tamil', 'marathi', 'english', 'voice model'],
    answer:
      'Switch between हिन्दी, తెలుగు, தமிழ், मराठी, and EN from the top bar or by saying "Switch to Hindi". All UI labels, customer names, and smooth regional voice models (Swara, Shruti, Pallavi, Aarohi, Neerja) update automatically.',
  },
  {
    id: 'offline-sync',
    title: 'Offline-First Storage & Sync',
    keywords: ['offline', 'sync', 'internet', 'local', 'backup', 'demo', 'clear'],
    answer:
      'All bills, khata, shop items, and trips are saved locally in your browser with unique TXN IDs. Tap the top Synced pill (or say "Go offline" / "Sync now") to test offline mode, load sample demo data, or sync pending records.',
  },
  {
    id: 'memory-bot',
    title: 'B-Bill Memory Bot',
    keywords: ['memory', 'remember', 'chatbot', 'bot', 'notes'],
    answer:
      'Tap the Brain icon in the top bar (or say "Open Memory Bot"). You can ask "Who owes me money?", "What are today’s sales?", or save custom facts like "Remember Rajesh pays on Friday".',
  },
];

export function findFeatureGuide(query: string): AppFeatureGuide | null {
  const lower = query.toLowerCase();
  let best: AppFeatureGuide | null = null;
  let bestScore = 0;

  for (const guide of APP_FEATURES_KB) {
    let score = 0;
    for (const kw of guide.keywords) {
      if (lower.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = guide;
    }
  }

  return bestScore > 0 ? best : null;
}

export function getAllFeaturesOverview(): string {
  return APP_FEATURES_KB.map((f, i) => `${i + 1}. ${f.title}`).join('\n');
}
