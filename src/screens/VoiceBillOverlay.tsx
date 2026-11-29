import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  Mic,
  MicOff,
  Pencil,
  RotateCcw,
  Volume2,
  UserPlus,
  Check,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { Customer, LanguageCode, ShopItem, TabId, TxType } from '../types';
import { LANGUAGES, UI_STRINGS } from '../i18n';
import { Waveform } from '../components/Waveform';
import { parseUniversalVoiceIntent } from '../utils/voiceParser';
import {
  buildVoiceConfirmation,
  buildVoiceSampleGreeting,
  getBestVoiceForLanguage,
  getVoicesForLanguage,
  setPreferredVoiceForLanguage,
  speakText,
  startSpeechRecognition,
} from '../utils/speech';
import { formatINR } from '../utils/format';

interface VoiceBillOverlayProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  customers: Customer[];
  shopItems: ShopItem[];
  initialCustomerId?: string;
  onClose: () => void;
  onSaveBill: (payload: {
    customerId?: string;
    newCustomerName?: string;
    itemsSummary: string;
    amount: number;
    type: TxType;
  }) => { savedCustomerName: string; newBalance: number };
  onCorrectLastAmount: (
    fromAmt: number,
    toAmt: number,
    preferredCustomerId?: string
  ) => {
    updatedCustomerName: string;
    newBalance: number;
  } | null;
  onNavigateTab: (tab: TabId) => void;
  onOpenCustomer: (customerId: string) => void;
  onOpenShopCatalog: () => void;
  onOpenSync: () => void;
  onAddShopItem: (name: string, price: number) => void;
  onSendBillWhatsApp: (targetName: string) => void;
  onRecordPayment: (customerId: string, amount: number, method: 'Cash' | 'UPI') => void;
  onAddMemoryNote: (note: string) => void;
  onSwitchPersona: (persona: 'shop' | 'driver' | 'buyer') => void;
  onOpenModal: (modal: 'memory_bot' | 'whatsapp_bot' | 'login' | 'replay_splash') => void;
  onSyncNow: () => void;
  onToggleOffline: (offline: boolean) => void;
  onAddTrip: (route: string, vehicleNumber: string) => void;
  onPayQRViaUPI: () => void;
  onDeleteLastTx: () => void;
  onGoToGeneratedBill: (items: { name: string; price: number }[], customerName: string) => void;
  onAddTripExpense: (location: string, items: { category: 'Diesel' | 'Tolls' | 'Spares' | 'Repairs' | 'Food' | 'Other'; label: string; amount: number }[]) => void;
}

const PRESETS = [
  {
    id: 'preset-ramesh',
    label: 'Bill: "Ramesh ko 240 baaki"',
    text: 'Ramesh ko do kilo atta aur tel diya, 240 baaki likh lo.',
  },
  {
    id: 'preset-add-item',
    label: 'Add Item: "Add item Sugar 60"',
    text: 'Add item Sugar 60',
  },
  {
    id: 'preset-send-bill',
    label: 'Send: "Send bill to Customer"',
    text: 'Send bill to Customer',
  },
  {
    id: 'preset-direct-qr',
    label: 'Direct: "Open QR page"',
    text: 'Open QR page',
  },
  {
    id: 'preset-direct-trip',
    label: 'Direct: "Open Trip Expenses"',
    text: 'Open Trip Expenses',
  },
  {
    id: 'preset-correct',
    label: 'Fix: "240 nahi, 340 tha"',
    text: '240 nahi, 340 tha',
  },
];

export const VoiceBillOverlay: React.FC<VoiceBillOverlayProps> = ({
  language,
  onChangeLanguage,
  customers,
  shopItems,
  initialCustomerId,
  onClose,
  onSaveBill,
  onCorrectLastAmount,
  onNavigateTab,
  onOpenCustomer,
  onOpenShopCatalog,
  onOpenSync,
  onAddShopItem,
  onSendBillWhatsApp,
  onRecordPayment,
  onAddMemoryNote,
  onSwitchPersona,
  onOpenModal,
  onSyncNow,
  onToggleOffline,
  onAddTrip,
  onPayQRViaUPI,
  onDeleteLastTx,
  onGoToGeneratedBill,
  onAddTripExpense,
}) => {
  const t = UI_STRINGS[language];
  const initialCustomer = customers.find((c) => c.id === initialCustomerId);

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState<string>(
    initialCustomer ? `${initialCustomer.name} ko ` : ''
  );
  const [customCmd, setCustomCmd] = useState('');
  const [micError, setMicError] = useState<string | null>(null);

  const [customerName, setCustomerName] = useState(initialCustomer?.name || '');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | undefined>(
    initialCustomer?.id
  );
  const [isUnknownCustomer, setIsUnknownCustomer] = useState(false);
  const [createNewMode, setCreateNewMode] = useState(false);

  const [itemsSummary, setItemsSummary] = useState('');
  const [billItems, setBillItems] = useState<{ id: string; name: string; price: number }[]>([]);
  const [amount, setAmount] = useState<number>(0);
  const [billType, setBillType] = useState<TxType>('udhaar');
  const [isEditing, setIsEditing] = useState(false);

  const [unclearToken, setUnclearToken] = useState<string | undefined>(undefined);
  const [disambiguationOptions, setDisambiguationOptions] = useState<number[]>([]);
  const [disambiguationPrompt, setDisambiguationPrompt] = useState<string>('');

  const [confirmationBanner, setConfirmationBanner] = useState<{
    badge: string;
    spokenText: string;
    balanceInfo?: string;
  } | null>(null);

  const stopMicRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopMicRef.current?.();
    };
  }, []);

  const applyTranscript = (text: string) => {
    setTranscript(text);
    setConfirmationBanner(null);
    const intent = parseUniversalVoiceIntent(text, customers, shopItems);

    if (intent.kind === 'cancel') {
      stopMicRef.current?.();
      setIsListening(false);
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore
      }
      onClose();
      return;
    }

    if (intent.kind === 'unclear') {
      setMicError(intent.reason);
      setDisambiguationPrompt(intent.reason);
      setDisambiguationOptions([]);
      speakText(intent.reason, language);
      return;
    }

    if (intent.kind === 'navigate_tab') {
      speakText(`Opening ${intent.label}`, language);
      onClose();
      onNavigateTab(intent.tab);
      return;
    }

    if (intent.kind === 'open_customer') {
      speakText(`Opening ${intent.customerName}`, language);
      onClose();
      onOpenCustomer(intent.customerId);
      return;
    }

    if (intent.kind === 'open_shop_catalog') {
      speakText('Opening Shop Items and Prices', language);
      onClose();
      onOpenShopCatalog();
      return;
    }

    if (intent.kind === 'open_sync') {
      speakText('Opening Sync Status', language);
      onClose();
      onOpenSync();
      return;
    }

    if (intent.kind === 'add_shop_item') {
      onAddShopItem(intent.name, intent.price);
      const msg = `Added ${intent.name} at ${intent.price} rupees to your shop items.`;
      setConfirmationBanner({
        badge: `Item Added: ${intent.name} (${formatINR(intent.price)})`,
        spokenText: msg,
      });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'send_bill_whatsapp') {
      speakText(`Preparing bill to send to ${intent.targetName}`, language);
      onClose();
      onSendBillWhatsApp(intent.targetName);
      return;
    }

    if (intent.kind === 'record_payment') {
      if (intent.customerId) {
        onRecordPayment(intent.customerId, intent.amount, intent.method);
        const msg = `Recorded ${intent.amount} rupees ${intent.method} payment from ${intent.customerName}.`;
        setConfirmationBanner({
          badge: `Payment Recorded: ${formatINR(intent.amount)} (${intent.method})`,
          spokenText: msg,
        });
        speakText(msg, language);
      } else {
        const msg = `Customer not found for ${intent.amount} rupees payment. Please say an existing customer name.`;
        setDisambiguationPrompt(msg);
        setDisambiguationOptions([]);
        setMicError(msg);
        speakText(msg, language);
      }
      return;
    }

    if (intent.kind === 'add_memory_note') {
      onAddMemoryNote(intent.note);
      const msg = `Remembered: ${intent.note}`;
      setConfirmationBanner({
        badge: 'Saved to Memory Bot',
        spokenText: msg,
      });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'switch_persona') {
      const label =
        intent.persona === 'shop'
          ? 'Kirana mode'
          : intent.persona === 'driver'
            ? 'Driver mode'
            : 'Buyer mode';
      speakText(`Switching to ${label}`, language);
      onClose();
      onSwitchPersona(intent.persona);
      return;
    }

    if (intent.kind === 'switch_language') {
      onChangeLanguage(intent.language);
      const msg = buildVoiceSampleGreeting(intent.language);
      setConfirmationBanner({
        badge: `Language Switched: ${intent.label}`,
        spokenText: msg,
      });
      speakText(msg, intent.language);
      return;
    }

    if (intent.kind === 'open_modal') {
      speakText('Opening now', language);
      onClose();
      onOpenModal(intent.modal);
      return;
    }

    if (intent.kind === 'sync_now') {
      onSyncNow();
      const msg = 'All offline records synced.';
      setConfirmationBanner({ badge: 'Synced', spokenText: msg });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'toggle_offline') {
      onToggleOffline(intent.offline);
      const msg = intent.offline ? 'Offline mode enabled.' : 'Online mode enabled.';
      setConfirmationBanner({ badge: msg, spokenText: msg });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'add_trip') {
      onAddTrip(intent.route, intent.vehicleNumber);
      const msg = `Started trip ${intent.route} for ${intent.vehicleNumber}.`;
      setConfirmationBanner({ badge: `Trip Started: ${intent.route}`, spokenText: msg });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'pay_qr_upi') {
      onPayQRViaUPI();
      const msg = 'QR bill marked as paid via UPI.';
      setConfirmationBanner({ badge: 'PAID via UPI ✓', spokenText: msg });
      speakText(msg, language);
      return;
    }

    if (intent.kind === 'delete_last_tx') {
      speakText('Please confirm deleting the last bill.', language);
      onClose();
      onDeleteLastTx();
      return;
    }

    if (intent.kind === 'help_feature') {
      setConfirmationBanner({
        badge: intent.title,
        spokenText: intent.answer,
      });
      speakText(intent.answer, language);
      return;
    }

    if (intent.kind === 'trip_expense') {
      const total = intent.parsed.items.reduce((s, i) => s + i.amount, 0);
      if (intent.parsed.items.length > 0) {
        onAddTripExpense(intent.parsed.location, intent.parsed.items);
      }
      const msg = `${intent.parsed.location} par ${total} rupaye trip expense save ho gaya.`;
      setConfirmationBanner({
        badge: `Trip Expense Saved (${formatINR(total)})`,
        spokenText: msg,
      });
      speakText(msg, language);
      return;
    }

    const parsed = intent.parsed;

    if (parsed.isCorrection && parsed.correctionFrom && parsed.correctionTo) {
      const draftIdx = billItems.findIndex((bi) => bi.price === parsed.correctionFrom);
      if (draftIdx !== -1) {
        const updatedDraft = billItems.map((bi, idx) =>
          idx === draftIdx ? { ...bi, price: parsed.correctionTo! } : bi
        );
        setBillItems(updatedDraft);
        const nextTotal = updatedDraft.reduce((s, i) => s + i.price, 0);
        setAmount(nextTotal);
        setUnclearToken(undefined);
        setDisambiguationOptions([]);
        const spokenMsg = `Updated item to ${parsed.correctionTo} rupees. Total is ${nextTotal} rupees.`;
        setConfirmationBanner({
          badge: `Item Updated: ${formatINR(parsed.correctionFrom)} → ${formatINR(parsed.correctionTo)}`,
          spokenText: spokenMsg,
        });
        speakText(spokenMsg, language);
        return;
      }

      const res = onCorrectLastAmount(
        parsed.correctionFrom,
        parsed.correctionTo,
        selectedCustomerId
      );
      setAmount(parsed.correctionTo);
      setUnclearToken(undefined);
      setDisambiguationOptions([]);
      const spokenMsg = res
        ? buildVoiceConfirmation(
          language,
          res.updatedCustomerName,
          parsed.correctionTo,
          true
        )
        : `Updated preview amount from ${parsed.correctionFrom} to ${parsed.correctionTo} rupees.`;
      setConfirmationBanner({
        badge: res
          ? `Ledger Updated: ${formatINR(parsed.correctionFrom)} → ${formatINR(
            parsed.correctionTo
          )}`
          : `Preview Updated: ${formatINR(parsed.correctionFrom)} → ${formatINR(
            parsed.correctionTo
          )}`,
        spokenText: spokenMsg,
        balanceInfo: res ? `Updated Balance: ${formatINR(res.newBalance)} Due` : undefined,
      });
      speakText(spokenMsg, language);
      return;
    }

    if (parsed.customerName && parsed.customerName !== 'Walk-in Customer') {
      setCustomerName(parsed.customerName);
      setSelectedCustomerId(parsed.matchedCustomerId);
      setIsUnknownCustomer(parsed.isUnknownCustomer);
      setCreateNewMode(false);
    } else if (!customerName) {
      setCustomerName(parsed.customerName);
      setSelectedCustomerId(parsed.matchedCustomerId);
      setIsUnknownCustomer(parsed.isUnknownCustomer);
    }

    const itemPrice = parsed.amount ?? 0;
    const newEntry = {
      id: `vitem-${Date.now()}`,
      name: parsed.itemsSummary,
      price: itemPrice,
    };
    const nextList = [...billItems, newEntry];
    setBillItems(nextList);
    setItemsSummary(nextList.map((i) => i.name).join(', '));
    setAmount(nextList.reduce((s, i) => s + i.price, 0));
    setBillType(parsed.type);
    setUnclearToken(parsed.unclearToken);
    setDisambiguationOptions(parsed.disambiguationOptions || []);
    setDisambiguationPrompt(parsed.disambiguationPrompt || '');
    speakText(
      `Added ${parsed.itemsSummary}${itemPrice > 0 ? `, ${itemPrice} rupees` : ''}. Speak next item or tap Generate Bill.`,
      language
    );
  };

  const handleToggleMic = () => {
    if (isListening) {
      stopMicRef.current?.();
      setIsListening(false);
      return;
    }
    setMicError(null);
    setTranscript('Listening... Speak now');
    setIsListening(true);
    stopMicRef.current = startSpeechRecognition(
      language,
      (text, isFinal) => {
        setTranscript(text);
        if (isFinal) {
          applyTranscript(text);
        }
      },
      (err) => {
        setMicError(err);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const handleRepeatUnclear = () => {
    const promptMsg = unclearToken
      ? `Kripya ${unclearToken} rupaye dobara bolein.`
      : 'Kripya rakam dobara bolein.';
    speakText(promptMsg, language);
    handleToggleMic();
  };

  const hasUnresolvedAmount = Boolean(unclearToken && disambiguationOptions.length > 0);
  const missingCustomerForUdhaar = billType === 'udhaar' && !customerName.trim();
  const canSave = amount > 0 && !hasUnresolvedAmount && !missingCustomerForUdhaar;

  const handleSave = () => {
    if (!canSave) return;
    const summaryText =
      billItems.length > 0
        ? billItems.map((i) => i.name).join(', ')
        : itemsSummary.trim() || 'Groceries';
    const result = onSaveBill({
      customerId: createNewMode ? undefined : selectedCustomerId,
      newCustomerName:
        createNewMode || isUnknownCustomer || !selectedCustomerId
          ? customerName.trim() || 'New Customer'
          : undefined,
      itemsSummary: summaryText,
      amount,
      type: billType,
    });
    const spoken = buildVoiceConfirmation(
      language,
      result.savedCustomerName,
      amount,
      billType === 'udhaar'
    );
    speakText(spoken, language);
    const finalItems =
      billItems.length > 0
        ? billItems.map((i) => ({ name: i.name, price: i.price }))
        : [{ name: summaryText, price: amount }];
    onGoToGeneratedBill(finalItems, result.savedCustomerName);
    onClose();
  };

  const renderHighlightedTranscript = () => {
    if (!unclearToken || !transcript.includes(unclearToken)) {
      return <span>{transcript}</span>;
    }
    const parts = transcript.split(unclearToken);
    return (
      <>
        {parts[0]}
        <mark className="bg-orange-100 text-orange-700 font-bold px-1.5 py-0.5 rounded-md border border-orange-300">
          {unclearToken}
        </mark>
        {parts.slice(1).join(unclearToken)}
      </>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-[420px] h-full sm:h-[92vh] sm:rounded-3xl bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white">
          <button
            onClick={onClose}
            className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-700 transition"
            aria-label="Back"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="font-bold text-base text-slate-900">{t.newVoiceBill}</h2>
          <button
            onClick={handleToggleMic}
            className={`p-2 rounded-full transition ${isListening
              ? 'bg-red-100 text-red-600 animate-pulse'
              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              }`}
            aria-label="Toggle Microphone"
          >
            {isListening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar">
          {/* Language Switcher Pills + Per-Language Smooth Voice Model Selector */}
          <div>
            <div className="flex items-center justify-between mb-2 gap-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Language &amp; Voice Model
              </p>
              <button
                onClick={() => speakText(buildVoiceSampleGreeting(language), language)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold transition"
                title="Test smooth voice in selected language"
              >
                <Volume2 className="w-3 h-3 text-emerald-400" />
                <span className="truncate max-w-[155px]">
                  {getBestVoiceForLanguage(language).label}
                </span>
              </button>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    onChangeLanguage(l.code);
                    speakText(buildVoiceSampleGreeting(l.code), l.code);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition ${language === l.code
                    ? 'bg-emerald-50 border-emerald-600 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
            {getVoicesForLanguage(language).length > 1 && (
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-500 shrink-0">
                  Voice Model:
                </span>
                <select
                  value={getBestVoiceForLanguage(language).voice?.voiceURI || ''}
                  onChange={(e) => {
                    setPreferredVoiceForLanguage(language, e.target.value);
                    speakText(buildVoiceSampleGreeting(language), language);
                  }}
                  className="flex-1 px-2.5 py-1 rounded-xl border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 outline-none"
                >
                  {getVoicesForLanguage(language).map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Live Transcript Bubble */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-start gap-2.5">
              <button
                onClick={handleToggleMic}
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 transition ${isListening
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                aria-label="Tap to Speak"
              >
                <Mic className="w-4 h-4" />
              </button>
              <p className="text-sm font-medium text-slate-800 leading-relaxed flex-1">
                {transcript ? (
                  renderHighlightedTranscript()
                ) : (
                  <span className="text-slate-400">
                    Tap the mic and speak (e.g., “Ramesh ko 2 kg atta diya, 120 udhaar”)
                  </span>
                )}
              </p>
            </div>
            {unclearToken && (
              <div className="flex justify-end">
                <button
                  onClick={handleRepeatUnclear}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-orange-300 text-orange-700 text-xs font-bold hover:bg-orange-50 transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  Repeat Unclear Word
                </button>
              </div>
            )}
            {micError && (
              <p className="text-xs text-orange-600 font-medium">{micError}</p>
            )}
          </div>

          {/* Typed Command Fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (customCmd.trim()) {
                applyTranscript(customCmd.trim());
                setCustomCmd('');
              }
            }}
            className="flex gap-2"
          >
            <input
              value={customCmd}
              onChange={(e) => setCustomCmd(e.target.value)}
              placeholder='Type any command (e.g. "Record payment 500 from Rajesh")'
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-800 outline-none focus:border-slate-900"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
            >
              Run
            </button>
          </form>

          {/* Waveform */}
          <div className="py-1 flex flex-col items-center">
            <Waveform active={isListening} />
            <span className="text-[11px] font-semibold text-slate-400 mt-1">
              {isListening ? t.listening : 'Tap mic or select a voice preset below'}
            </span>
          </div>

          {/* Noisy-Environment Disambiguation Box */}
          {disambiguationOptions.length > 0 && (
            <div className="bg-orange-50/90 border border-orange-200 rounded-2xl p-3.5 text-center space-y-2.5">
              <div className="flex items-center justify-center gap-1.5 text-slate-900 font-bold text-sm">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <span>{disambiguationPrompt}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                {disambiguationOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      setAmount(opt);
                      setUnclearToken(undefined);
                    }}
                    className={`px-5 py-2 rounded-full text-sm font-extrabold border transition ${amount === opt
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50'
                      }`}
                  >
                    {formatINR(opt)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Confirmation Banner (after save or correction) */}
          {confirmationBanner && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                <Check className="w-3.5 h-3.5" />
                {confirmationBanner.badge}
              </div>
              <div className="flex items-start gap-2.5">
                <button
                  onClick={() => speakText(confirmationBanner.spokenText, language)}
                  className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shrink-0"
                  title="Replay Voice Confirmation"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    “{confirmationBanner.spokenText}”
                  </p>
                  {confirmationBanner.balanceInfo && (
                    <p className="text-xs font-bold text-orange-600 mt-0.5">
                      {confirmationBanner.balanceInfo}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* New or Existing Customer Card */}
          {isUnknownCustomer && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
              <p className="text-xs font-bold text-slate-800">New or Existing Customer?</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    const first = customers[0];
                    if (first) {
                      setSelectedCustomerId(first.id);
                      setCustomerName(first.name);
                      setIsUnknownCustomer(false);
                      setCreateNewMode(false);
                    }
                  }}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white hover:border-slate-400 text-left transition"
                >
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {customers[0]?.name}
                  </p>
                  <p className="text-[11px] text-orange-600 font-semibold">Existing Profile</p>
                </button>
                <button
                  onClick={() => setCreateNewMode(true)}
                  className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2 ${createNewMode
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-slate-400'
                    }`}
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-bold">Create “{customerName}”</span>
                </button>
              </div>
            </div>
          )}

          {/* Bill Preview Card (Only shown once items/customer/amount are spoken or edited) */}
          {(customerName || itemsSummary || amount > 0 || isEditing) && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Bill Preview
                </span>
                <button
                  onClick={() => setIsEditing((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 hover:text-slate-900"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {isEditing ? 'Done' : 'Edit'}
                </button>
              </div>

              {isEditing ? (
                <div className="space-y-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">Customer</label>
                    <input
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500">Items</label>
                    <input
                      value={itemsSummary}
                      onChange={(e) => setItemsSummary(e.target.value)}
                      className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">Amount (₹)</label>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(Number(e.target.value) || 0)}
                        className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-500">Type</label>
                      <select
                        value={billType}
                        onChange={(e) => setBillType(e.target.value as TxType)}
                        className="w-full mt-0.5 px-3 py-2 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                      >
                        <option value="udhaar">Udhaar (Credit)</option>
                        <option value="paid">Paid</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-base text-slate-900">
                        {customerName || 'New Customer'}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {billItems.length} item(s) added — speak more or tap Generate Bill
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold mb-1 ${billType === 'udhaar'
                          ? 'bg-orange-500 text-white'
                          : 'bg-emerald-600 text-white'
                          }`}
                      >
                        {billType === 'udhaar' ? 'Udhaar' : 'Paid'}
                      </span>
                      <p className="text-xl font-extrabold text-slate-900">{formatINR(amount)}</p>
                    </div>
                  </div>

                  {billItems.length > 0 && (
                    <div className="border-t border-slate-100 pt-2 space-y-1">
                      {billItems.map((bi) => (
                        <div
                          key={bi.id}
                          className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-2.5 py-1.5"
                        >
                          <span className="font-semibold text-slate-800 truncate">{bi.name}</span>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-bold text-slate-900">{formatINR(bi.price)}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const next = billItems.filter((x) => x.id !== bi.id);
                                setBillItems(next);
                                setItemsSummary(next.map((i) => i.name).join(', '));
                                setAmount(next.reduce((s, i) => s + i.price, 0));
                              }}
                              className="text-slate-400 hover:text-red-600 font-bold px-1"
                              aria-label="Remove item"
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* One-Tap Voice Presets for Reliable Demo */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>One-Tap Voice Simulation Presets</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => applyTranscript(p.text)}
                  className="text-left px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="p-4 border-t border-slate-100 bg-white space-y-2">
          {hasUnresolvedAmount && (
            <p className="text-[11px] font-bold text-orange-600 text-center">
              Tap {disambiguationOptions.map((o) => formatINR(o)).join(' or ')} above to confirm the uncertain amount before saving.
            </p>
          )}
          {missingCustomerForUdhaar && !hasUnresolvedAmount && (
            <p className="text-[11px] font-bold text-orange-600 text-center">
              Please enter or speak a customer name for Udhaar.
            </p>
          )}
          <button
            onClick={handleSave}
            disabled={!canSave}
            className={`w-full py-3.5 rounded-2xl font-extrabold text-base flex items-center justify-center gap-2 transition ${canSave
              ? 'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white shadow-md shadow-emerald-600/20'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
          >
            <span>Generate Bill &amp; Go to Bill ({formatINR(amount)}) →</span>
          </button>
        </div>
      </div>
    </div>
  );
};

