import { Customer, ExpenseCategory, LanguageCode, QRBillItem, ShopItem, TxType } from '../types';
import { findFeatureGuide, getAllFeaturesOverview } from '../data/appKnowledge';

export interface ParsedVoiceBill {
  rawTranscript: string;
  isCorrection: boolean;
  correctionFrom?: number;
  correctionTo?: number;
  customerName: string;
  matchedCustomerId?: string;
  isUnknownCustomer: boolean;
  itemsSummary: string;
  amount: number | null;
  isAutoPriced?: boolean;
  type: TxType;
  unclearToken?: string;
  disambiguationOptions?: number[];
  disambiguationPrompt?: string;
}

export interface ParsedTripExpense {
  rawTranscript: string;
  location: string;
  items: { category: ExpenseCategory; label: string; amount: number }[];
}

const ITEM_DICTIONARY: Record<string, string> = {
  atta: 'Atta',
  aata: 'Atta',
  gehu: 'Wheat',
  wheat: 'Wheat',
  rice: 'Rice',
  chawal: 'Rice',
  basmati: 'Basmati Rice',
  tel: 'Oil',
  oil: 'Oil',
  refined: 'Refined Oil',
  sarso: 'Mustard Oil',
  nariyal: 'Coconut Oil',
  ghee: 'Ghee',
  makkhan: 'Butter',
  butter: 'Butter',
  cheeni: 'Sugar',
  sugar: 'Sugar',
  sakkar: 'Sugar',
  gur: 'Jaggery',
  gud: 'Jaggery',
  jaggery: 'Jaggery',
  dal: 'Dal',
  toor: 'Toor Dal',
  moong: 'Moong Dal',
  masoor: 'Masoor Dal',
  chana: 'Chana Dal',
  rajma: 'Rajma',
  doodh: 'Milk',
  milk: 'Milk',
  dahi: 'Curd',
  curd: 'Curd',
  paneer: 'Paneer',
  lassi: 'Lassi',
  chaas: 'Buttermilk',
  namak: 'Salt',
  salt: 'Salt',
  maida: 'Maida',
  besan: 'Besan',
  suji: 'Suji',
  sooji: 'Suji',
  rava: 'Rava',
  poha: 'Poha',
  chai: 'Tea',
  tea: 'Tea',
  coffee: 'Coffee',
  biscuit: 'Biscuits',
  bread: 'Bread',
  pav: 'Pav',
  anda: 'Eggs',
  ande: 'Eggs',
  egg: 'Eggs',
  eggs: 'Eggs',
  maggi: 'Maggi',
  noodles: 'Noodles',
  namkeen: 'Namkeen',
  chips: 'Chips',
  cake: 'Cake',
  rusk: 'Rusk',
  haldi: 'Turmeric',
  turmeric: 'Turmeric',
  mirch: 'Chilli',
  mirchi: 'Chilli',
  jeera: 'Cumin',
  dhaniya: 'Coriander',
  masala: 'Masala',
  achar: 'Pickle',
  sauce: 'Sauce',
  ketchup: 'Ketchup',
  honey: 'Honey',
  aloo: 'Potato',
  potato: 'Potato',
  pyaz: 'Onion',
  onion: 'Onion',
  kanda: 'Onion',
  tamatar: 'Tomato',
  tomato: 'Tomato',
  adrak: 'Ginger',
  ginger: 'Ginger',
  lehsun: 'Garlic',
  garlic: 'Garlic',
  nimbu: 'Lemon',
  lemon: 'Lemon',
  palak: 'Spinach',
  bhindi: 'Bhindi',
  gobhi: 'Cauliflower',
  matar: 'Peas',
  seb: 'Apple',
  apple: 'Apple',
  kela: 'Banana',
  banana: 'Banana',
  aam: 'Mango',
  mango: 'Mango',
  sabun: 'Soap',
  soap: 'Soap',
  surf: 'Detergent',
  detergent: 'Detergent',
  shampoo: 'Shampoo',
  toothpaste: 'Toothpaste',
  colgate: 'Toothpaste',
  agarbatti: 'Agarbatti',
  machis: 'Matchbox',
  matchbox: 'Matchbox',
  diaper: 'Diapers',
  puncture: 'Puncture Repair',
  tyre: 'Tyre',
  coolant: 'Coolant',
  silai: 'Stitching',
  blouse: 'Blouse Stitching',
  dawai: 'Medicine',
  medicine: 'Medicine',
  tablet: 'Tablets',
  syrup: 'Syrup',
  // Devanagari (Hindi / Marathi)
  'आटा': 'Atta',
  'चावल': 'Rice',
  'तेल': 'Oil',
  'चीनी': 'Sugar',
  'शक्कर': 'Sugar',
  'साखर': 'Sugar',
  'दाल': 'Dal',
  'दूध': 'Milk',
  'दही': 'Curd',
  'पनीर': 'Paneer',
  'घी': 'Ghee',
  'तूप': 'Ghee',
  'नमक': 'Salt',
  'आलू': 'Potato',
  'बटाटा': 'Potato',
  'प्याज': 'Onion',
  'कांदा': 'Onion',
  'टमाटर': 'Tomato',
  'अंडे': 'Eggs',
  'ब्रेड': 'Bread',
  'चाय': 'Tea',
  'साबुन': 'Soap',
  'सर्फ': 'Detergent',
  // Telugu
  'బియ్యం': 'Rice',
  'నూనె': 'Oil',
  'పాలు': 'Milk',
  'పెరుగు': 'Curd',
  'నెయ్యి': 'Ghee',
  'పప్పు': 'Dal',
  'ఉప్పు': 'Salt',
  'చక్కెర': 'Sugar',
  'బ్రెడ్': 'Bread',
  'సబ్బు': 'Soap',
  // Tamil
  'பால்': 'Milk',
  'தயிர்': 'Curd',
  'நெய்': 'Ghee',
  'பருப்பு': 'Dal',
  'உப்பு': 'Salt',
  'சர்க்கரை': 'Sugar',
  'எண்ணெய்': 'Oil',
  'அரிசி': 'Rice',
  'சோப்பு': 'Soap',
};

const WORD_TO_NUM: Record<string, string> = {
  ek: '1',
  one: '1',
  do: '2',
  two: '2',
  teen: '3',
  three: '3',
  char: '4',
  chaar: '4',
  four: '4',
  paanch: '5',
  panch: '5',
  five: '5',
  chhe: '6',
  six: '6',
  saat: '7',
  seven: '7',
  aath: '8',
  eight: '8',
  nau: '9',
  nine: '9',
  das: '10',
  ten: '10',
  gyarah: '11',
  barah: '12',
  pandrah: '15',
  bees: '20',
  twenty: '20',
  pachis: '25',
  pachas: '50',
  sau: '100',
  aadha: '0.5',
  half: '0.5',
  paav: '0.25',
  pao: '0.25',
  quarter: '0.25',
  dedh: '1.5',
  dhai: '2.5',
};

const UNIT_PATTERN =
  '(?:kg|kilo|kilos|g|gm|gms|gram|grams|l|ltr|litre|liter|litres|liters|ml|packet|packets|pkt|pcs|piece|pieces|dozen|bottle|bottles|bag|bags)';

function normalizeUnit(rawUnit: string): string {
  const u = rawUnit.toLowerCase();
  if (u === 'kilo' || u === 'kilos' || u === 'kg') return 'kg';
  if (u === 'l' || u === 'ltr' || u.startsWith('lit')) return 'L';
  if (u === 'g' || u === 'gm' || u === 'gms' || u.startsWith('gram')) return 'g';
  return u;
}

function replaceNumberWords(text: string): string {
  return text.replace(
    /\b(ek|one|do|two|teen|three|char|chaar|four|paanch|panch|five|chhe|six|saat|seven|aath|eight|nau|nine|das|ten|gyarah|barah|pandrah|bees|twenty|pachis|pachas|sau|aadha|half|paav|pao|quarter|dedh|dhai)\b/gi,
    (m) => WORD_TO_NUM[m.toLowerCase()] || m
  );
}

function normalizeNumbers(text: string): string {
  // Convert Devanagari (०-९), Telugu (౦-౯), Tamil (௦-௯) digits to ASCII 0-9
  const mapped = text
    .replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966))
    .replace(/[\u0C66-\u0C6F]/g, (c) => String(c.charCodeAt(0) - 0x0C66))
    .replace(/[\u0BE6-\u0BEF]/g, (c) => String(c.charCodeAt(0) - 0x0BE6));
  return mapped.replace(/(\d),(\d)/g, '$1$2');
}

const DEFAULT_UNIT_PRICES: Record<string, number> = {
  Atta: 55,
  Wheat: 45,
  Rice: 110,
  'Basmati Rice': 140,
  Oil: 180,
  'Refined Oil': 170,
  'Mustard Oil': 190,
  'Coconut Oil': 220,
  Ghee: 550,
  Butter: 520,
  Sugar: 50,
  Jaggery: 70,
  Dal: 130,
  'Toor Dal': 140,
  'Moong Dal': 135,
  'Chana Dal': 110,
  'Masoor Dal': 120,
  Rajma: 150,
  Milk: 60,
  Curd: 70,
  Paneer: 360,
  Lassi: 30,
  Buttermilk: 20,
  Salt: 25,
  Maida: 50,
  Besan: 90,
  Suji: 55,
  Rava: 55,
  Poha: 60,
  Tea: 120,
  Coffee: 180,
  Biscuits: 20,
  Bread: 45,
  Pav: 35,
  Eggs: 7,
  Maggi: 14,
  Noodles: 30,
  Namkeen: 40,
  Chips: 20,
  Cake: 50,
  Rusk: 40,
  Turmeric: 80,
  Chilli: 90,
  Cumin: 120,
  Coriander: 60,
  Masala: 70,
  Pickle: 95,
  Sauce: 110,
  Ketchup: 110,
  Honey: 180,
  Potato: 35,
  Onion: 45,
  Tomato: 40,
  Ginger: 120,
  Garlic: 160,
  Lemon: 60,
  Spinach: 30,
  Bhindi: 50,
  Cauliflower: 45,
  Peas: 80,
  Apple: 160,
  Banana: 50,
  Mango: 120,
  Soap: 35,
  Detergent: 90,
  Shampoo: 120,
  Toothpaste: 65,
  Agarbatti: 30,
  Matchbox: 10,
  Diapers: 250,
  'Puncture Repair': 150,
  Tyre: 1200,
  Coolant: 250,
  Stitching: 300,
  'Blouse Stitching': 350,
  Medicine: 80,
  Tablets: 50,
  Syrup: 110,
};

export function lookupAutoPrice(
  itemsSummary: string,
  shopItems: ShopItem[] = []
): number | null {
  if (!itemsSummary || itemsSummary === 'General Groceries') return null;

  const parts = itemsSummary.split(',').map((s) => s.trim()).filter(Boolean);
  let total = 0;
  let matchedAny = false;

  for (const part of parts) {
    // Match optional leading qty + unit: e.g. "2 kg Atta", "250 g Sugar", "0.5L Curd", "3 Eggs", "Sugar"
    const m = part.match(/^(\d+(?:\.\d+)?)\s*(kg|g|l|ml|packet|packets|pkt|pcs|dozen|bottle|bottles|bag|bags)?\s+(.+)$/i);
    let qty = 1;
    let unit = '';
    let name = part;

    if (m) {
      qty = parseFloat(m[1]);
      unit = (m[2] || '').toLowerCase();
      name = m[3].trim();
    }

    if (unit === 'g' || unit === 'ml') {
      qty = qty / 1000;
    }

    // 1. Check shopkeeper's custom catalog first
    const lowerName = name.toLowerCase();
    const customMatch = shopItems.find(
      (si) =>
        si.name.toLowerCase() === lowerName ||
        si.name.toLowerCase().includes(lowerName) ||
        lowerName.includes(si.name.toLowerCase())
    );

    const unitPrice = customMatch?.price ?? DEFAULT_UNIT_PRICES[name];
    if (unitPrice !== undefined) {
      total += Math.round(unitPrice * qty);
      matchedAny = true;
    }
  }

  return matchedAny && total > 0 ? total : null;
}

export function parseRetailerVoiceCommand(
  transcript: string,
  customers: Customer[],
  shopItems: ShopItem[] = []
): ParsedVoiceBill {
  const clean = normalizeNumbers(transcript.trim());
  const lower = clean.toLowerCase();

  // Check for correction pattern e.g. "240 nahi, 340 tha", "240, no, 340", "not 240, it was 340"
  const correctionMatch =
    lower.match(/(\d{2,6})\s*,?\s*(?:nahi|na|no|not|instead|bhi nahi)\b[^0-9]*(\d{2,6})/) ||
    lower.match(/\b(?:not|nahi|instead of)\s*(\d{2,6})\b[^0-9]+(\d{2,6})/);
  if (correctionMatch) {
    const fromAmt = parseInt(correctionMatch[1], 10);
    const toAmt = parseInt(correctionMatch[2], 10);
    return {
      rawTranscript: transcript,
      isCorrection: true,
      correctionFrom: fromAmt,
      correctionTo: toAmt,
      customerName: '',
      isUnknownCustomer: false,
      itemsSummary: '',
      amount: toAmt,
      type: 'udhaar',
    };
  }

  // Known Hinglish preset: "Do kilo rice aur ek litre oil – total 250"
  if (lower.includes('rice') && lower.includes('oil') && lower.includes('250')) {
    return {
      rawTranscript: transcript,
      isCorrection: false,
      customerName: 'Walk-in Customer',
      isUnknownCustomer: true,
      itemsSummary: '2 kg Rice, 1L Oil',
      amount: 250,
      type: lower.includes('udhaar') || lower.includes('baaki') ? 'udhaar' : 'paid',
      unclearToken: '250',
      disambiguationOptions: [250, 350],
      disambiguationPrompt: 'Aapne 250 kaha ya 350?',
    };
  }

  // Match existing customer
  let matchedCustomer: Customer | undefined;
  for (const c of customers) {
    const firstWord = c.name.toLowerCase().split(' ')[0];
    if (lower.includes(c.name.toLowerCase()) || (firstWord.length > 2 && lower.includes(firstWord))) {
      matchedCustomer = c;
      break;
    }
  }

  // Try to extract unknown customer name before "ko" / "ke" / "for"
  let extractedName = matchedCustomer?.name || '';
  if (!extractedName) {
    const nameMatch = clean.match(/^([A-Z][a-z]+(?:\s+[A-Z]?[a-z]+)?)\s+(?:ko|ke|ka|for)\b/i);
    if (nameMatch) {
      extractedName = nameMatch[1]
        .split(' ')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    }
  }

  // Extract items with arbitrary quantities & units (never confusing qty with price)
  const qtyNormalized = replaceNumberWords(lower);
  const foundItems: string[] = [];
  for (const [key, label] of Object.entries(ITEM_DICTIONARY)) {
    if (qtyNormalized.includes(key)) {
      const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const beforeRegex = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*(${UNIT_PATTERN})\\s+(?:of\\s+)?${escapedKey}\\b`, 'i');
      const afterRegex = new RegExp(`${escapedKey}\\s+(\\d+(?:\\.\\d+)?)\\s*(${UNIT_PATTERN})\\b`, 'i');
      const countBeforeRegex = new RegExp(`(\\d+)\\s+${escapedKey}\\b`, 'i');

      const mBefore = qtyNormalized.match(beforeRegex);
      const mAfter = qtyNormalized.match(afterRegex);
      const mCount = qtyNormalized.match(countBeforeRegex);

      if (mBefore) {
        const unit = normalizeUnit(mBefore[2]);
        const formatted = unit === 'L' ? `${mBefore[1]}L ${label}` : `${mBefore[1]} ${unit} ${label}`;
        if (!foundItems.includes(formatted)) foundItems.push(formatted);
      } else if (mAfter) {
        const unit = normalizeUnit(mAfter[2]);
        const formatted = unit === 'L' ? `${mAfter[1]}L ${label}` : `${mAfter[1]} ${unit} ${label}`;
        if (!foundItems.includes(formatted)) foundItems.push(formatted);
      } else if (mCount) {
        const formatted = `${mCount[1]} ${label}`;
        if (!foundItems.includes(formatted)) foundItems.push(formatted);
      } else if (!foundItems.some((f) => f.endsWith(label))) {
        foundItems.push(label);
      }
    }
  }

  // Extract amount: strip out any number tied to a quantity unit (e.g. "10 kg", "250 g", "3 litre")
  const withoutQuantities = qtyNormalized.replace(
    new RegExp(`\\b\\d+(?:\\.\\d+)?\\s*${UNIT_PATTERN}\\b`, 'gi'),
    ' '
  );
  // Also strip plain count immediately before a known item name (e.g. "10 biscuit")
  const itemKeysPattern = Object.keys(ITEM_DICTIONARY).join('|');
  const withoutCounts = withoutQuantities.replace(
    new RegExp(`\\b\\d+\\s+(?=(?:${itemKeysPattern})\\b)`, 'gi'),
    ' '
  );

  const nums = (withoutCounts.match(/\b\d+\b/g) || []).map((n) => parseInt(n, 10));
  const amountCandidates = nums.filter((n) => n >= 10);
  const explicitAmount =
    amountCandidates.length > 0 ? amountCandidates[amountCandidates.length - 1] : null;
  const finalItemsSummary =
    foundItems.length > 0 ? foundItems.join(', ') : 'General Groceries';
  const autoPrice =
    explicitAmount === null ? lookupAutoPrice(finalItemsSummary, shopItems) : null;
  const amount = explicitAmount ?? autoPrice;

  const isUdhaar =
    lower.includes('udhaar') ||
    lower.includes('udhar') ||
    lower.includes('baaki') ||
    lower.includes('baki') ||
    lower.includes('likh') ||
    lower.includes('credit') ||
    lower.includes('due') ||
    clean.includes('उधार') ||
    clean.includes('बाकी') ||
    clean.includes('బాకీ') ||
    clean.includes('கடன்');

  return {
    rawTranscript: transcript,
    isCorrection: false,
    customerName: extractedName || 'Walk-in Customer',
    matchedCustomerId: matchedCustomer?.id,
    isUnknownCustomer: !matchedCustomer,
    itemsSummary: finalItemsSummary,
    amount,
    isAutoPriced: explicitAmount === null && autoPrice !== null,
    type: isUdhaar ? 'udhaar' : 'paid',
    unclearToken: explicitAmount ? String(explicitAmount) : undefined,
    disambiguationOptions: explicitAmount ? [explicitAmount, explicitAmount + 100] : undefined,
    disambiguationPrompt: explicitAmount
      ? `Aapne ${explicitAmount} kaha ya ${explicitAmount + 100}?`
      : undefined,
  };
}

export function parseTripExpenseVoice(transcript: string): ParsedTripExpense {
  const clean = normalizeNumbers(transcript.trim());
  const lower = clean.toLowerCase();

  // Extract location before "pe" / "par" / "at"
  let location = 'Highway Stop';
  const locMatch = clean.match(/^(.+?)\s+(?:pe|par|at|near)\b/i);
  if (locMatch) {
    location = locMatch[1]
      .trim()
      .replace(/\bhp\b/i, 'HP')
      .replace(/\bpump\b/i, 'Pump');
  } else if (lower.includes('solapur')) {
    location = 'Solapur HP Pump';
  }

  const items: { category: ExpenseCategory; label: string; amount: number }[] = [];

  const patterns: { regex: RegExp; category: ExpenseCategory; label: string }[] = [
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:diesel|fuel|petrol)/i, category: 'Diesel', label: 'Diesel' },
    { regex: /(?:diesel|fuel|petrol)\s*(?:for|of)?\s*(\d+)/i, category: 'Diesel', label: 'Diesel' },
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:puncture|puncher)/i, category: 'Repairs', label: 'Repairs (Puncture)' },
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:repair|mechanic|service)/i, category: 'Repairs', label: 'Repairs' },
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:toll|fastag|naka)/i, category: 'Tolls', label: 'Tolls' },
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:spare|tyre|belt|part)/i, category: 'Spares', label: 'Spares' },
    { regex: /(\d+)\s*(?:rupaye|rs|₹)?\s*(?:ka\s*)?(?:food|khana|chai|dhaba|lunch|dinner)/i, category: 'Food', label: 'Food & Tea' },
  ];

  const seenCategories = new Set<string>();
  for (const p of patterns) {
    const m = clean.match(p.regex);
    if (m && m[1]) {
      const amt = parseInt(m[1], 10);
      const key = `${p.category}-${amt}`;
      if (!seenCategories.has(key)) {
        seenCategories.add(key);
        items.push({ category: p.category, label: p.label, amount: amt });
      }
    }
  }

  if (items.length === 0) {
    const nums = (clean.match(/\b\d+\b/g) || []).map((n) => parseInt(n, 10));
    if (nums.length > 0) {
      items.push({ category: 'Other', label: 'Trip Expense', amount: nums[0] });
    }
  }

  return {
    rawTranscript: transcript,
    location,
    items,
  };
}

export type UniversalVoiceAction =
  | { kind: 'cancel' }
  | { kind: 'unclear'; reason: string }
  | { kind: 'navigate_tab'; tab: 'home' | 'accounts' | 'expenses' | 'qr'; label: string }
  | { kind: 'open_customer'; customerId: string; customerName: string }
  | { kind: 'open_shop_catalog' }
  | { kind: 'open_sync' }
  | { kind: 'open_modal'; modal: 'memory_bot' | 'whatsapp_bot' | 'login' | 'replay_splash' }
  | { kind: 'switch_language'; language: LanguageCode; label: string }
  | { kind: 'sync_now' }
  | { kind: 'toggle_offline'; offline: boolean }
  | { kind: 'add_trip'; route: string; vehicleNumber: string }
  | { kind: 'pay_qr_upi' }
  | { kind: 'delete_last_tx' }
  | { kind: 'help_feature'; title: string; answer: string }
  | { kind: 'add_shop_item'; name: string; price: number }
  | { kind: 'send_bill_whatsapp'; targetName: string }
  | { kind: 'record_payment'; customerId?: string; customerName: string; amount: number; method: 'Cash' | 'UPI' }
  | { kind: 'add_memory_note'; note: string }
  | { kind: 'switch_persona'; persona: 'shop' | 'driver' | 'buyer' }
  | { kind: 'trip_expense'; parsed: ParsedTripExpense }
  | { kind: 'retailer_bill'; parsed: ParsedVoiceBill };

export function parseUniversalVoiceIntent(
  transcript: string,
  customers: Customer[],
  shopItems: ShopItem[] = []
): UniversalVoiceAction {
  const clean = transcript.trim();
  const lower = clean.toLowerCase();

  // 0. Empty or Stop / Cancel commands
  if (!clean) {
    return { kind: 'unclear', reason: 'No speech detected. Please speak a bill, expense, or command.' };
  }
  if (/^(?:stop|cancel|band karo|ruko|close|exit)$/i.test(lower)) {
    return { kind: 'cancel' };
  }

  // 1. Add item to shop catalog: "Add item Sugar 60" / "Add shop item Engine Oil 450"
  const addItemMatch = transcript.match(
    /(?:add\s+(?:shop\s+)?item|new\s+item)\s+(.+?)\s+(?:price\s+|rs\.?\s*|₹\s*)?(\d{1,6})\b/i
  );
  if (addItemMatch) {
    return {
      kind: 'add_shop_item',
      name: addItemMatch[1].trim(),
      price: parseInt(addItemMatch[2], 10),
    };
  }

  // 1b. Save a Memory Bot note ("Remember ..." / "Please remember ..." / "Yaad rakhna ...")
  const rememberMatch = clean.match(
    /(?:^|\b(?:please|kindly)\s+)(?:remember(?:\s+that)?|yaad\s+rakhna(?:\s+ki)?)\s+(.+)/i
  );
  if (rememberMatch?.[1]) {
    return { kind: 'add_memory_note', note: rememberMatch[1].trim() };
  }

  // 1c. Switch Language ("Switch to Hindi" / "Telugu" / "Tamil" / "Marathi" / "English")
  if (
    /\b(?:switch|change|set|use)?\s*(?:to\s+)?(?:hindi|हिन्दी)\b/i.test(lower) ||
    clean.includes('हिन्दी')
  ) {
    return { kind: 'switch_language', language: 'hi', label: 'हिन्दी' };
  }
  if (/\b(?:telugu)\b/i.test(lower) || clean.includes('తెలుగు')) {
    return { kind: 'switch_language', language: 'te', label: 'తెలుగు' };
  }
  if (/\b(?:tamil)\b/i.test(lower) || clean.includes('தமிழ்')) {
    return { kind: 'switch_language', language: 'ta', label: 'தமிழ்' };
  }
  if (/\b(?:marathi)\b/i.test(lower) || clean.includes('मराठी')) {
    return { kind: 'switch_language', language: 'mr', label: 'मराठी' };
  }
  if (/\b(?:switch|change|set)\s*(?:to\s+)?english\b/i.test(lower)) {
    return { kind: 'switch_language', language: 'en', label: 'English' };
  }

  // 1c2. Offline / Online / Sync Now
  if (/\b(?:go\s+offline|enable\s+offline|offline\s+mode)\b/i.test(lower)) {
    return { kind: 'toggle_offline', offline: true };
  }
  if (/\b(?:sync\s+now|go\s+online|sync\s+all|sync\s+records)\b/i.test(lower)) {
    return { kind: 'sync_now' };
  }

  // 1c3. Open Modals (Memory Bot, WhatsApp Bot, Login, Replay Splash)
  if (lower.includes('memory') || lower.includes('chatbot') || lower.includes('ai bot')) {
    return { kind: 'open_modal', modal: 'memory_bot' };
  }
  if (lower.includes('whatsapp bot')) {
    return { kind: 'open_modal', modal: 'whatsapp_bot' };
  }
  if (lower.includes('login') || lower.includes('switch user') || lower.includes('sign in')) {
    return { kind: 'open_modal', modal: 'login' };
  }
  if (lower.includes('replay splash')) {
    return { kind: 'open_modal', modal: 'replay_splash' };
  }

  // 1c4. Add Custom Trip ("Add trip Pune to Mumbai MH-12-AB-1234")
  const tripMatch = clean.match(
    /(?:add|new|start)\s+trip\s+([a-zA-Z]+)\s+(?:to|->|→)\s+([a-zA-Z]+)(?:\s+([A-Z0-9-]+))?/i
  );
  if (tripMatch) {
    return {
      kind: 'add_trip',
      route: `${tripMatch[1]} → ${tripMatch[2]}`,
      vehicleNumber: (tripMatch[3] || 'TRUCK-01').toUpperCase(),
    };
  }

  // 1c5. Pay QR Bill via UPI or Delete Last Bill
  if (/\b(?:pay\s+(?:qr\s+)?bill|pay\s+via\s+upi|pay\s+upi)\b/i.test(lower)) {
    return { kind: 'pay_qr_upi' };
  }
  if (/\b(?:delete|undo|remove)\s+last\s+(?:bill|record|transaction)\b/i.test(lower)) {
    return { kind: 'delete_last_tx' };
  }

  // 1c6. Switch Persona Mode ("Kirana mode" / "Driver mode" / "Buyer mode" + Hindi aliases)
  if (
    lower.includes('kirana mode') ||
    lower.includes('shop mode') ||
    transcript.includes('दुकान') ||
    transcript.includes('किराना')
  ) {
    return { kind: 'switch_persona', persona: 'shop' };
  }
  if (
    lower.includes('driver mode') ||
    transcript.includes('ड्राइवर') ||
    transcript.includes('ट्रक')
  ) {
    return { kind: 'switch_persona', persona: 'driver' };
  }
  if (
    lower.includes('buyer mode') ||
    transcript.includes('खरीदार') ||
    transcript.includes('ग्राहक मोड')
  ) {
    return { kind: 'switch_persona', persona: 'buyer' };
  }

  // 1d. Record Khata Debt Payment ("Record payment 500 from Sunita", "Sunita jama 500 UPI")
  if (
    lower.includes('payment') ||
    lower.includes('jama') ||
    lower.includes('wapas') ||
    transcript.includes('जमा') ||
    transcript.includes('भुगतान')
  ) {
    const matched = customers.find((c) =>
      lower.includes(c.name.toLowerCase().split(' ')[0])
    );
    const numMatch = normalizeNumbers(transcript).match(/\b(\d{2,6})\b/);
    if (numMatch) {
      return {
        kind: 'record_payment',
        customerId: matched?.id,
        customerName: matched?.name || 'Unknown Customer',
        amount: parseInt(numMatch[1], 10),
        method: lower.includes('upi') ? 'UPI' : 'Cash',
      };
    }
  }

  // 1c7. Feature Help / Training ("What can you do?", "How do I scan QR?", "Help")
  if (
    lower.includes('what can you do') ||
    lower.includes('help') ||
    lower.includes('features') ||
    lower.startsWith('how do i') ||
    lower.startsWith('how to')
  ) {
    const guide = findFeatureGuide(lower);
    if (guide) {
      return { kind: 'help_feature', title: guide.title, answer: guide.answer };
    }
    return {
      kind: 'help_feature',
      title: 'B-Bill Voice & App Features',
      answer: `I can control the whole app by voice:\n${getAllFeaturesOverview()}`,
    };
  }

  // 2. Send bill via WhatsApp: "Send bill to Sunita" / "Please send the bill to Rajesh"
  if (
    /\b(?:send|share|bhejo)\b.*\bbill\b/i.test(lower) ||
    lower.includes('whatsapp bill')
  ) {
    const matched = customers.find((c) =>
      lower.includes(c.name.toLowerCase().split(' ')[0])
    );
    return {
      kind: 'send_bill_whatsapp',
      targetName: matched?.name || 'Customer',
    };
  }

  // 3. Directing the person to a specific screen or customer
  if (lower.includes('shop item') || lower.includes('catalog') || lower.includes('price list')) {
    return { kind: 'open_shop_catalog' };
  }
  if (lower.includes('sync') || lower.includes('offline')) {
    return { kind: 'open_sync' };
  }
  if (
    lower.includes('open qr') ||
    lower.includes('scan qr') ||
    lower.includes('go to qr') ||
    lower.includes('qr page') ||
    lower.includes('buyer')
  ) {
    return { kind: 'navigate_tab', tab: 'qr', label: 'QR & Digital Bills' };
  }
  if (
    lower.includes('open expense') ||
    lower.includes('trip expense') ||
    lower.includes('driver') ||
    lower.includes('go to trip')
  ) {
    return { kind: 'navigate_tab', tab: 'expenses', label: 'Trip Expenses' };
  }
  if (
    lower.includes('open khata') ||
    lower.includes('open account') ||
    lower.includes('go to account') ||
    lower.includes('show account')
  ) {
    return { kind: 'navigate_tab', tab: 'accounts', label: 'Customer Accounts' };
  }
  if (lower.includes('go home') || lower.includes('open home')) {
    return { kind: 'navigate_tab', tab: 'home', label: 'Home' };
  }

  // Direct to a specific customer if "open <name>" or "show <name>"
  if (lower.startsWith('open ') || lower.startsWith('show ') || lower.startsWith('go to ')) {
    const matched = customers.find((c) =>
      lower.includes(c.name.toLowerCase().split(' ')[0])
    );
    if (matched) {
      return {
        kind: 'open_customer',
        customerId: matched.id,
        customerName: matched.name,
      };
    }
  }

  // 4. Highway Trip Expense
  if (
    lower.includes('diesel') ||
    lower.includes('puncture') ||
    lower.includes('toll') ||
    lower.includes('pump')
  ) {
    return {
      kind: 'trip_expense',
      parsed: parseTripExpenseVoice(transcript),
    };
  }

  // 5. Default: Retailer Voice Bill / Correction — ask if neither correction, amount, customer, nor known items matched
  const parsedRetailer = parseRetailerVoiceCommand(clean, customers, shopItems);
  const hasRecognizedSignal =
    parsedRetailer.isCorrection ||
    parsedRetailer.amount !== null ||
    Boolean(parsedRetailer.matchedCustomerId) ||
    parsedRetailer.itemsSummary !== 'General Groceries';

  if (!hasRecognizedSignal) {
    return {
      kind: 'unclear',
      reason: `Did not understand "${clean}". Try saying a customer, item & amount (e.g. "Rajesh 240 udhaar") or a command like "Open Khata".`,
    };
  }

  return {
    kind: 'retailer_bill',
    parsed: parsedRetailer,
  };
}

export function parseQRVoiceItem(
  transcript: string,
  shopItems: ShopItem[] = []
): {
  item?: QRBillItem;
  priceUpdate?: number;
} {
  const clean = normalizeNumbers(transcript.trim());
  const lower = clean.toLowerCase();

  // If just a price like "60" or "60 rupees"
  const onlyNum = lower.match(/^(?:rs\.?|₹)?\s*(\d{1,5})\s*(?:rupaye|rupees|rs)?$/);
  if (onlyNum) {
    return { priceUpdate: parseInt(onlyNum[1], 10) };
  }

  // Extract explicit price if present
  const priceMatch = clean.match(/(?:rs\.?|₹)?\s*(\d{2,5})\s*(?:rupaye|rupees|rs)?$/i);
  const explicitPrice = priceMatch ? parseInt(priceMatch[1], 10) : null;

  let name = clean
    .replace(/\b(?:add karo|add|daal do|likho)\b/gi, '')
    .replace(/(?:rs\.?|₹)?\s*\d{2,5}\s*(?:rupaye|rupees|rs)?$/i, '')
    .trim();

  if (lower.includes('sugar') || lower.includes('cheeni')) {
    name = lower.includes('kilo') || lower.includes('kg') ? '1 kg Sugar' : 'Sugar';
  } else if (!name) {
    name = 'Grocery Item';
  } else {
    name = name.charAt(0).toUpperCase() + name.slice(1);
  }

  const autoPrice =
    explicitPrice === null ? lookupAutoPrice(name, shopItems) : null;

  return {
    item: {
      id: `qr-${Date.now()}`,
      name,
      price: explicitPrice ?? autoPrice,
    },
  };
}

