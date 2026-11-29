import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Mic, Brain, Trash2, Volume2, Sparkles } from 'lucide-react';
import {
  AppState,
  ChatMemoryMessage,
  LanguageCode,
} from '../types';
import { formatINR } from '../utils/format';
import { speakText, startSpeechRecognition } from '../utils/speech';
import { findFeatureGuide, getAllFeaturesOverview } from '../data/appKnowledge';

interface MemoryChatModalProps {
  language: LanguageCode;
  state: AppState;
  dailySales: number;
  received: number;
  outstanding: number;
  onAddMemoryNote: (note: string) => void;
  onDeleteMemoryNote: (index: number) => void;
  onAppendChat: (userMsg: ChatMemoryMessage, botMsg: ChatMemoryMessage) => void;
  onClearChat: () => void;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  'What can B-Bill do?',
  'Who owes me money?',
  'What are today’s sales?',
  'Show my shop items',
  'Show trip expenses',
  'What do you remember?',
];

export const MemoryChatModal: React.FC<MemoryChatModalProps> = ({
  language,
  state,
  dailySales,
  received,
  outstanding,
  onAddMemoryNote,
  onDeleteMemoryNote,
  onAppendChat,
  onClearChat,
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatHistory.length]);

  const getCustomerBalance = (customerId: string) =>
    state.transactions
      .filter((t) => t.customerId === customerId)
      .reduce((acc, t) => {
        if (t.type === 'udhaar') return acc + t.amount;
        if (t.type === 'payment_received') return acc - t.amount;
        return acc;
      }, 0);

  const generateMemoryReply = (query: string): string => {
    const q = query.trim();
    const lower = q.toLowerCase();

    // 1. Save a new memory note ("Remember ..." / "Yaad rakhna ...")
    const rememberMatch = q.match(/^(?:remember(?:\s+that)?|note(?:\s+that)?|yaad\s+rakhna(?:\s+ki)?)\s+(.+)/i);
    if (rememberMatch && rememberMatch[1]) {
      const note = rememberMatch[1].trim();
      onAddMemoryNote(note);
      return `Got it! I have saved this in my memory:\n📌 "${note}"`;
    }

    // 2. Recall saved memory notes
    if (
      lower.includes('what do you remember') ||
      lower.includes('remembered') ||
      lower.includes('my notes') ||
      lower.includes('memory')
    ) {
      if (state.memoryNotes.length === 0) {
        return 'I have no custom notes saved yet. Tell me something like "Remember Rajesh pays on Friday" and I will remember it forever!';
      }
      return `Here is everything you asked me to remember (${state.memoryNotes.length}):\n${state.memoryNotes
        .map((n, i) => `${i + 1}. 📌 ${n}`)
        .join('\n')}`;
    }

    // 3. Specific customer query
    const matchedCust = state.customers.find((c) =>
      lower.includes(c.name.toLowerCase().split(' ')[0])
    );
    if (matchedCust) {
      const bal = Math.max(0, getCustomerBalance(matchedCust.id));
      const custTxns = state.transactions.filter((t) => t.customerId === matchedCust.id);
      const relatedNotes = state.memoryNotes.filter((n) =>
        n.toLowerCase().includes(matchedCust.name.toLowerCase().split(' ')[0])
      );
      let reply = `📒 *${matchedCust.name}*\n• Current Udhaar Due: ${formatINR(
        bal
      )}\n• Total Transactions: ${custTxns.length}`;
      if (custTxns[0]) {
        reply += `\n• Last Entry: ${custTxns[0].itemsSummary} (${formatINR(custTxns[0].amount)})`;
      }
      if (relatedNotes.length > 0) {
        reply += `\n• Remembered Notes: ${relatedNotes.join('; ')}`;
      }
      return reply;
    }

    // 4. Who owes me money / Udhaar
    if (
      lower.includes('owe') ||
      lower.includes('udhaar') ||
      lower.includes('due') ||
      lower.includes('baaki') ||
      lower.includes('pending')
    ) {
      const debtors = state.customers
        .map((c) => ({ name: c.name, bal: Math.max(0, getCustomerBalance(c.id)) }))
        .filter((d) => d.bal > 0);
      if (debtors.length === 0) {
        return `No pending Udhaar right now! Total Outstanding is ${formatINR(outstanding)}.`;
      }
      return `Customers with pending Udhaar (Total ${formatINR(outstanding)}):\n${debtors
        .map((d) => `• ${d.name}: ${formatINR(d.bal)}`)
        .join('\n')}`;
    }

    // 5. Today's sales / cash / summary
    if (
      lower.includes('sale') ||
      lower.includes('cash') ||
      lower.includes('today') ||
      lower.includes('hisaab') ||
      lower.includes('summary')
    ) {
      const cashEst = Math.round(received * 0.55);
      return `📊 *Today's Summary (${state.shopName})*\n• Daily Sales: ${formatINR(
        dailySales
      )}\n• Received: ${formatINR(received)} (Est. Cash: ${formatINR(
        cashEst
      )})\n• Outstanding Udhaar: ${formatINR(outstanding)}\n• Total Bills Logged: ${
        state.transactions.length
      }`;
    }

    // 6. Shop items & prices
    if (lower.includes('item') || lower.includes('price') || lower.includes('catalog')) {
      if (state.shopItems.length === 0) {
        return `No custom items added to ${state.shopName} yet. You can add items via "Add Items" on Home or say "Add item Sugar 60" in Speak.`;
      }
      return `🛒 *${state.shopName} Items (${state.shopItems.length})*\n${state.shopItems
        .map((i) => `• ${i.name}: ${formatINR(i.price)}`)
        .join('\n')}`;
    }

    // 7. Trip expenses / diesel
    if (
      lower.includes('trip') ||
      lower.includes('diesel') ||
      lower.includes('expense') ||
      lower.includes('driver')
    ) {
      if (state.tripExpenses.length === 0) {
        return 'No highway trip expenses logged yet.';
      }
      const totalExp = state.tripExpenses.reduce((s, e) => s + e.total, 0);
      return `🚛 *Trip Expenses (Total ${formatINR(totalExp)})*\n${state.tripExpenses
        .slice(0, 5)
        .map((e) => `• ${e.location} (${e.tripRoute}): ${formatINR(e.total)}`)
        .join('\n')}`;
    }

    // 8. To-supply orders
    if (lower.includes('supply') || lower.includes('order')) {
      const pending = state.supplyOrders.filter((o) => o.status === 'to_supply');
      return `📦 You have ${pending.length} pending order(s) to supply out of ${state.supplyOrders.length} total QR orders.`;
    }

    // 9. App Feature Training ("What can B-Bill do?", "How do I scan QR?", "Help")
    if (
      lower.includes('what can') ||
      lower.includes('features') ||
      lower.includes('help') ||
      lower.includes('how do i') ||
      lower.includes('how to')
    ) {
      const matchedGuide = findFeatureGuide(lower);
      if (matchedGuide) {
        return `💡 *${matchedGuide.title}*\n${matchedGuide.answer}`;
      }
      return `✨ *B-Bill App Features:*\n${getAllFeaturesOverview()}\n\nAsk "How do I use QR?" or "How does Driver mode work?" for details!`;
    }

    const directFeature = findFeatureGuide(lower);
    if (directFeature && (lower.includes('how') || lower.includes('explain') || lower.includes('guide'))) {
      return `💡 *${directFeature.title}*\n${directFeature.answer}`;
    }

    // Default helpful summary
    return `I remember:\n• ${state.customers.length} customers & ${state.transactions.length} bills\n• ${state.shopItems.length} shop items\n• ${state.tripExpenses.length} trip expenses\n• ${state.memoryNotes.length} custom notes\n\nTry asking "Who owes me money?" or say "Remember <anything>"!`;
  };

  const handleSend = (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMemoryMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: now,
    };

    const replyText = generateMemoryReply(text);
    const botMsg: ChatMemoryMessage = {
      id: `b-${Date.now() + 1}`,
      sender: 'bot',
      text: replyText,
      timestamp: now,
    };

    onAppendChat(userMsg, botMsg);
    speakText(replyText.replace(/[*📌📒📊🛒🚛📦•]/g, ''), language);
    if (!textToSend) setInput('');
  };

  const handleVoiceInput = () => {
    if (isListening) return;
    setMicError(null);
    setIsListening(true);
    startSpeechRecognition(
      language,
      (text, isFinal) => {
        setInput(text);
        if (isFinal) {
          handleSend(text);
        }
      },
      (err) => setMicError(err),
      () => setIsListening(false)
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
      <div className="w-full max-w-[420px] h-full sm:h-[90vh] sm:rounded-3xl bg-white shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-slate-900 text-white px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-600 flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-extrabold text-sm leading-tight">B-Bill Memory Bot</p>
              <p className="text-[11px] text-emerald-300">
                Remembers all bills, khata, items &amp; notes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={onClearChat}
              className="p-1.5 rounded-full hover:bg-white/15 text-slate-300 transition"
              title="Clear chat history"
              aria-label="Clear chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/15 transition"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Saved Memory Notes Strip */}
        {state.memoryNotes.length > 0 && (
          <div className="bg-amber-50 border-b border-amber-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            {state.memoryNotes.map((note, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 text-[11px] font-bold text-amber-900 whitespace-nowrap"
              >
                {note}
                <button
                  onClick={() => onDeleteMemoryNote(idx)}
                  className="text-amber-500 hover:text-red-600 ml-0.5"
                  aria-label="Forget note"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Chat Feed */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 no-scrollbar">
          {state.chatHistory.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs space-y-1 ${
                  m.sender === 'user'
                    ? 'bg-slate-900 text-white rounded-tr-xs'
                    : 'bg-white border border-slate-200 text-slate-900 rounded-tl-xs'
                }`}
              >
                <p className="whitespace-pre-line leading-relaxed font-medium">{m.text}</p>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span
                    className={`text-[10px] ${
                      m.sender === 'user' ? 'text-slate-400' : 'text-slate-400'
                    }`}
                  >
                    {m.timestamp}
                  </span>
                  {m.sender === 'bot' && (
                    <button
                      onClick={() =>
                        speakText(m.text.replace(/[*📌📒📊🛒🚛📦•]/g, ''), language)
                      }
                      className="text-emerald-600 hover:text-emerald-700"
                      title="Read aloud"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts */}
        {micError && (
          <div className="bg-orange-50 border-t border-orange-200 px-3 py-1.5 text-[11px] font-semibold text-orange-700">
            {micError}
          </div>
        )}
        <div className="bg-white border-t border-slate-100 px-3 py-2 flex gap-1.5 overflow-x-auto no-scrollbar">
          {QUICK_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => handleSend(p)}
              className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-emerald-50 border border-slate-200 text-slate-800 text-[11px] font-bold whitespace-nowrap transition"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="bg-white border-t border-slate-200 px-3 py-2.5 flex items-center gap-2">
          <button
            onClick={handleVoiceInput}
            className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition ${
              isListening
                ? 'bg-red-100 text-red-600 animate-pulse'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
            }`}
            aria-label="Speak to Memory Bot"
          >
            <Mic className="w-4 h-4" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder='Ask anything or say "Remember ..."'
            className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-xs font-medium text-slate-900 outline-none border border-slate-200"
          />
          <button
            onClick={() => handleSend()}
            className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shrink-0 transition"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

