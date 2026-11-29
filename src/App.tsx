import React, { useState, useEffect, useMemo } from 'react';
import {
  AppState,
  Customer,
  LanguageCode,
  PersonaMode,
  QRBillItem,
  RecipientRole,
  SupplyOrder,
  SyncStatus,
  TabId,
  Transaction,
  TripExpenseItem,
  TripExpenseRecord,
  TxType,
  UserProfile,
} from './types';
import { INITIAL_APP_STATE, SAMPLE_DEMO_STATE } from './data/demoData';
import { UI_STRINGS } from './i18n';
import { generateTxnId, getInitials } from './utils/format';
import { TopBar } from './components/TopBar';
import { BottomNav } from './components/BottomNav';
import { WhatsAppModal } from './components/WhatsAppModal';
import { WhatsAppBotModal } from './components/WhatsAppBotModal';
import { ShopCatalogModal } from './components/ShopCatalogModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { MemoryChatModal } from './components/MemoryChatModal';
import { LoginModal } from './components/LoginModal';
import { SplashLoader } from './components/SplashLoader';
import { RotateCcw, Home, BookUser, Truck, QrCode, Mic } from 'lucide-react';
import { HomeScreen } from './screens/HomeScreen';
import { AccountsScreen } from './screens/AccountsScreen';
import { TripExpensesScreen } from './screens/TripExpensesScreen';
import { QRBillsScreen } from './screens/QRBillsScreen';
import { VoiceBillOverlay } from './screens/VoiceBillOverlay';
import { SyncStatusScreen } from './screens/SyncStatusScreen';

const STORAGE_KEY = 'b-bill-prototype-state-v4';

const AVATAR_COLORS = [
  'bg-teal-600 text-white',
  'bg-sky-600 text-white',
  'bg-rose-600 text-white',
  'bg-violet-600 text-white',
];

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        ...SAMPLE_DEMO_STATE,
        ...parsed,
        customers: Array.isArray(parsed.customers) ? parsed.customers : SAMPLE_DEMO_STATE.customers,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : SAMPLE_DEMO_STATE.transactions,
        trips: Array.isArray(parsed.trips) ? parsed.trips : SAMPLE_DEMO_STATE.trips,
        tripExpenses: Array.isArray(parsed.tripExpenses) ? parsed.tripExpenses : SAMPLE_DEMO_STATE.tripExpenses,
        shopItems: Array.isArray(parsed.shopItems) ? parsed.shopItems : [],
        supplyOrders: Array.isArray(parsed.supplyOrders) ? parsed.supplyOrders : [],
        memoryNotes: Array.isArray(parsed.memoryNotes) ? parsed.memoryNotes : [],
        chatHistory:
          Array.isArray(parsed.chatHistory) && parsed.chatHistory.length > 0
            ? parsed.chatHistory
            : SAMPLE_DEMO_STATE.chatHistory,
        currentUser: parsed.currentUser || null,
        savedProfiles: parsed.savedProfiles || {},
        shopName: parsed.shopName || SAMPLE_DEMO_STATE.shopName,
        digitalBill: parsed.digitalBill
          ? { ...SAMPLE_DEMO_STATE.digitalBill, ...parsed.digitalBill }
          : SAMPLE_DEMO_STATE.digitalBill,
      };
    }
  } catch {
    // Ignore parse error
  }
  return SAMPLE_DEMO_STATE;
}

export function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceCustomerId, setVoiceCustomerId] = useState<string | undefined>(undefined);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [whatsAppModal, setWhatsAppModal] = useState<{
    recipient: string;
    message: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [splashKey, setSplashKey] = useState(0);
  const [persona, setPersona] = useState<PersonaMode>(
    () => state.currentUser?.role || 'shop'
  );
  const [whatsAppBotOpen, setWhatsAppBotOpen] = useState(false);
  const [shopCatalogOpen, setShopCatalogOpen] = useState(false);
  const [memoryBotOpen, setMemoryBotOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handlePersonaChange = (nextRole: PersonaMode) => {
    setPersona(nextRole);
    const saved = state.savedProfiles[nextRole];
    if (saved) {
      setState((prev) => ({
        ...prev,
        currentUser: saved,
        shopName: saved.shopName || prev.shopName,
      }));
      showToast(`Welcome back, ${saved.name}!`);
    } else {
      setLoginModalOpen(true);
    }
  };

  const handleLogin = (profile: UserProfile) => {
    setPersona(profile.role);
    setState((prev) => {
      let nextTrips = prev.trips;
      let nextActiveTripId = prev.activeTripId;
      if (profile.role === 'driver' && profile.defaultRoute) {
        const newTripId = `trip-user-${Date.now()}`;
        const exists = prev.trips.some((t) => t.route === profile.defaultRoute);
        if (!exists) {
          nextTrips = [
            {
              id: newTripId,
              route: profile.defaultRoute,
              vehicleNumber: profile.vehicleNumber || 'TRUCK-01',
            },
            ...prev.trips,
          ];
          nextActiveTripId = newTripId;
        }
      }
      return {
        ...prev,
        currentUser: profile,
        savedProfiles: {
          ...prev.savedProfiles,
          [profile.role]: profile,
        },
        shopName: profile.shopName || prev.shopName,
        digitalBill: profile.shopName
          ? { ...prev.digitalBill, shopName: profile.shopName }
          : prev.digitalBill,
        trips: nextTrips,
        activeTripId: nextActiveTripId,
      };
    });
    setLoginModalOpen(false);
    showToast(`Logged in as ${profile.name} (${profile.role})`);
  };

  const syncStatusForNewRecord = (): SyncStatus =>
    state.isOffline ? 'pending' : 'synced';

  // Live KPI Calculations
  const kpis = useMemo(() => {
    const todaySalesTx = state.transactions
      .filter((t) => t.isToday && (t.type === 'udhaar' || t.type === 'paid'))
      .reduce((s, t) => s + t.amount, 0);

    const collectedTx = state.transactions
      .filter((t) => t.type === 'paid' || t.type === 'payment_received')
      .reduce((s, t) => s + t.amount, 0);

    const customerUdhaarSum = state.customers.reduce((sum, c) => {
      const bal = state.transactions
        .filter((t) => t.customerId === c.id)
        .reduce((acc, t) => {
          if (t.type === 'udhaar') return acc + t.amount;
          if (t.type === 'payment_received') return acc - t.amount;
          return acc;
        }, 0);
      return sum + Math.max(0, bal);
    }, 0);

    const dueTodaySum = state.customers.reduce(
      (sum, c) => sum + Math.max(0, c.dueToday || 0),
      0
    );

    return {
      dailySales: state.baseDailySalesOffset + todaySalesTx,
      received: state.baseCollectedOffset + collectedTx,
      outstanding: state.baseUdhaarOffset + customerUdhaarSum,
      dueToday: state.baseDueTodayOffset + dueTodaySum,
    };
  }, [state]);

  const pendingCount = useMemo(() => {
    const txPending = state.transactions.filter((t) => t.syncStatus !== 'synced').length;
    const expPending = state.tripExpenses.filter((e) => e.syncStatus !== 'synced').length;
    return txPending + expPending;
  }, [state.transactions, state.tripExpenses]);

  const handleSaveVoiceBill = (payload: {
    customerId?: string;
    newCustomerName?: string;
    itemsSummary: string;
    amount: number;
    type: TxType;
  }) => {
    let targetCustomer: Customer | undefined = state.customers.find(
      (c) => c.id === payload.customerId
    );
    let updatedCustomers = [...state.customers];

    if (!targetCustomer) {
      const cleanName = (payload.newCustomerName || 'Walk-in Customer').trim();
      const existingByName = updatedCustomers.find(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (existingByName) {
        targetCustomer = existingByName;
      } else {
        targetCustomer = {
          id: `cust-${Date.now()}`,
          name: cleanName,
          phone: '+91 98000 00000',
          initials: getInitials(cleanName),
          avatarColor: AVATAR_COLORS[updatedCustomers.length % AVATAR_COLORS.length],
          dueToday: payload.type === 'udhaar' ? payload.amount : 0,
        };
        updatedCustomers = [targetCustomer, ...updatedCustomers];
      }
    } else if (payload.type === 'udhaar') {
      updatedCustomers = updatedCustomers.map((c) =>
        c.id === targetCustomer!.id
          ? { ...c, dueToday: (c.dueToday || 0) + payload.amount }
          : c
      );
    }

    const txnId = generateTxnId('TXN');
    const newTx: Transaction = {
      id: txnId,
      customerId: targetCustomer.id,
      customerName: targetCustomer.name,
      itemsSummary: payload.itemsSummary,
      amount: payload.amount,
      type: payload.type,
      timestamp: 'Just now',
      dateLabel: '27 Nov',
      syncStatus: syncStatusForNewRecord(),
      isToday: true,
    };

    // Duplicate protection
    const alreadyExists = state.transactions.some((t) => t.id === newTx.id);
    if (!alreadyExists) {
      setState((prev) => ({
        ...prev,
        customers: updatedCustomers,
        transactions: [newTx, ...prev.transactions],
      }));
    }

    const newBalance = Math.max(
      0,
      [newTx, ...state.transactions]
        .filter((t) => t.customerId === targetCustomer!.id)
        .reduce((acc, t) => {
          if (t.type === 'udhaar') return acc + t.amount;
          if (t.type === 'payment_received') return acc - t.amount;
          return acc;
        }, 0)
    );

    showToast(
      state.isOffline
        ? `Saved locally (${txnId}) • Pending Sync`
        : `Bill saved & synced (${txnId})`
    );

    return { savedCustomerName: targetCustomer.name, newBalance };
  };

  const handleCorrectLastAmount = (
    fromAmt: number,
    toAmt: number,
    preferredCustomerId?: string
  ) => {
    const targetTx =
      (preferredCustomerId &&
        state.transactions.find(
          (t) =>
            t.customerId === preferredCustomerId &&
            t.amount === fromAmt &&
            t.type === 'udhaar'
        )) ||
      state.transactions.find((t) => t.amount === fromAmt && t.type === 'udhaar');
    if (!targetTx) return null;

    const updatedTxns = state.transactions.map((t) =>
      t.id === targetTx.id
        ? { ...t, amount: toAmt, syncStatus: syncStatusForNewRecord() }
        : t
    );

    const diff = toAmt - fromAmt;
    const updatedCustomers = state.customers.map((c) =>
      c.id === targetTx.customerId
        ? { ...c, dueToday: Math.max(0, (c.dueToday || 0) + diff) }
        : c
    );

    setState((prev) => ({
      ...prev,
      customers: updatedCustomers,
      transactions: updatedTxns,
    }));

    const newBalance = Math.max(
      0,
      updatedTxns
        .filter((t) => t.customerId === targetTx.customerId)
        .reduce((acc, t) => {
          if (t.type === 'udhaar') return acc + t.amount;
          if (t.type === 'payment_received') return acc - t.amount;
          return acc;
        }, 0)
    );

    return { updatedCustomerName: targetTx.customerName, newBalance };
  };

  const handleRecordPayment = (
    customerId: string,
    amount: number,
    method: 'Cash' | 'UPI'
  ) => {
    const cust = state.customers.find((c) => c.id === customerId);
    if (!cust) return;

    const newTx: Transaction = {
      id: generateTxnId('PAY'),
      customerId: cust.id,
      customerName: cust.name,
      itemsSummary: `${method} Payment`,
      amount,
      type: 'payment_received',
      paymentMethod: method,
      timestamp: 'Just now',
      dateLabel: '27 Nov',
      syncStatus: syncStatusForNewRecord(),
      isToday: true,
    };

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, dueToday: Math.max(0, (c.dueToday || 0) - amount) }
          : c
      ),
      transactions: [newTx, ...prev.transactions],
    }));

    showToast(`Payment of ₹${amount} recorded via ${method}`);
  };

  const handleEditTransaction = (
    txId: string,
    itemsSummary: string,
    amount: number
  ) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId
          ? { ...t, itemsSummary, amount, syncStatus: syncStatusForNewRecord() }
          : t
      ),
    }));
    showToast('Transaction updated');
  };

  const handleDeleteTransaction = (txId: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== txId),
    }));
    showToast('Transaction deleted');
  };

  const requestDeleteTransaction = (tx: Transaction) => {
    setDeleteConfirm({
      title: 'Delete Transaction Record?',
      description: `${tx.customerName} • ${tx.itemsSummary} (₹${tx.amount.toLocaleString('en-IN')}) will be permanently removed.`,
      onConfirm: () => {
        handleDeleteTransaction(tx.id);
        setDeleteConfirm(null);
      },
    });
  };

  const requestDeleteTripExpense = (exp: TripExpenseRecord) => {
    setDeleteConfirm({
      title: 'Delete Trip Expense?',
      description: `${exp.location} (₹${exp.total.toLocaleString('en-IN')}) will be permanently removed from ${exp.tripRoute}.`,
      onConfirm: () => {
        setState((prev) => ({
          ...prev,
          tripExpenses: prev.tripExpenses.filter((e) => e.id !== exp.id),
        }));
        showToast('Trip expense deleted');
        setDeleteConfirm(null);
      },
    });
  };

  const requestDeleteQRItem = (item: QRBillItem) => {
    setDeleteConfirm({
      title: 'Remove Bill Item?',
      description: `Remove "${item.name}" from the current digital bill?`,
      onConfirm: () => {
        handleUpdateBillItems(state.digitalBill.items.filter((i) => i.id !== item.id));
        showToast('Item removed');
        setDeleteConfirm(null);
      },
    });
  };

  const handleSendToShopkeeperSupply = (buyerRole: RecipientRole) => {
    if (state.digitalBill.items.length === 0) return;
    const total = state.digitalBill.items.reduce((s, i) => s + (i.price || 0), 0);
    const newOrder: SupplyOrder = {
      id: generateTxnId('ORD'),
      buyerRole,
      shopName: state.shopName,
      items: state.digitalBill.items,
      total,
      status: 'to_supply',
      paymentStatus: state.digitalBill.status,
      timestamp: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      supplyOrders: [newOrder, ...prev.supplyOrders],
    }));
    showToast(`Added to ${state.shopName} To-Supply list!`);
  };

  const handleMarkOrderSupplied = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      supplyOrders: prev.supplyOrders.map((o) =>
        o.id === orderId ? { ...o, status: 'supplied' } : o
      ),
    }));
    showToast('Marked as Supplied!');
  };

  const requestDeleteSupplyOrder = (order: SupplyOrder) => {
    setDeleteConfirm({
      title: 'Delete Supply Order?',
      description: `Order for ${order.buyerRole} (₹${order.total.toLocaleString('en-IN')}) will be removed from To-Supply list.`,
      onConfirm: () => {
        setState((prev) => ({
          ...prev,
          supplyOrders: prev.supplyOrders.filter((o) => o.id !== order.id),
        }));
        showToast('Supply order deleted');
        setDeleteConfirm(null);
      },
    });
  };

  const handleAddTrip = (route: string, vehicleNumber: string) => {
    const newTrip = {
      id: `trip-${Date.now()}`,
      route,
      vehicleNumber,
    };
    setState((prev) => ({
      ...prev,
      trips: [newTrip, ...prev.trips],
      activeTripId: newTrip.id,
    }));
    showToast(`Trip started: ${route}`);
  };

  const handleAddTripExpense = (payload: {
    tripId: string;
    location: string;
    items: Omit<TripExpenseItem, 'id'>[];
  }) => {
    const trip = state.trips.find((tr) => tr.id === payload.tripId) || state.trips[0];
    const itemsWithId: TripExpenseItem[] = payload.items.map((item, idx) => ({
      ...item,
      id: `item-${Date.now()}-${idx}`,
    }));
    const total = itemsWithId.reduce((s, i) => s + i.amount, 0);

    const record: TripExpenseRecord = {
      id: generateTxnId('EXP'),
      tripId: trip?.id || 'custom-trip',
      tripRoute: trip?.route || 'Custom Highway Trip',
      vehicleNumber: trip?.vehicleNumber || 'TRUCK-01',
      location: payload.location,
      dateLabel: '27 Nov 2026',
      items: itemsWithId,
      total,
      syncStatus: syncStatusForNewRecord(),
    };

    setState((prev) => ({
      ...prev,
      tripExpenses: [record, ...prev.tripExpenses],
    }));

    showToast(
      state.isOffline
        ? 'Trip expense saved locally (Pending Sync)'
        : 'Trip expense saved & synced'
    );
  };

  const handleUpdateTripExpense = (
    expenseId: string,
    location: string,
    items: TripExpenseItem[]
  ) => {
    const total = items.reduce((s, i) => s + i.amount, 0);
    setState((prev) => ({
      ...prev,
      tripExpenses: prev.tripExpenses.map((e) =>
        e.id === expenseId
          ? { ...e, location, items, total, syncStatus: syncStatusForNewRecord() }
          : e
      ),
    }));
    showToast('Trip expense updated');
  };

  const handleSimulateScanSample = () => {
    setState((prev) => ({
      ...prev,
      digitalBill: {
        ...INITIAL_APP_STATE.digitalBill,
        id: `BILL-${Date.now().toString().slice(-5)}`,
        syncStatus: syncStatusForNewRecord(),
      },
    }));
    showToast('Loaded Shree Ganesh Kirana QR Bill');
  };

  const handleUpdateBillItems = (items: QRBillItem[]) => {
    setState((prev) => ({
      ...prev,
      digitalBill: {
        ...prev.digitalBill,
        items,
      },
    }));
  };

  const handlePayViaUPI = () => {
    const total = state.digitalBill.items.reduce((s, i) => s + (i.price || 0), 0);
    const txnId = generateTxnId('UPI');
    const newTx: Transaction = {
      id: txnId,
      customerId: 'cust-ramesh',
      customerName: state.digitalBill.shopName,
      itemsSummary: state.digitalBill.items.map((i) => i.name).join(', '),
      amount: total,
      type: 'paid',
      paymentMethod: 'UPI',
      timestamp: 'Just now',
      dateLabel: '27 Nov',
      syncStatus: syncStatusForNewRecord(),
      isToday: true,
    };

    setState((prev) => ({
      ...prev,
      digitalBill: {
        ...prev.digitalBill,
        status: 'paid',
        paymentMethod: 'UPI',
        syncStatus: syncStatusForNewRecord(),
      },
      transactions: [newTx, ...prev.transactions],
    }));
    showToast(`Paid ₹${total} via UPI`);
  };

  const handleSyncNow = () => {
    setState((prev) => ({
      ...prev,
      isOffline: false,
      transactions: prev.transactions.map((t) => ({ ...t, syncStatus: 'synced' })),
      tripExpenses: prev.tripExpenses.map((e) => ({ ...e, syncStatus: 'synced' })),
      digitalBill: { ...prev.digitalBill, syncStatus: 'synced' },
    }));
    showToast('All pending records synced!');
  };

  const handleToggleOffline = () => {
    setState((prev) => {
      const nextOffline = !prev.isOffline;
      if (!nextOffline) {
        // Auto-sync when coming back online
        return {
          ...prev,
          isOffline: false,
          transactions: prev.transactions.map((t) => ({ ...t, syncStatus: 'synced' })),
          tripExpenses: prev.tripExpenses.map((e) => ({ ...e, syncStatus: 'synced' })),
          digitalBill: { ...prev.digitalBill, syncStatus: 'synced' },
        };
      }
      return { ...prev, isOffline: true };
    });
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_APP_STATE);
    setSelectedCustomerId(null);
    setSyncModalOpen(false);
    showToast('All records cleared');
  };

  const handleLoadSampleData = () => {
    setState((prev) => ({
      ...SAMPLE_DEMO_STATE,
      language: prev.language,
      currentUser: prev.currentUser,
      savedProfiles: prev.savedProfiles,
    }));
    setSelectedCustomerId(null);
    setSyncModalOpen(false);
    showToast('Loaded sample customers, trip & QR demo data');
  };

  return (
    <div className="min-h-[100dvh] bg-slate-100 md:py-4 md:px-4 flex flex-col items-center justify-center">
      {/* Responsive App Container: Full-screen on mobile, spacious app shell on tablet/desktop */}
      <div className="w-full md:max-w-5xl h-[100dvh] md:h-[calc(100dvh-2rem)] bg-slate-50 md:rounded-3xl md:border md:border-slate-200 md:shadow-xl flex flex-col overflow-hidden relative">
        {showSplash && (
          <SplashLoader
            key={splashKey}
            onComplete={() => setShowSplash(false)}
          />
        )}
        <TopBar
          language={state.language}
          onChangeLanguage={(lang: LanguageCode) =>
            setState((prev) => ({ ...prev, language: lang }))
          }
          isOffline={state.isOffline}
          pendingCount={pendingCount}
          currentUser={state.currentUser}
          onOpenSync={() => setSyncModalOpen(true)}
          onOpenMemoryBot={() => setMemoryBotOpen(true)}
          onOpenLogin={() => setLoginModalOpen(true)}
        />

        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Desktop / Tablet Left Sidebar Navigation */}
          <aside className="hidden md:flex w-56 shrink-0 flex-col justify-between bg-white border-r border-slate-200 p-4">
            <div className="space-y-1.5">
              {(
                [
                  { id: 'home', label: UI_STRINGS[state.language].navHome, Icon: Home },
                  { id: 'accounts', label: UI_STRINGS[state.language].customerAccounts, Icon: BookUser },
                  { id: 'expenses', label: UI_STRINGS[state.language].tripExpenses, Icon: Truck },
                  { id: 'qr', label: UI_STRINGS[state.language].qrBills, Icon: QrCode },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    setSelectedCustomerId(null);
                    setActiveTab(id);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition ${
                    activeTab === id
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                  <span>{label}</span>
                </button>
              ))}

              <button
                onClick={() => {
                  setVoiceCustomerId(undefined);
                  setVoiceOpen(true);
                }}
                className="w-full mt-4 flex items-center justify-center gap-2 px-3.5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold shadow-sm transition"
              >
                <Mic className="w-4.5 h-4.5" />
                <span>{UI_STRINGS[state.language].speakLabel}</span>
              </button>
            </div>

            <button
              onClick={() => {
                setSplashKey((k) => k + 1);
                setShowSplash(true);
              }}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
            >
              <RotateCcw className="w-3.5 h-3.5 text-emerald-600" />
              <span>Replay Splash</span>
            </button>
          </aside>

          {/* Main Scrollable Viewport */}
          <main className="flex-1 overflow-y-auto no-scrollbar">
            <div className="max-w-3xl mx-auto">
          {activeTab === 'home' && (
            <HomeScreen
              language={state.language}
              persona={persona}
              onChangePersona={handlePersonaChange}
              dailySales={kpis.dailySales}
              received={kpis.received}
              outstanding={kpis.outstanding}
              dueToday={kpis.dueToday}
              recentTransactions={state.transactions}
              tripExpenses={state.tripExpenses}
              digitalBill={state.digitalBill}
              shopName={state.shopName}
              shopItems={state.shopItems}
              supplyOrders={state.supplyOrders}
              activeTrip={state.trips.find((t) => t.id === state.activeTripId) || state.trips[0]}
              neckbandConnected={state.neckbandConnected}
              isOffline={state.isOffline}
              pendingCount={pendingCount}
              onOpenSync={() => setSyncModalOpen(true)}
              onOpenVoice={() => {
                setVoiceCustomerId(undefined);
                setVoiceOpen(true);
              }}
              onOpenWhatsAppBot={() => setWhatsAppBotOpen(true)}
              onOpenShopCatalog={() => setShopCatalogOpen(true)}
              onOpenWhatsApp={(recipient, message) =>
                setWhatsAppModal({ recipient, message })
              }
              onQuickAddQRItem={(item) => {
                handleUpdateBillItems([...state.digitalBill.items, item]);
                showToast(`Added ${item.name}`);
              }}
              onDeleteTransaction={requestDeleteTransaction}
              onDeleteTripExpense={requestDeleteTripExpense}
              onDeleteQRItem={requestDeleteQRItem}
              onMarkOrderSupplied={handleMarkOrderSupplied}
              onDeleteSupplyOrder={requestDeleteSupplyOrder}
              onNavigateTab={(tab) => {
                setSelectedCustomerId(null);
                setActiveTab(tab);
              }}
              onOpenCustomer={(custId) => {
                setSelectedCustomerId(custId);
                setActiveTab('accounts');
              }}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsScreen
              language={state.language}
              customers={state.customers}
              transactions={state.transactions}
              totalUdhaar={kpis.outstanding}
              collected={kpis.received}
              selectedCustomerId={selectedCustomerId}
              onSelectCustomer={setSelectedCustomerId}
              onOpenVoiceForCustomer={(custId) => {
                setVoiceCustomerId(custId);
                setVoiceOpen(true);
              }}
              onRecordPayment={handleRecordPayment}
              onEditTransaction={handleEditTransaction}
              onDeleteTransaction={(txId) => {
                const tx = state.transactions.find((t) => t.id === txId);
                if (tx) requestDeleteTransaction(tx);
              }}
              onOpenWhatsApp={(recipient, message) =>
                setWhatsAppModal({ recipient, message })
              }
            />
          )}

          {activeTab === 'expenses' && (
            <TripExpensesScreen
              language={state.language}
              trips={state.trips}
              activeTripId={state.activeTripId}
              onSelectTrip={(tripId) =>
                setState((prev) => ({ ...prev, activeTripId: tripId }))
              }
              onAddTrip={handleAddTrip}
              neckbandConnected={state.neckbandConnected}
              onToggleNeckband={() =>
                setState((prev) => ({
                  ...prev,
                  neckbandConnected: !prev.neckbandConnected,
                }))
              }
              tripExpenses={state.tripExpenses}
              onAddTripExpense={handleAddTripExpense}
              onUpdateTripExpense={handleUpdateTripExpense}
              onDeleteTripExpense={(expId) => {
                const exp = state.tripExpenses.find((e) => e.id === expId);
                if (exp) requestDeleteTripExpense(exp);
              }}
              onOpenWhatsApp={(recipient, message) =>
                setWhatsAppModal({ recipient, message })
              }
            />
          )}

          {activeTab === 'qr' && (
            <QRBillsScreen
              language={state.language}
              bill={state.digitalBill}
              shopItems={state.shopItems}
              onUpdateBillItems={handleUpdateBillItems}
              onSimulateScanSample={handleSimulateScanSample}
              onPayViaUPI={handlePayViaUPI}
              onSendToShopkeeperSupply={handleSendToShopkeeperSupply}
              onOpenWhatsApp={(recipient, message) =>
                setWhatsAppModal({ recipient, message })
              }
            />
          )}
            </div>
          </main>
        </div>

        <BottomNav
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setSelectedCustomerId(null);
            setActiveTab(tab);
          }}
          onOpenVoice={() => {
            setVoiceCustomerId(undefined);
            setVoiceOpen(true);
          }}
          language={state.language}
        />

        {/* Toast Feedback */}
        {toast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-bold shadow-lg whitespace-nowrap">
            {toast}
          </div>
        )}
      </div>

      {/* Voice Bill Overlay (Flow A) */}
      {voiceOpen && (
        <VoiceBillOverlay
          language={state.language}
          onChangeLanguage={(lang) =>
            setState((prev) => ({ ...prev, language: lang }))
          }
          customers={state.customers}
          shopItems={state.shopItems}
          initialCustomerId={voiceCustomerId}
          onClose={() => setVoiceOpen(false)}
          onSaveBill={handleSaveVoiceBill}
          onCorrectLastAmount={handleCorrectLastAmount}
          onNavigateTab={(tab) => {
            setSelectedCustomerId(null);
            setActiveTab(tab);
          }}
          onOpenCustomer={(custId) => {
            setSelectedCustomerId(custId);
            setActiveTab('accounts');
          }}
          onOpenShopCatalog={() => setShopCatalogOpen(true)}
          onOpenSync={() => setSyncModalOpen(true)}
          onAddShopItem={(name, price) => {
            setState((prev) => ({
              ...prev,
              shopItems: [
                { id: `shop-item-${Date.now()}`, name, price, category: 'Other' },
                ...prev.shopItems,
              ],
            }));
            showToast(`Added ${name} (₹${price}) to Shop Items`);
          }}
          onSendBillWhatsApp={(targetName) => {
            const total = state.digitalBill.items.reduce((s, i) => s + (i.price || 0), 0);
            const msg = `🧾 *B-Bill Digital Receipt*\n*${state.shopName}*\n\n${
              state.digitalBill.items.length > 0
                ? state.digitalBill.items
                    .map((i) => `• ${i.name}: ₹${i.price ?? 0}`)
                    .join('\n')
                : '• General Bill'
            }\n\n*Total: ₹${total.toLocaleString('en-IN')}*\nPay via UPI: upi://pay?pa=bbill@okicici&am=${total}&cu=INR`;
            setWhatsAppModal({ recipient: targetName, message: msg });
          }}
          onRecordPayment={handleRecordPayment}
          onAddMemoryNote={(note) => {
            setState((prev) => ({
              ...prev,
              memoryNotes: [...prev.memoryNotes, note],
            }));
            showToast('Saved to Memory Bot');
          }}
          onSwitchPersona={(nextPersona) => {
            setActiveTab('home');
            handlePersonaChange(nextPersona);
          }}
          onOpenModal={(modal) => {
            if (modal === 'memory_bot') setMemoryBotOpen(true);
            else if (modal === 'whatsapp_bot') setWhatsAppBotOpen(true);
            else if (modal === 'login') setLoginModalOpen(true);
            else if (modal === 'replay_splash') {
              setSplashKey((k) => k + 1);
              setShowSplash(true);
            }
          }}
          onSyncNow={handleSyncNow}
          onToggleOffline={(offline) =>
            setState((prev) => ({ ...prev, isOffline: offline }))
          }
          onAddTrip={handleAddTrip}
          onPayQRViaUPI={handlePayViaUPI}
          onDeleteLastTx={() => {
            const latest = state.transactions[0];
            if (latest) requestDeleteTransaction(latest);
            else showToast('No bill to delete');
          }}
          onGoToGeneratedBill={(items, customerName) => {
            setState((prev) => ({
              ...prev,
              digitalBill: {
                ...prev.digitalBill,
                id: `BILL-${Date.now().toString().slice(-5)}`,
                billNo: `#BB-${Date.now().toString().slice(-5)}`,
                shopName: `${prev.shopName} (${customerName})`,
                items: items.map((it, i) => ({
                  id: `qr-${Date.now()}-${i}`,
                  name: it.name,
                  price: it.price,
                })),
                status: 'unpaid',
              },
            }));
            setActiveTab('qr');
          }}
          onAddTripExpense={(location, items) =>
            handleAddTripExpense({
              tripId: state.activeTripId,
              location,
              items,
            })
          }
        />
      )}

      {/* Sync & Offline Status Screen */}
      {syncModalOpen && (
        <SyncStatusScreen
          isOffline={state.isOffline}
          onToggleOffline={handleToggleOffline}
          transactions={state.transactions}
          tripExpenses={state.tripExpenses}
          onSyncNow={handleSyncNow}
          onResetDemo={handleResetDemo}
          onLoadSampleData={handleLoadSampleData}
          onDeleteTransaction={(txId) => {
            const tx = state.transactions.find((t) => t.id === txId);
            if (tx) requestDeleteTransaction(tx);
          }}
          onDeleteTripExpense={(expId) => {
            const exp = state.tripExpenses.find((e) => e.id === expId);
            if (exp) requestDeleteTripExpense(exp);
          }}
          onClose={() => setSyncModalOpen(false)}
        />
      )}

      {/* WhatsApp Share Modal */}
      {whatsAppModal && (
        <WhatsAppModal
          title="Share on WhatsApp"
          recipient={whatsAppModal.recipient}
          message={whatsAppModal.message}
          onClose={() => setWhatsAppModal(null)}
          onSent={() => showToast('Opened WhatsApp share')}
        />
      )}

      {/* WhatsApp Voice Bot Simulator */}
      {whatsAppBotOpen && (
        <WhatsAppBotModal
          language={state.language}
          customers={state.customers}
          onClose={() => setWhatsAppBotOpen(false)}
          onSaveBillFromBot={handleSaveVoiceBill}
          onCorrectLastAmount={handleCorrectLastAmount}
          onAddTripExpenseFromBot={(payload) =>
            handleAddTripExpense({
              tripId: state.activeTripId,
              location: payload.location,
              items: payload.items,
            })
          }
        />
      )}

      {/* Shop Catalog & Price Manager (Any Shop) */}
      {shopCatalogOpen && (
        <ShopCatalogModal
          shopName={state.shopName}
          shopItems={state.shopItems}
          onUpdateShopName={(name) => {
            setState((prev) => ({
              ...prev,
              shopName: name,
              digitalBill: { ...prev.digitalBill, shopName: name },
            }));
            showToast(`Updated shop name to ${name}`);
          }}
          onAddItem={(item) => {
            setState((prev) => ({
              ...prev,
              shopItems: [
                { ...item, id: `shop-item-${Date.now()}` },
                ...prev.shopItems,
              ],
            }));
            showToast(`Added ${item.name} (₹${item.price})`);
          }}
          onUpdateItem={(id, name, price, category) => {
            setState((prev) => ({
              ...prev,
              shopItems: prev.shopItems.map((x) =>
                x.id === id ? { ...x, name, price, category } : x
              ),
            }));
            showToast(`Updated ${name}`);
          }}
          onDeleteItem={(id) => {
            setState((prev) => ({
              ...prev,
              shopItems: prev.shopItems.filter((x) => x.id !== id),
            }));
            showToast('Item removed');
          }}
          onClose={() => setShopCatalogOpen(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <ConfirmDeleteModal
          title={deleteConfirm.title}
          description={deleteConfirm.description}
          onConfirm={deleteConfirm.onConfirm}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      {/* B-Bill Memory Chatbot */}
      {memoryBotOpen && (
        <MemoryChatModal
          language={state.language}
          state={state}
          dailySales={kpis.dailySales}
          received={kpis.received}
          outstanding={kpis.outstanding}
          onAddMemoryNote={(note) => {
            setState((prev) => ({
              ...prev,
              memoryNotes: [...prev.memoryNotes, note],
            }));
          }}
          onDeleteMemoryNote={(index) => {
            setState((prev) => ({
              ...prev,
              memoryNotes: prev.memoryNotes.filter((_, i) => i !== index),
            }));
          }}
          onAppendChat={(userMsg, botMsg) => {
            setState((prev) => ({
              ...prev,
              chatHistory: [...prev.chatHistory, userMsg, botMsg],
            }));
          }}
          onClearChat={() => {
            setState((prev) => ({
              ...prev,
              chatHistory: INITIAL_APP_STATE.chatHistory,
            }));
            showToast('Chat history cleared (memory notes kept)');
          }}
          onClose={() => setMemoryBotOpen(false)}
        />
      )}

      {/* Role-Based Login & Remember User Details Modal */}
      {loginModalOpen && (
        <LoginModal
          initialRole={persona}
          savedProfiles={state.savedProfiles}
          allowClose={true}
          onLogin={handleLogin}
          onClose={() => setLoginModalOpen(false)}
        />
      )}
    </div>
  );
}

export default App;

