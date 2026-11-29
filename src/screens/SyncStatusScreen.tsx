import React from 'react';
import {
  ChevronLeft,
  CloudOff,
  CheckCircle2,
  Clock,
  ShieldCheck,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Transaction, TripExpenseRecord } from '../types';
import { formatINR } from '../utils/format';

interface SyncStatusScreenProps {
  isOffline: boolean;
  onToggleOffline: () => void;
  transactions: Transaction[];
  tripExpenses: TripExpenseRecord[];
  onSyncNow: () => void;
  onResetDemo: () => void;
  onLoadSampleData: () => void;
  onDeleteTransaction: (txId: string) => void;
  onDeleteTripExpense: (expId: string) => void;
  onClose: () => void;
}

export const SyncStatusScreen: React.FC<SyncStatusScreenProps> = ({
  isOffline,
  onToggleOffline,
  transactions,
  tripExpenses,
  onSyncNow,
  onResetDemo,
  onLoadSampleData,
  onDeleteTransaction,
  onDeleteTripExpense,
  onClose,
}) => {
  const pendingTxns = transactions.filter((t) => t.syncStatus !== 'synced');
  const pendingExps = tripExpenses.filter((e) => e.syncStatus !== 'synced');
  const totalPending = pendingTxns.length + pendingExps.length;

  const combinedRecords = [
    ...tripExpenses.map((e) => ({
      id: e.id,
      kind: 'expense' as const,
      title: `${e.location} — ${formatINR(e.total)}`,
      subtitle: `Trip Expense • ${e.tripRoute}`,
      status: e.syncStatus,
    })),
    ...transactions.slice(0, 8).map((tx) => ({
      id: tx.id,
      kind: 'transaction' as const,
      title: `${tx.customerName} — ${formatINR(tx.amount)}`,
      subtitle: tx.type === 'udhaar' ? 'Udhaar' : 'Paid',
      status: tx.syncStatus,
    })),
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-[420px] h-full sm:h-[92vh] sm:rounded-3xl bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Top Banner */}
        <div
          className={`px-4 py-3.5 flex items-center justify-between text-white transition-colors ${
            isOffline ? 'bg-orange-600' : 'bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-1.5 -ml-1.5 rounded-full hover:bg-white/15 transition"
              aria-label="Close"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              {isOffline && <CloudOff className="w-4 h-4" />}
              <span className="font-extrabold text-sm">
                {isOffline
                  ? `Offline Mode • ${totalPending} Records Saved Locally`
                  : `Online • ${totalPending} Pending Sync`}
              </span>
            </div>
          </div>
        </div>

        {/* Offline Mode Toggle Card */}
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
          <div>
            <p className="font-extrabold text-sm text-slate-900">Offline Mode Simulation</p>
            <p className="text-xs text-slate-500">
              Test creating bills & expenses without internet
            </p>
          </div>
          <button
            onClick={onToggleOffline}
            className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
              isOffline ? 'bg-orange-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
            aria-label="Toggle Offline Mode"
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
          </button>
        </div>

        {/* Records List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 no-scrollbar">
          {combinedRecords.length === 0 ? (
            <div className="border border-dashed border-slate-300 rounded-2xl p-6 text-center text-xs text-slate-500">
              No records saved yet.
            </div>
          ) : (
            combinedRecords.map((rec) => {
            const isSynced = rec.status === 'synced';
            const badgeText =
              rec.status === 'synced'
                ? 'Synced'
                : rec.status === 'pending'
                ? 'Pending Sync'
                : 'Saved Locally';

            return (
              <div
                key={rec.id}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between gap-2 shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-slate-900 truncate">{rec.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span
                      className={`text-xs font-bold ${
                        rec.subtitle === 'Udhaar' ? 'text-orange-600' : 'text-emerald-600'
                      }`}
                    >
                      {rec.subtitle}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{rec.id}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex flex-col items-end gap-1">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        isSynced
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-orange-50 text-orange-700 border border-orange-200'
                      }`}
                    >
                      {badgeText}
                    </span>
                    {isSynced ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-orange-500" />
                    )}
                  </div>
                  <button
                    onClick={() =>
                      rec.kind === 'expense'
                        ? onDeleteTripExpense(rec.id)
                        : onDeleteTransaction(rec.id)
                    }
                    className="p-2 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-600 transition"
                    aria-label="Delete record"
                    title="Delete record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
          )}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-100 bg-white space-y-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div className="text-xs font-semibold text-slate-800">
              <p>Auto-syncs when online</p>
              <p className="text-slate-600">Duplicate protection active (Unique TXN IDs)</p>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onLoadSampleData}
              className="py-3.5 px-3 rounded-2xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center gap-1 transition"
              title="Load realistic sample demo records"
            >
              Load Demo
            </button>
            <button
              onClick={onResetDemo}
              className="py-3.5 px-3 rounded-2xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-1 transition"
              title="Clear all records"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              onClick={onSyncNow}
              className="flex-1 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Sync Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

