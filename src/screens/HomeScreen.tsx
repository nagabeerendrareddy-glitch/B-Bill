import React, { useState } from 'react';
import {
  ScanLine,
  Wallet,
  Mic,
  Check,
  CloudOff,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Clock,
  Store,
  Truck,
  ShoppingBag,
  MessageCircle,
  Banknote,
  Bluetooth,
  Fuel,
  Milestone,
  Wrench,
  Cog,
  Utensils,
  MoreHorizontal,
  Send,
  BookUser,
  QrCode,
  Trash2,
} from 'lucide-react';
import {
  DigitalBill,
  LanguageCode,
  PersonaMode,
  QRBillItem,
  RecipientRole,
  ShopItem,
  SupplyOrder,
  TabId,
  Transaction,
  Trip,
  TripExpenseRecord,
} from '../types';
import { UI_STRINGS, localizeDisplayName } from '../i18n';
import { formatINR } from '../utils/format';

interface HomeScreenProps {
  language: LanguageCode;
  persona: PersonaMode;
  onChangePersona: (p: PersonaMode) => void;
  dailySales: number;
  received: number;
  outstanding: number;
  dueToday: number;
  recentTransactions: Transaction[];
  tripExpenses: TripExpenseRecord[];
  digitalBill: DigitalBill;
  shopName: string;
  shopItems: ShopItem[];
  supplyOrders: SupplyOrder[];
  activeTrip?: Trip;
  neckbandConnected: boolean;
  isOffline: boolean;
  pendingCount: number;
  onOpenSync: () => void;
  onOpenVoice: () => void;
  onOpenWhatsAppBot: () => void;
  onOpenShopCatalog: () => void;
  onOpenWhatsApp: (recipient: string, message: string) => void;
  onQuickAddQRItem: (item: QRBillItem) => void;
  onDeleteTransaction: (tx: Transaction) => void;
  onDeleteTripExpense: (exp: TripExpenseRecord) => void;
  onDeleteQRItem: (item: QRBillItem) => void;
  onMarkOrderSupplied: (orderId: string) => void;
  onDeleteSupplyOrder: (order: SupplyOrder) => void;
  onNavigateTab: (tab: TabId) => void;
  onOpenCustomer: (customerId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  language,
  persona,
  onChangePersona,
  dailySales,
  received,
  outstanding,
  dueToday,
  recentTransactions,
  tripExpenses,
  digitalBill,
  shopName,
  shopItems,
  supplyOrders,
  activeTrip,
  neckbandConnected,
  isOffline,
  pendingCount,
  onOpenSync,
  onOpenVoice,
  onOpenWhatsAppBot,
  onOpenShopCatalog,
  onOpenWhatsApp,
  onQuickAddQRItem,
  onDeleteTransaction,
  onDeleteTripExpense,
  onDeleteQRItem,
  onMarkOrderSupplied,
  onDeleteSupplyOrder,
  onNavigateTab,
  onOpenCustomer,
}) => {
  const t = UI_STRINGS[language];
  const isPending = isOffline || pendingCount > 0;
  const [buyerRecipient, setBuyerRecipient] = useState<RecipientRole>('Parent');

  // Kirana Drawer Calculations
  const cashInDrawer = Math.round(received * 0.55);
  const upiReceived = received - cashInDrawer;
  const drawerSummaryText = `🧾 *B-Bill Day-End Drawer Check*\nDate: 27 Nov 2026\n\n• Total Sales Today: ${formatINR(
    dailySales
  )}\n• Cash in Drawer: ${formatINR(cashInDrawer)}\n• UPI Received: ${formatINR(
    upiReceived
  )}\n• Udhaar Written (Due): ${formatINR(outstanding)}\n\n— Sent from B-Bill`;

  // Driver Trip Calculations
  const tripTotal = tripExpenses.reduce((s, e) => s + e.total, 0);
  const dieselTotal = tripExpenses.reduce(
    (s, e) =>
      s + e.items.filter((i) => i.category === 'Diesel').reduce((a, b) => a + b.amount, 0),
    0
  );
  const repairsTollsTotal = tripTotal - dieselTotal;

  // Buyer Basket Calculations
  const buyerTotal = digitalBill.items.reduce((s, i) => s + (i.price || 0), 0);
  const buyerUpiLink = `upi://pay?pa=bbill@okicici&pn=${encodeURIComponent(
    digitalBill.shopName
  )}&am=${buyerTotal}&cu=INR&tn=${encodeURIComponent(digitalBill.billNo)}`;
  const buyerWhatsAppMsg = `🛒 *B-Bill Request (For ${buyerRecipient})*\nShop: ${
    digitalBill.shopName
  }\n\n${
    digitalBill.items.length > 0
      ? digitalBill.items
          .map((i) => `• ${i.name}: ${i.price !== null ? formatINR(i.price) : 'Pending'}`)
          .join('\n')
      : '• No items added yet'
  }\n\n*Total: ${formatINR(buyerTotal)}*\nPay via UPI: ${buyerUpiLink}`;

  return (
    <div className="px-4 pt-3 pb-6 space-y-4">
      {/* Full-Width Sync Status Pill */}
      <button
        onClick={onOpenSync}
        className={`w-full py-2.5 px-4 rounded-full text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] ${
          isPending
            ? 'bg-gradient-to-r from-[#EA580C] to-[#16A34A]'
            : 'bg-emerald-600 hover:bg-emerald-700'
        }`}
      >
        {isPending ? (
          <>
            <CloudOff className="w-4 h-4" />
            <span>
              {isOffline
                ? `Offline • ${pendingCount} Saved Locally`
                : `Syncing ${pendingCount} offline records...`}
            </span>
          </>
        ) : (
          <>
            <Check className="w-4 h-4" />
            <span>{t.syncedBanner}</span>
          </>
        )}
      </button>

      {/* 3 Everyday Persona Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200">
        <button
          onClick={() => onChangePersona('shop')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            persona === 'shop'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Store className="w-3.5 h-3.5" />
          <span>{t.personaKirana}</span>
        </button>
        <button
          onClick={() => onChangePersona('driver')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            persona === 'driver'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>{t.personaDriver}</span>
        </button>
        <button
          onClick={() => onChangePersona('buyer')}
          className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
            persona === 'buyer'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{t.personaBuyer}</span>
        </button>
      </div>

      {/* =========================================================
          1. KIRANA / SHOPKEEPER UI
         ========================================================= */}
      {persona === 'shop' && (
        <div className="space-y-4">
          {/* Closing Drawer Check Hero */}
          <div className="bg-slate-900 text-white rounded-3xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold">
                <Banknote className="w-4 h-4" />
                <span>{t.drawerCheckTitle}</span>
              </div>
              <button
                onClick={() => onOpenWhatsApp('Self / Accountant', drawerSummaryText)}
                className="px-2.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold transition"
              >
                {t.shareHisaab}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800">
              <div>
                <p className="text-[10px] text-slate-400">{t.cashInDrawer}</p>
                <p className="text-sm font-extrabold text-white">{formatINR(cashInDrawer)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">{t.upiReceived}</p>
                <p className="text-sm font-extrabold text-emerald-400">{formatINR(upiReceived)}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">{t.udhaarDue}</p>
                <p className="text-sm font-extrabold text-orange-400">{formatINR(outstanding)}</p>
              </div>
            </div>
          </div>

          {/* 4-Column Shop KPI Row (2x2 on narrow phones, 4x1 on sm+) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-white border border-slate-200 rounded-2xl p-2.5 shadow-2xs">
              <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center mb-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-[10px] font-semibold text-slate-500 truncate">{t.dailySales}</p>
              <p className="text-xs font-extrabold text-slate-900 mt-0.5 truncate">
                {formatINR(dailySales)}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-2.5 shadow-2xs">
              <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <p className="text-[10px] font-semibold text-slate-500 truncate">{t.received}</p>
              <p className="text-xs font-extrabold text-emerald-600 mt-0.5 truncate">
                {formatINR(received)}
              </p>
            </div>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-2.5 shadow-2xs text-left"
            >
              <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
              </div>
              <p className="text-[10px] font-semibold text-slate-500 truncate">{t.outstanding}</p>
              <p className="text-xs font-extrabold text-orange-600 mt-0.5 truncate">
                {formatINR(outstanding)}
              </p>
            </button>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-2.5 shadow-2xs text-left"
            >
              <div className="w-6 h-6 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-1.5">
                <Clock className="w-3.5 h-3.5" />
              </div>
              <p className="text-[10px] font-semibold text-slate-500 truncate">{t.dueToday}</p>
              <p className="text-xs font-extrabold text-orange-600 mt-0.5 truncate">
                {formatINR(dueToday)}
              </p>
            </button>
          </div>

          {/* Kirana Quick Actions */}
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={onOpenVoice}
              className="bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 transition"
            >
              <Mic className="w-5 h-5 text-emerald-700" />
              <span className="text-[11px] font-bold text-emerald-900">{t.voiceBillBtn}</span>
            </button>
            <button
              onClick={() => onNavigateTab('accounts')}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 transition"
            >
              <BookUser className="w-5 h-5 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-700">{t.khataBtn}</span>
            </button>
            <button
              onClick={onOpenShopCatalog}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 transition"
            >
              <Store className="w-5 h-5 text-slate-900" />
              <span className="text-[11px] font-bold text-slate-700">{t.addItemsBtn}</span>
            </button>
            <button
              onClick={onOpenWhatsAppBot}
              className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl py-3 px-2 flex flex-col items-center gap-1.5 transition"
            >
              <MessageCircle className="w-5 h-5 text-emerald-600" />
              <span className="text-[11px] font-bold text-slate-700">{t.waBotBtn}</span>
            </button>
          </div>

          {/* Shopkeeper Custom Catalog Strip */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                {localizeDisplayName(shopName, language)} • ({shopItems.length})
              </span>
              <button
                onClick={onOpenShopCatalog}
                className="text-[11px] font-bold text-emerald-700 hover:underline"
              >
                + Add / Edit Items
              </button>
            </div>
            {shopItems.length === 0 ? (
              <p className="text-[11px] text-slate-500">
                Add your shop&apos;s items &amp; prices (Kirana, Mechanic, Tailor, Bakery, etc.) for 1-tap billing.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {shopItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() =>
                      onQuickAddQRItem({
                        id: `qr-${Date.now()}-${item.id}`,
                        name: item.name,
                        price: item.price,
                      })
                    }
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-slate-800 text-[11px] font-bold transition"
                  >
                    + {item.name} ({formatINR(item.price)})
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Shopkeeper To-Supply Orders Queue (From Buyer QR Scans) */}
          {supplyOrders.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold text-orange-700 uppercase tracking-wider">
                  To Supply • Buyer QR Orders ({supplyOrders.filter((o) => o.status === 'to_supply').length} pending)
                </h2>
              </div>
              <div className="space-y-2">
                {supplyOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`rounded-2xl p-3 border space-y-2 ${
                      order.status === 'supplied'
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-orange-50/60 border-orange-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-xs text-slate-900">
                            For {order.buyerRole}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              order.status === 'supplied'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-orange-600 text-white'
                            }`}
                          >
                            {order.status === 'supplied' ? 'Supplied ✓' : 'To Supply'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 mt-0.5">
                          {order.items.map((i) => i.name).join(', ')}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-extrabold text-sm text-slate-900">
                          {formatINR(order.total)}
                        </p>
                        <p className="text-[10px] text-slate-500">{order.timestamp}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {order.status === 'to_supply' ? (
                        <button
                          onClick={() => onMarkOrderSupplied(order.id)}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                        >
                          ✓ Mark Supplied &amp; Share Bill
                        </button>
                      ) : (
                        <button
                          onClick={() =>
                            onOpenWhatsApp(
                              order.buyerRole,
                              `🧾 *B-Bill Supplied Receipt*\n*${order.shopName}*\nFor: ${
                                order.buyerRole
                              }\n\n${order.items
                                .map(
                                  (i) =>
                                    `• ${i.name}: ${
                                      i.price !== null ? formatINR(i.price) : '—'
                                    }`
                                )
                                .join('\n')}\n\n*Total: ${formatINR(order.total)}*\nStatus: ${
                                order.paymentStatus === 'paid'
                                  ? 'PAID via UPI ✅'
                                  : `Pay via UPI: upi://pay?pa=bbill@okicici&pn=${encodeURIComponent(
                                      order.shopName
                                    )}&am=${order.total}&cu=INR`
                              }`
                            )
                          }
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Share Bill with Customer</span>
                        </button>
                      )}
                      <button
                        onClick={() => onDeleteSupplyOrder(order)}
                        className="p-1.5 rounded-xl hover:bg-red-100 text-slate-400 hover:text-red-600 transition"
                        aria-label="Delete supply order"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Kirana Transaction List */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold text-slate-800">{t.shopKhataBills}</h2>
              <button
                onClick={() => onNavigateTab('accounts')}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {t.openKhata}
              </button>
            </div>
            {recentTransactions.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-1.5">
                <p className="text-sm font-bold text-slate-700">No shop bills yet</p>
                <p className="text-xs text-slate-500">
                  Tap Voice Bill or the microphone below to speak your first customer bill.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentTransactions.slice(0, 5).map((tx) => {
                  const isUdhaar = tx.type === 'udhaar';
                  return (
                    <div
                      key={tx.id}
                      className="w-full bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-2"
                    >
                      <button
                        onClick={() => onOpenCustomer(tx.customerId)}
                        className="flex-1 flex items-center justify-between text-left min-w-0"
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-sm text-slate-900 truncate">
                            {localizeDisplayName(tx.customerName, language)}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {tx.itemsSummary} • {tx.timestamp}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p
                            className={`font-extrabold text-sm ${
                              isUdhaar ? 'text-orange-600' : 'text-emerald-600'
                            }`}
                          >
                            {formatINR(tx.amount)}
                          </p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isUdhaar
                                ? 'bg-orange-100 text-orange-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {isUdhaar ? t.badgeUdhaar : t.badgePaid}
                          </span>
                        </div>
                      </button>
                      <button
                        onClick={() => onDeleteTransaction(tx)}
                        className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 transition shrink-0"
                        aria-label="Delete record"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          2. TRUCK DRIVER UI (Highway & Neckband Hands-Free)
         ========================================================= */}
      {persona === 'driver' && (
        <div className="space-y-4">
          {/* Highway Route & Neckband Banner */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-3xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold text-orange-400 uppercase tracking-wider">
                  {activeTrip ? t.activeTripLabel : 'No Fixed Route Assigned'}
                </p>
                <p className="text-base font-extrabold">
                  {activeTrip
                    ? `${localizeDisplayName(activeTrip.route, language)} • ${activeTrip.vehicleNumber}`
                    : 'Tap below to add your trip details'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600/25 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold">
                <Bluetooth className="w-3 h-3" />
                {neckbandConnected ? 'Neckband' : 'Phone Mic'}
              </span>
            </div>

            <button
              onClick={() => onNavigateTab('expenses')}
              className="w-full py-3 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              <Mic className="w-4.5 h-4.5" />
              <span>{t.speakStopExpense}</span>
            </button>
          </div>

          {/* 3-Card Driver Trip KPIs */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white border border-slate-200 rounded-2xl p-3">
              <p className="text-[11px] font-semibold text-slate-500">{t.tripTotalLabel}</p>
              <p className="text-lg font-extrabold text-slate-900 mt-0.5">
                {formatINR(tripTotal)}
              </p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3">
              <p className="text-[11px] font-semibold text-emerald-800">{t.dieselLabel}</p>
              <p className="text-lg font-extrabold text-emerald-700 mt-0.5">
                {formatINR(dieselTotal)}
              </p>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3">
              <p className="text-[11px] font-semibold text-orange-800">{t.tollsRepairLabel}</p>
              <p className="text-lg font-extrabold text-orange-700 mt-0.5">
                {formatINR(repairsTollsTotal)}
              </p>
            </div>
          </div>

          {/* 6-Tile Highway Quick-Tap Expense Pad */}
          <div>
            <h2 className="text-xs font-bold text-slate-800 mb-2">
              {t.highwayPadLabel}
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Diesel', Icon: Fuel, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
                { label: 'Tolls', Icon: Milestone, cls: 'bg-sky-50 text-sky-700 border-sky-200' },
                { label: 'Repairs', Icon: Wrench, cls: 'bg-orange-50 text-orange-700 border-orange-200' },
                { label: 'Spares', Icon: Cog, cls: 'bg-slate-100 text-slate-800 border-slate-200' },
                { label: 'Food', Icon: Utensils, cls: 'bg-amber-50 text-amber-700 border-amber-200' },
                { label: 'Other', Icon: MoreHorizontal, cls: 'bg-purple-50 text-purple-700 border-purple-200' },
              ].map(({ label, Icon, cls }) => (
                <button
                  key={label}
                  onClick={() => onNavigateTab('expenses')}
                  className={`rounded-2xl py-3 px-2 border flex flex-col items-center gap-1.5 active:scale-95 transition ${cls}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs font-bold">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Shirt-Pocket Receipts Feed */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xs font-bold text-slate-800">Highway Stop Receipts</h2>
              <button
                onClick={onOpenWhatsAppBot}
                className="text-[11px] font-bold text-emerald-700 hover:underline"
              >
                WhatsApp Voice Bot
              </button>
            </div>
            {tripExpenses.length === 0 ? (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-1.5">
                <p className="text-sm font-bold text-slate-700">No highway receipts yet</p>
                <p className="text-xs text-slate-500">
                  Speak diesel, toll, or puncture expenses—never lose paper slips in your pocket.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {tripExpenses.slice(0, 3).map((exp) => (
                  <div
                    key={exp.id}
                    className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-slate-900 truncate">{exp.location}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {exp.items.map((i) => i.label).join(', ')}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-extrabold text-sm text-slate-900">
                        {formatINR(exp.total)}
                      </p>
                      <button
                        onClick={() =>
                          onOpenWhatsApp(
                            'Fleet Owner',
                            `🚛 *Trip Stop: ${exp.location}*\n${exp.items
                              .map((i) => `• ${i.label}: ${formatINR(i.amount)}`)
                              .join('\n')}\n*Total: ${formatINR(exp.total)}*`
                          )
                        }
                        className="text-[11px] font-bold text-emerald-700 hover:underline"
                      >
                        Send to Owner →
                      </button>
                    </div>
                    <button
                      onClick={() => onDeleteTripExpense(exp)}
                      className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 transition shrink-0"
                      aria-label="Delete trip expense"
                      title="Delete trip expense"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =========================================================
          3. BUYER / HELPER UI (Scan QR, Tap Items & Forward UPI)
         ========================================================= */}
      {persona === 'buyer' && (
        <div className="space-y-4">
          {/* Scan Shop QR Hero */}
          <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-4 space-y-3 shadow-sm">
            <div>
              <p className="text-[11px] font-bold text-emerald-100 uppercase tracking-wider">
                Helper / Family Buyer Mode
              </p>
              <p className="text-base font-extrabold mt-0.5">
                {t.buyerHeroLabel}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigateTab('qr')}
                className="py-2.5 px-3 rounded-xl bg-white text-emerald-800 font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
              >
                <ScanLine className="w-4 h-4" />
                <span>{t.scanShopQR}</span>
              </button>
              <button
                onClick={() => onNavigateTab('qr')}
                className="py-2.5 px-3 rounded-xl bg-slate-900 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs transition"
              >
                <Mic className="w-4 h-4" />
                <span>{t.speakItems}</span>
              </button>
            </div>
          </div>

          {/* Who are you buying for? */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <p className="text-xs font-bold text-slate-700">{t.buyingForLabel}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {(['Parent', 'Boss', 'Customer', 'Accountant'] as RecipientRole[]).map((role) => (
                <button
                  key={role}
                  onClick={() => setBuyerRecipient(role)}
                  className={`py-2 rounded-xl text-[11px] font-bold border transition ${
                    buyerRecipient === role
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Quick-Tap Common Items */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-slate-800">
              Tap Common Items to Add (Zero Typing)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(shopItems.length > 0
                ? shopItems.map((s) => ({ name: s.name, price: s.price }))
                : [
                    { name: '2 kg Rice', price: 220 },
                    { name: '1L Oil', price: 180 },
                    { name: '2 kg Atta', price: 120 },
                    { name: '1 kg Sugar', price: 60 },
                    { name: 'Puncture Repair', price: 150 },
                  ]
              ).map((chip) => (
                <button
                  key={chip.name}
                  onClick={() =>
                    onQuickAddQRItem({
                      id: `qr-${Date.now()}-${chip.name}`,
                      name: chip.name,
                      price: chip.price,
                    })
                  }
                  className="px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-emerald-400 text-slate-800 text-xs font-bold shadow-2xs transition"
                >
                  + {chip.name} ({formatINR(chip.price)})
                </button>
              ))}
            </div>
          </div>

          {/* Current Forwardable Bill Basket */}
          <div className="bg-white border border-slate-200 rounded-3xl p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">
                Bill for {buyerRecipient} ({digitalBill.items.length} items)
              </span>
              <span className="text-lg font-extrabold text-emerald-700">
                {formatINR(buyerTotal)}
              </span>
            </div>

            {digitalBill.items.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No items in basket yet. Tap any item above or scan a shop QR.
              </p>
            ) : (
              <div className="space-y-1.5 border-t border-slate-100 pt-2">
                {digitalBill.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-900">
                        {item.price !== null ? formatINR(item.price) : '—'}
                      </span>
                      <button
                        onClick={() => onDeleteQRItem(item)}
                        className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 transition"
                        aria-label="Delete item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                onClick={() => onNavigateTab('qr')}
                className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{t.editPayUPI}</span>
              </button>
              <button
                onClick={() => onOpenWhatsApp(buyerRecipient, buyerWhatsAppMsg)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.forwardBill}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
