import React, { useState } from 'react';
import {
  Search,
  Mic,
  MessageCircle,
  ChevronLeft,
  Pencil,
  Trash2,
  Plus,
  X,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Customer, LanguageCode, Transaction } from '../types';
import { UI_STRINGS, localizeDisplayName } from '../i18n';
import { formatINR } from '../utils/format';
import { startSpeechRecognition } from '../utils/speech';

interface AccountsScreenProps {
  language: LanguageCode;
  customers: Customer[];
  transactions: Transaction[];
  totalUdhaar: number;
  collected: number;
  selectedCustomerId: string | null;
  onSelectCustomer: (id: string | null) => void;
  onOpenVoiceForCustomer: (customerId: string) => void;
  onRecordPayment: (customerId: string, amount: number, method: 'Cash' | 'UPI') => void;
  onEditTransaction: (txId: string, itemsSummary: string, amount: number) => void;
  onDeleteTransaction: (txId: string) => void;
  onOpenWhatsApp: (recipient: string, message: string) => void;
}

export const AccountsScreen: React.FC<AccountsScreenProps> = ({
  language,
  customers,
  transactions,
  totalUdhaar,
  collected,
  selectedCustomerId,
  onSelectCustomer,
  onOpenVoiceForCustomer,
  onRecordPayment,
  onEditTransaction,
  onDeleteTransaction,
  onOpenWhatsApp,
}) => {
  const t = UI_STRINGS[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [isVoiceSearching, setIsVoiceSearching] = useState(false);

  // Payment modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<'Cash' | 'UPI'>('UPI');

  // Edit tx modal state
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [editItems, setEditItems] = useState('');
  const [editAmount, setEditAmount] = useState('');

  const getCustomerBalance = (customerId: string) => {
    return transactions
      .filter((tx) => tx.customerId === customerId)
      .reduce((acc, tx) => {
        if (tx.type === 'udhaar') return acc + tx.amount;
        if (tx.type === 'payment_received') return acc - tx.amount;
        return acc;
      }, 0);
  };

  const handleVoiceSearch = () => {
    if (isVoiceSearching) return;
    setIsVoiceSearching(true);
    startSpeechRecognition(
      language,
      (text) => setSearchQuery(text),
      () => {},
      () => setIsVoiceSearching(false)
    );
  };

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  if (selectedCustomer) {
    const balance = Math.max(0, getCustomerBalance(selectedCustomer.id));
    const customerTxns = transactions.filter((tx) => tx.customerId === selectedCustomer.id);

    const reminderMessage = `Namaste ${selectedCustomer.name} ji,\n\nAapka B-Bill Khata balance ${formatINR(
      balance
    )} pending hai.\nKripya jaldi UPI ya Cash se payment karein.\n\nDhanyavaad!\n— Sharma Ji (B-Bill)`;

    return (
      <div className="px-4 pt-3 pb-6 space-y-4">
        {/* Detail Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectCustomer(null)}
              className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-800 transition"
              aria-label="Back to Accounts"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-extrabold text-slate-900">
              {localizeDisplayName(selectedCustomer.name, language)}
            </h1>
          </div>
          <button
            onClick={() => onOpenWhatsApp(selectedCustomer.name, reminderMessage)}
            className="p-2.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
            title="Send WhatsApp Reminder"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Balance Card */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-500">{t.outstandingDebtLabel}</p>
            <p
              className={`text-3xl font-extrabold mt-0.5 ${
                balance > 0 ? 'text-orange-600' : 'text-emerald-600'
              }`}
            >
              {balance > 0 ? formatINR(balance) : `₹0 ${t.badgePaid}`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                setPayAmount(balance > 0 ? String(Math.min(balance, 500)) : '500');
                setPaymentModalOpen(true);
              }}
              className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm transition"
            >
              {t.recordPayment}
            </button>
            <button
              onClick={() => onOpenVoiceForCustomer(selectedCustomer.id)}
              className="py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <Mic className="w-4 h-4" />
              <span>{t.voiceAdd}</span>
            </button>
          </div>
        </div>

        {/* Chronological Transaction History */}
        <div className="space-y-2.5">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {t.txHistoryLabel} ({customerTxns.length})
          </h2>
          {customerTxns.map((tx) => {
            const isUdhaar = tx.type === 'udhaar';
            return (
              <div
                key={tx.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-500">{tx.dateLabel} —</span>
                    {tx.syncStatus === 'synced' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-orange-500" />
                    )}
                  </div>
                  <p className="font-bold text-sm text-slate-900 truncate mt-0.5">
                    {tx.itemsSummary}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`font-extrabold text-sm ${
                        isUdhaar ? 'text-orange-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatINR(tx.amount)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isUdhaar
                          ? 'bg-orange-500 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {isUdhaar ? t.badgeUdhaar : t.badgePaid}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => {
                      setEditingTx(tx);
                      setEditItems(tx.itemsSummary);
                      setEditAmount(String(tx.amount));
                    }}
                    className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition"
                    aria-label="Edit transaction"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteTransaction(tx.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-600 transition"
                    aria-label="Delete transaction"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Record Payment Modal */}
        {paymentModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
            <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-lg text-slate-900">Record Payment</h3>
                <button
                  onClick={() => setPaymentModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Amount (₹)</label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full mt-1 px-4 py-3 rounded-2xl border border-slate-300 text-xl font-extrabold text-slate-900"
                  placeholder="500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {(['UPI', 'Cash'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setPayMethod(m)}
                    className={`py-2.5 rounded-xl font-bold text-sm border transition ${
                      payMethod === m
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <button
                onClick={() => {
                  const amt = parseInt(payAmount, 10);
                  if (amt > 0) {
                    onRecordPayment(selectedCustomer.id, amt, payMethod);
                    setPaymentModalOpen(false);
                  }
                }}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-base transition"
              >
                Save Payment
              </button>
            </div>
          </div>
        )}

        {/* Edit Transaction Modal */}
        {editingTx && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
            <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-lg text-slate-900">Edit Entry</h3>
                <button
                  onClick={() => setEditingTx(null)}
                  className="p-1.5 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Description / Items</label>
                <input
                  value={editItems}
                  onChange={(e) => setEditItems(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">Amount (₹)</label>
                <input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-lg font-extrabold"
                />
              </div>
              <button
                onClick={() => {
                  const amt = parseInt(editAmount, 10);
                  if (amt > 0 && editItems.trim()) {
                    onEditTransaction(editingTx.id, editItems.trim(), amt);
                    setEditingTx(null);
                  }
                }}
                className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm transition"
              >
                Update Entry
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="px-4 pt-3 pb-6 space-y-4">
      <h1 className="text-2xl font-extrabold text-slate-900">{t.customerAccounts}</h1>

      {/* Search Bar with Voice Search */}
      <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-2.5">
        <Search className="w-4.5 h-4.5 text-slate-400 shrink-0" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchCustomers}
          className="flex-1 bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
        />
        <button
          onClick={handleVoiceSearch}
          className={`p-1.5 rounded-full transition ${
            isVoiceSearching ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-600 hover:bg-slate-200'
          }`}
          aria-label="Voice search"
        >
          <Mic className="w-4 h-4" />
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5">
          <p className="text-xs font-bold text-slate-600">{t.totalUdhaar}:</p>
          <p className="text-xl font-extrabold text-orange-600 mt-0.5">
            {formatINR(totalUdhaar)}
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
          <p className="text-xs font-bold text-slate-600">{t.collected}:</p>
          <p className="text-xl font-extrabold text-emerald-600 mt-0.5">
            {formatINR(collected)}
          </p>
        </div>
      </div>

      {/* Customer List */}
      <div className="space-y-2.5">
        {filtered.map((cust) => {
          const bal = Math.max(0, getCustomerBalance(cust.id));
          const isDue = bal > 0;
          const reminderMsg = `Namaste ${cust.name} ji, aapka B-Bill Khata balance ${formatINR(
            bal
          )} due hai. Kripya payment karein. Dhanyavaad!`;

          return (
            <div
              key={cust.id}
              className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-xs"
            >
              <button
                onClick={() => onSelectCustomer(cust.id)}
                className="flex items-center gap-3 flex-1 text-left min-w-0"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold text-sm shrink-0 ${cust.avatarColor}`}
                >
                  {cust.initials}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-slate-900 truncate">
                    {localizeDisplayName(cust.name, language)}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`text-sm font-extrabold ${
                        isDue ? 'text-orange-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatINR(bal)}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                        isDue ? 'bg-orange-500' : 'bg-emerald-600'
                      }`}
                    >
                      {isDue ? t.badgeDue : t.badgePaid}
                    </span>
                  </div>
                </div>
              </button>

              <button
                onClick={() => onOpenWhatsApp(cust.name, reminderMsg)}
                className="p-2.5 rounded-full bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 transition shrink-0"
                title={`WhatsApp ${cust.name}`}
              >
                <MessageCircle className="w-4.5 h-4.5" />
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-8 text-sm text-slate-500">
            No matching customers found.
          </div>
        )}
      </div>
    </div>
  );
};

