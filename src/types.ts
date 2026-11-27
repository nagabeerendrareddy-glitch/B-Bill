export type LanguageCode = 'hi' | 'te' | 'ta' | 'mr' | 'en';

export type TabId = 'home' | 'accounts' | 'expenses' | 'qr';

export type PersonaMode = 'shop' | 'driver' | 'buyer';

export type RecipientRole = 'Parent' | 'Boss' | 'Customer' | 'Accountant';

export type SyncStatus = 'synced' | 'pending' | 'local';

export type TxType = 'udhaar' | 'paid' | 'payment_received';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  initials: string;
  avatarColor: string;
  dueToday?: number;
}

export interface Transaction {
  id: string; // Unique TXN ID for duplicate protection
  customerId: string;
  customerName: string;
  itemsSummary: string;
  amount: number;
  type: TxType;
  paymentMethod?: 'Cash' | 'UPI';
  timestamp: string;
  dateLabel: string;
  syncStatus: SyncStatus;
  isToday?: boolean;
}

export type ExpenseCategory = 'Diesel' | 'Tolls' | 'Spares' | 'Repairs' | 'Food' | 'Other';

export interface Trip {
  id: string;
  route: string;
  vehicleNumber: string;
}

export interface TripExpenseItem {
  id: string;
  category: ExpenseCategory;
  label: string;
  amount: number;
}

export interface TripExpenseRecord {
  id: string; // Unique TXN ID
  tripId: string;
  tripRoute: string;
  vehicleNumber: string;
  location: string;
  dateLabel: string;
  items: TripExpenseItem[];
  total: number;
  syncStatus: SyncStatus;
}

export interface QRBillItem {
  id: string;
  name: string;
  quantity?: string;
  price: number | null; // null triggers "Missing price" orange prompt
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  category?: string;
}

export interface SupplyOrder {
  id: string;
  buyerRole: RecipientRole;
  shopName: string;
  items: QRBillItem[];
  total: number;
  status: 'to_supply' | 'supplied';
  paymentStatus: 'unpaid' | 'paid';
  timestamp: string;
}

export interface ChatMemoryMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  role: PersonaMode;
  name: string;
  phone: string;
  shopName?: string;
  shopType?: string;
  vehicleNumber?: string;
  defaultRoute?: string;
  buyingFor?: RecipientRole;
  loggedInAt: string;
}

export interface DigitalBill {
  id: string;
  billNo: string;
  shopName: string;
  dateLabel: string;
  timeLabel: string;
  items: QRBillItem[];
  status: 'unpaid' | 'paid';
  paymentMethod?: 'UPI';
  syncStatus: SyncStatus;
}

export interface AppState {
  language: LanguageCode;
  isOffline: boolean;
  neckbandConnected: boolean;
  customers: Customer[];
  transactions: Transaction[];
  trips: Trip[];
  activeTripId: string;
  tripExpenses: TripExpenseRecord[];
  digitalBill: DigitalBill;
  shopName: string;
  shopItems: ShopItem[];
  supplyOrders: SupplyOrder[];
  memoryNotes: string[];
  chatHistory: ChatMemoryMessage[];
  currentUser: UserProfile | null;
  savedProfiles: Partial<Record<PersonaMode, UserProfile>>;
  baseDailySalesOffset: number;
  baseCollectedOffset: number;
  baseUdhaarOffset: number;
  baseDueTodayOffset: number;
}

