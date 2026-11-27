import React, { useState, useRef } from 'react';
import {
  Bluetooth,
  Fuel,
  Milestone,
  Cog,
  Wrench,
  Utensils,
  MoreHorizontal,
  Mic,
  MicOff,
  Play,
  Volume2,
  MessageCircle,
  CheckCircle2,
  Clock,
  Pencil,
  X,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  ExpenseCategory,
  LanguageCode,
  Trip,
  TripExpenseItem,
  TripExpenseRecord,
} from '../types';
import { UI_STRINGS } from '../i18n';
import { Waveform } from '../components/Waveform';
import { formatINR } from '../utils/format';
import { parseTripExpenseVoice } from '../utils/voiceParser';
import { speakText, startSpeechRecognition } from '../utils/speech';

interface TripExpensesScreenProps {
  language: LanguageCode;
  trips: Trip[];
  activeTripId: string;
  onSelectTrip: (tripId: string) => void;
  onAddTrip: (route: string, vehicleNumber: string) => void;
  neckbandConnected: boolean;
  onToggleNeckband: () => void;
  tripExpenses: TripExpenseRecord[];
  onAddTripExpense: (payload: {
    tripId: string;
    location: string;
    items: Omit<TripExpenseItem, 'id'>[];
  }) => void;
  onUpdateTripExpense: (
    expenseId: string,
    location: string,
    items: TripExpenseItem[]
  ) => void;
  onDeleteTripExpense: (expenseId: string) => void;
  onOpenWhatsApp: (recipient: string, message: string) => void;
}

const CATEGORIES: {
  id: ExpenseCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
  activeClass: string;
}[] = [
  { id: 'Diesel', label: 'Diesel', icon: Fuel, activeClass: 'bg-emerald-50 border-emerald-500 text-emerald-700' },
  { id: 'Tolls', label: 'Tolls', icon: Milestone, activeClass: 'bg-sky-50 border-sky-500 text-sky-700' },
  { id: 'Spares', label: 'Spares', icon: Cog, activeClass: 'bg-slate-100 border-slate-500 text-slate-800' },
  { id: 'Repairs', label: 'Repairs', icon: Wrench, activeClass: 'bg-orange-50 border-orange-500 text-orange-700' },
  { id: 'Food', label: 'Food', icon: Utensils, activeClass: 'bg-amber-50 border-amber-500 text-amber-700' },
  { id: 'Other', label: 'Other', icon: MoreHorizontal, activeClass: 'bg-purple-50 border-purple-500 text-purple-700' },
];

export const TripExpensesScreen: React.FC<TripExpensesScreenProps> = ({
  language,
  trips,
  activeTripId,
  onSelectTrip,
  onAddTrip,
  neckbandConnected,
  onToggleNeckband,
  tripExpenses,
  onAddTripExpense,
  onUpdateTripExpense,
  onDeleteTripExpense,
  onOpenWhatsApp,
}) => {
  const t = UI_STRINGS[language];
  const activeTrip = trips.find((tr) => tr.id === activeTripId) || trips[0];

  const [addTripOpen, setAddTripOpen] = useState(false);
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [vehicleInput, setVehicleInput] = useState('');

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState(
    'Solapur HP pump pe 8,500 diesel aur 600 puncture.'
  );
  const [activeCategories, setActiveCategories] = useState<ExpenseCategory[]>([
    'Diesel',
    'Repairs',
  ]);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Quick manual category entry modal
  const [quickCat, setQuickCat] = useState<ExpenseCategory | null>(null);
  const [quickLoc, setQuickLoc] = useState('Solapur HP Pump');
  const [quickAmt, setQuickAmt] = useState('');

  // Edit summary modal
  const [editingRecord, setEditingRecord] = useState<TripExpenseRecord | null>(null);
  const [editLocation, setEditLocation] = useState('');
  const [editItems, setEditItems] = useState<TripExpenseItem[]>([]);

  const stopMicRef = useRef<(() => void) | null>(null);

  const latestTripExpense = activeTrip
    ? tripExpenses.find((e) => e.tripId === activeTrip.id) || tripExpenses[0]
    : tripExpenses[0];

  const handleVoiceExpense = (text: string) => {
    setTranscript(text);
    const parsed = parseTripExpenseVoice(text);
    if (parsed.items.length > 0) {
      setActiveCategories(parsed.items.map((i) => i.category));
      onAddTripExpense({
        tripId: activeTrip?.id || 'custom-trip',
        location: parsed.location,
        items: parsed.items,
      });
      const total = parsed.items.reduce((s, i) => s + i.amount, 0);
      speakText(
        `${parsed.location} par ${total} rupaye trip kharch save ho gaya.`,
        language
      );
    }
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopMicRef.current?.();
      setIsListening(false);
      return;
    }
    setIsListening(true);
    stopMicRef.current = startSpeechRecognition(
      language,
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          handleVoiceExpense(text);
        }
      },
      () => {},
      () => setIsListening(false)
    );
  };

  const handlePlaySummary = () => {
    if (!latestTripExpense) return;
    setIsPlayingAudio(true);
    const breakdown = latestTripExpense.items
      .map((i) => `${i.label} ${i.amount} rupaye`)
      .join(', ');
    speakText(
      `Trip ${latestTripExpense.tripRoute}, ${latestTripExpense.location}. ${breakdown}. Total kharch ${latestTripExpense.total} rupaye.`,
      language
    );
    setTimeout(() => setIsPlayingAudio(false), 3000);
  };

  const whatsappSummaryMsg = latestTripExpense
    ? `🚛 *B-Bill Trip Expense Summary*\nTrip: ${latestTripExpense.tripRoute} (${latestTripExpense.vehicleNumber})\nDate: ${latestTripExpense.dateLabel}\nLocation: ${latestTripExpense.location}\n\n${latestTripExpense.items
        .map((i) => `• ${i.label}: ${formatINR(i.amount)}`)
        .join('\n')}\n\n*Total Expense: ${formatINR(latestTripExpense.total)}*\nStatus: ${
        latestTripExpense.syncStatus === 'synced' ? 'Synced ✅' : 'Saved Offline 🟠'
      }`
    : '';

  return (
    <div className="px-4 pt-3 pb-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-900">{t.tripExpenses}</h1>
      </div>

      {/* Active Trip Selector or Add Trip Prompt */}
      <div className="space-y-2">
        {trips.length === 0 ? (
          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-orange-900">No route assigned</p>
              <p className="text-[11px] text-orange-700">
                Add your trip route &amp; vehicle number to start logging
              </p>
            </div>
            <button
              onClick={() => setAddTripOpen(true)}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold shrink-0 transition"
            >
              + Add Trip
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <select
              value={activeTrip?.id || ''}
              onChange={(e) => onSelectTrip(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 outline-none"
            >
              {trips.map((tr) => (
                <option key={tr.id} value={tr.id}>
                  {tr.route} • {tr.vehicleNumber}
                </option>
              ))}
            </select>
            <button
              onClick={() => setAddTripOpen(true)}
              className="px-3 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shrink-0 transition"
            >
              + New Trip
            </button>
          </div>
        )}

        {/* Bluetooth Neckband Mic Connected Toggle */}
        <button
          onClick={onToggleNeckband}
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
            neckbandConnected
              ? 'bg-slate-900 text-white'
              : 'bg-slate-200 text-slate-600'
          }`}
        >
          <Bluetooth
            className={`w-3.5 h-3.5 ${
              neckbandConnected ? 'text-sky-400' : 'text-slate-500'
            }`}
          />
          <span>
            {neckbandConnected
              ? 'Neckband Mic Connected'
              : 'Neckband Disconnected (Tap to Connect)'}
          </span>
        </button>
      </div>

      {/* Voice Waveform + Transcript */}
      <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-xs space-y-3">
        <Waveform active={isListening} />
        <p className="text-center text-sm font-bold text-slate-900 leading-snug">
          “{transcript}”
        </p>
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={handleToggleMic}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition ${
              isListening
                ? 'bg-red-100 text-red-700 animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isListening ? 'Stop Listening' : 'Speak Expense'}</span>
          </button>

          <button
            onClick={() =>
              handleVoiceExpense('Solapur HP pump pe 8,500 diesel aur 600 puncture.')
            }
            className="px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
          >
            Demo Preset
          </button>
        </div>
      </div>

      {/* 6 Category Tiles (3x2 on mobile, 6x1 on sm+) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeCategories.includes(cat.id);
          return (
            <button
              key={cat.id}
              onClick={() => {
                setQuickCat(cat.id);
                setQuickAmt('');
              }}
              className={`rounded-2xl p-3 border flex flex-col items-center justify-center gap-1.5 transition active:scale-95 ${
                isActive
                  ? cat.activeClass
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-bold">{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Trip Summary Card */}
      {!latestTripExpense ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-3xl p-6 text-center space-y-1.5">
          <p className="text-sm font-bold text-slate-700">No trip expenses logged yet</p>
          <p className="text-xs text-slate-500">
            Tap Speak Expense or select a category tile above to log diesel, tolls, or repairs.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl p-4 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">{t.tripSummary}</h2>
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                latestTripExpense.syncStatus === 'synced'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-orange-50 text-orange-700 border border-orange-200'
              }`}
            >
              {latestTripExpense.syncStatus === 'synced' ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : (
                <Clock className="w-3 h-3" />
              )}
              {latestTripExpense.syncStatus === 'synced'
                ? 'Synced'
                : 'Pending Sync (Saved Offline)'}
            </span>
          </div>

          <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2 border border-slate-100">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Date & Location</p>
            <p className="text-sm font-bold text-slate-900">
              {latestTripExpense.dateLabel} • {latestTripExpense.location}
            </p>

            <div className="pt-2 border-t border-slate-200 space-y-2">
              {latestTripExpense.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-900">
                      {formatINR(item.amount)}
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full text-white text-[10px] flex items-center justify-center ${
                        item.category === 'Repairs' ? 'bg-orange-500' : 'bg-emerald-600'
                      }`}
                    >
                      ✓
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-700">Total Expense:</span>
              <span className="text-xl font-extrabold text-slate-900">
                {formatINR(latestTripExpense.total)}
              </span>
            </div>
          </div>

          {/* Play Voice Confirmation */}
          <button
            onClick={handlePlaySummary}
            className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-2.5 flex items-center gap-3 transition"
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0">
              {isPlayingAudio ? <Volume2 className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4 ml-0.5" />}
            </div>
            <div className="flex-1 text-left">
              <p className="text-xs font-bold text-slate-800">Play Voice Confirmation</p>
              <div className="w-full h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                <div
                  className={`h-full bg-slate-900 transition-all duration-1000 ${
                    isPlayingAudio ? 'w-full' : 'w-1/3'
                  }`}
                />
              </div>
            </div>
          </button>

          {/* Edit, Delete & Share Buttons */}
          <div className="grid grid-cols-[1fr_auto_1.5fr] gap-2">
            <button
              onClick={() => {
                setEditingRecord(latestTripExpense);
                setEditLocation(latestTripExpense.location);
                setEditItems(latestTripExpense.items.map((i) => ({ ...i })));
              }}
              className="py-3 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              onClick={() => onDeleteTripExpense(latestTripExpense.id)}
              className="py-3 px-3 rounded-2xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 font-bold text-xs flex items-center justify-center transition"
              aria-label="Delete trip expense"
              title="Delete trip expense"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => onOpenWhatsApp('Fleet Owner', whatsappSummaryMsg)}
              className="py-3 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.shareFleetOwner}</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Category Entry Modal */}
      {quickCat && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900">Add {quickCat} Expense</h3>
              <button
                onClick={() => setQuickCat(null)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Location</label>
              <input
                value={quickLoc}
                onChange={(e) => setQuickLoc(e.target.value)}
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Amount (₹)</label>
              <input
                type="number"
                value={quickAmt}
                onChange={(e) => setQuickAmt(e.target.value)}
                placeholder="450"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-lg font-extrabold"
              />
            </div>
            <button
              onClick={() => {
                const amt = parseInt(quickAmt, 10);
                if (amt > 0) {
                  setActiveCategories([quickCat]);
                  onAddTripExpense({
                    tripId: activeTrip?.id || 'custom-trip',
                    location: quickLoc.trim() || 'Highway Stop',
                    items: [{ category: quickCat, label: quickCat, amount: amt }],
                  });
                  setQuickCat(null);
                }
              }}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Save {quickCat} Expense
            </button>
          </div>
        </div>
      )}

      {/* Edit Trip Summary Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900">Edit Trip Expense</h3>
              <button
                onClick={() => setEditingRecord(null)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Location</label>
              <input
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full mt-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
            <div className="space-y-2 max-h-56 overflow-y-auto">
              {editItems.map((item, idx) => (
                <div key={item.id} className="grid grid-cols-[1.4fr_1fr] gap-2">
                  <input
                    value={item.label}
                    onChange={(e) => {
                      const next = [...editItems];
                      next[idx] = { ...item, label: e.target.value };
                      setEditItems(next);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                  <input
                    type="number"
                    value={item.amount}
                    onChange={(e) => {
                      const next = [...editItems];
                      next[idx] = { ...item, amount: Number(e.target.value) || 0 };
                      setEditItems(next);
                    }}
                    className="px-3 py-2 rounded-xl border border-slate-300 text-sm font-extrabold"
                  />
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                onUpdateTripExpense(editingRecord.id, editLocation.trim(), editItems);
                setEditingRecord(null);
              }}
              className="w-full py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Driver Add Trip Details Modal */}
      {addTripOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 p-0 sm:p-4">
          <div className="w-full max-w-[420px] bg-white rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-slate-900">Add Trip Details</h3>
              <button
                onClick={() => setAddTripOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-slate-500">From</label>
                <input
                  value={fromCity}
                  onChange={(e) => setFromCity(e.target.value)}
                  placeholder="e.g. Pune"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500">To</label>
                <input
                  value={toCity}
                  onChange={(e) => setToCity(e.target.value)}
                  placeholder="e.g. Solapur"
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500">Vehicle Number</label>
              <input
                value={vehicleInput}
                onChange={(e) => setVehicleInput(e.target.value.toUpperCase())}
                placeholder="e.g. MH-12-TR-4821"
                className="w-full mt-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold uppercase"
              />
            </div>
            <button
              onClick={() => {
                if (!fromCity.trim() || !toCity.trim()) return;
                const route = `${fromCity.trim()} → ${toCity.trim()}`;
                const vehicle = vehicleInput.trim() || 'TRUCK-01';
                onAddTrip(route, vehicle);
                setFromCity('');
                setToCity('');
                setVehicleInput('');
                setAddTripOpen(false);
              }}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm"
            >
              Start Trip
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

