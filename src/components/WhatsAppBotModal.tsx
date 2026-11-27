import React, { useState } from 'react';
import { X, Mic, Send, CheckCheck, Volume2, MessageCircle } from 'lucide-react';
import { Customer, LanguageCode, TxType } from '../types';
import { parseRetailerVoiceCommand, parseTripExpenseVoice } from '../utils/voiceParser';
import { speakText } from '../utils/speech';
import { formatINR } from '../utils/format';

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  isVoiceNote?: boolean;
  text: string;
  cardTitle?: string;
  cardBody?: string;
  time: string;
}

interface WhatsAppBotModalProps {
  language: LanguageCode;
  customers: Customer[];
  onClose: () => void;
  onSaveBillFromBot: (payload: {
    customerId?: string;
    newCustomerName?: string;
    itemsSummary: string;
    amount: number;
    type: TxType;
  }) => { savedCustomerName: string; newBalance: number };
  onCorrectLastAmount: (fromAmt: number, toAmt: number) => {
    updatedCustomerName: string;
    newBalance: number;
  } | null;
  onAddTripExpenseFromBot: (payload: {
    location: string;
    items: { category: 'Diesel' | 'Tolls' | 'Spares' | 'Repairs' | 'Food' | 'Other'; label: string; amount: number }[];
  }) => void;
}

const VOICE_NOTE_PRESETS = [
  {
    label: '🎤 "Sunita aunty ko 240 baaki"',
    text: 'Sunita aunty ko do kilo atta aur tel diya, 240 baaki likh lo.',
    kind: 'shop' as const,
  },
  {
    label: '🎤 "240 nahi, 340 tha"',
    text: '240 nahi, 340 tha',
    kind: 'shop' as const,
  },
  {
    label: '🎤 "Solapur HP pump pe 8,500 diesel"',
    text: 'Solapur HP pump pe 8,500 diesel aur 600 puncture.',
    kind: 'driver' as const,
  },
];

export const WhatsAppBotModal: React.FC<WhatsAppBotModalProps> = ({
  language,
  customers,
  onClose,
  onSaveBillFromBot,
  onCorrectLastAmount,
  onAddTripExpenseFromBot,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-1',
      sender: 'bot',
      text: 'Namaste! 🙏 Send a 3-second voice note or tap a preset below. B-Bill will auto-create your bill, update Khata, or log highway trip expenses.',
      time: '10:02 AM',
    },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSendCommand = (text: string, isVoiceNote = true, kindHint?: 'shop' | 'driver') => {
    if (!text.trim()) return;
    const now = 'Just now';

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      isVoiceNote,
      text,
      time: now,
    };

    const lower = text.toLowerCase();
    const isDriver =
      kindHint === 'driver' ||
      lower.includes('diesel') ||
      lower.includes('puncture') ||
      lower.includes('toll') ||
      lower.includes('pump');

    let botReply: ChatMessage;

    if (isDriver) {
      const parsedTrip = parseTripExpenseVoice(text);
      const total = parsedTrip.items.reduce((s, i) => s + i.amount, 0);
      if (parsedTrip.items.length > 0) {
        onAddTripExpenseFromBot({
          location: parsedTrip.location,
          items: parsedTrip.items,
        });
      }
      const spoken = `${parsedTrip.location} par ${total} rupaye trip kharch save ho gaya.`;
      speakText(spoken, language);
      botReply = {
        id: `b-${Date.now() + 1}`,
        sender: 'bot',
        text: `✅ *Trip Expense Logged!*`,
        cardTitle: `🚛 ${parsedTrip.location}`,
        cardBody: `${parsedTrip.items
          .map((i) => `• ${i.label}: ${formatINR(i.amount)}`)
          .join('\n')}\nTotal: ${formatINR(total)} (Ready to forward to Fleet Owner)`,
        time: now,
      };
    } else {
      const parsed = parseRetailerVoiceCommand(text, customers);
      if (parsed.isCorrection && parsed.correctionFrom && parsed.correctionTo) {
        const res = onCorrectLastAmount(parsed.correctionFrom, parsed.correctionTo);
        const spoken = `${res?.updatedCustomerName || 'Customer'} ka bill ${
          parsed.correctionTo
        } rupaye update kar diya.`;
        speakText(spoken, language);
        botReply = {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: `🔄 *Updated Right Away!*`,
          cardTitle: `${res?.updatedCustomerName || 'Account'} Updated`,
          cardBody: `Amount: ${formatINR(parsed.correctionFrom)} → ${formatINR(
            parsed.correctionTo
          )}\nNew Due: ${formatINR(res?.newBalance ?? parsed.correctionTo)}`,
          time: now,
        };
      } else {
        const amt = parsed.amount || 240;
        const saved = onSaveBillFromBot({
          customerId: parsed.matchedCustomerId,
          newCustomerName: parsed.isUnknownCustomer ? parsed.customerName : undefined,
          itemsSummary: parsed.itemsSummary,
          amount: amt,
          type: parsed.type,
        });
        const spoken = `${saved.savedCustomerName} ke khata mein ${amt} rupaye ${
          parsed.type === 'udhaar' ? 'udhaar' : 'paid'
        } add kar diye.`;
        speakText(spoken, language);
        botReply = {
          id: `b-${Date.now() + 1}`,
          sender: 'bot',
          text: `✅ *Bill Created & Added to Khata!*`,
          cardTitle: `${saved.savedCustomerName} • ${formatINR(amt)}`,
          cardBody: `Items: ${parsed.itemsSummary}\nStatus: ${
            parsed.type === 'udhaar' ? 'Udhaar (Credit)' : 'Paid'
          }\nTotal Due: ${formatINR(saved.newBalance)}`,
          time: now,
        };
      }
    }

    setMessages((prev) => [...prev, userMsg, botReply]);
    setInputText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-[420px] h-full sm:h-[90vh] sm:rounded-3xl bg-[#EFEAE2] shadow-2xl flex flex-col overflow-hidden">
        {/* WhatsApp-style Header */}
        <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-500 flex items-center justify-center font-extrabold text-sm">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">B-Bill Voice Bot</p>
              <p className="text-[11px] text-emerald-200">Online • Instant Voice Billing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/15 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 no-scrollbar">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-xs text-xs space-y-1.5 ${
                  m.sender === 'user'
                    ? 'bg-[#D9FDD3] text-slate-900 rounded-tr-xs'
                    : 'bg-white text-slate-900 rounded-tl-xs'
                }`}
              >
                {m.isVoiceNote && (
                  <div className="flex items-center gap-2 text-emerald-700 font-bold pb-1 border-b border-emerald-200/70">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Voice Note • 0:03</span>
                  </div>
                )}
                <p className="font-medium leading-relaxed">{m.text}</p>
                {m.cardTitle && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{m.cardTitle}</span>
                      <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <p className="text-[11px] text-slate-600 whitespace-pre-line leading-snug">
                      {m.cardBody}
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-end gap-1 text-[10px] text-slate-400">
                  <span>{m.time}</span>
                  {m.sender === 'user' && <CheckCheck className="w-3 h-3 text-sky-500" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* One-Tap Voice Note Presets */}
        <div className="bg-white/90 border-t border-slate-200 px-3 py-2 flex gap-1.5 overflow-x-auto no-scrollbar">
          {VOICE_NOTE_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => handleSendCommand(p.text, true, p.kind)}
              className="px-3 py-1.5 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-[11px] font-bold whitespace-nowrap transition"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="bg-[#F0F2F5] px-3 py-2.5 flex items-center gap-2">
          <input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendCommand(inputText, false);
            }}
            placeholder="Type or tap a voice note above..."
            className="flex-1 bg-white rounded-full px-4 py-2 text-xs font-medium text-slate-800 outline-none border border-slate-200"
          />
          <button
            onClick={() => handleSendCommand(inputText || 'Sunita aunty ko 150 udhaar', !inputText)}
            className="w-9 h-9 rounded-full bg-[#00A884] hover:bg-[#008F70] text-white flex items-center justify-center shadow-xs transition"
            aria-label="Send"
          >
            {inputText.trim() ? <Send className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};

