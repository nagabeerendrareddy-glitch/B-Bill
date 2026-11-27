import React from 'react';
import { Home, BookUser, Mic, Truck, QrCode } from 'lucide-react';
import { LanguageCode, TabId } from '../types';
import { UI_STRINGS } from '../i18n';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenVoice: () => void;
  language: LanguageCode;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  onOpenVoice,
  language,
}) => {
  const t = UI_STRINGS[language];

  const navBtnClass = (tab: TabId) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 px-2 rounded-xl transition min-w-[56px] ${
      activeTab === tab ? 'text-slate-900 font-bold' : 'text-slate-400 hover:text-slate-600 font-medium'
    }`;

  return (
    <nav className="md:hidden sticky bottom-0 z-30 bg-white border-t border-slate-200 px-2 pb-2 pt-1.5 flex items-end justify-around">
      <button onClick={() => onSelectTab('home')} className={navBtnClass('home')}>
        <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.4]' : ''}`} />
        <span className="text-[11px]">{t.navHome}</span>
      </button>

      <button onClick={() => onSelectTab('accounts')} className={navBtnClass('accounts')}>
        <BookUser className={`w-5 h-5 ${activeTab === 'accounts' ? 'stroke-[2.4]' : ''}`} />
        <span className="text-[11px]">{t.navAccounts}</span>
      </button>

      {/* Prominent Floating Voice Microphone Button */}
      <div className="flex flex-col items-center -mt-6 relative">
        <span className="absolute -inset-1 rounded-full bg-gradient-to-tr from-emerald-500/40 to-orange-500/40 animate-ring-breathe pointer-events-none" />
        <button
          onClick={onOpenVoice}
          className="relative w-14 h-14 rounded-full bg-slate-900 hover:bg-slate-800 active:scale-95 text-white shadow-lg border-4 border-white flex items-center justify-center transition"
          aria-label="Speak / बोलें"
        >
          <Mic className="w-6 h-6" />
        </button>
        <span className="text-[11px] font-bold text-slate-800 mt-0.5">{t.speakLabel}</span>
      </div>

      <button onClick={() => onSelectTab('expenses')} className={navBtnClass('expenses')}>
        <Truck className={`w-5 h-5 ${activeTab === 'expenses' ? 'stroke-[2.4]' : ''}`} />
        <span className="text-[11px]">{t.navExpenses}</span>
      </button>

      <button onClick={() => onSelectTab('qr')} className={navBtnClass('qr')}>
        <QrCode className={`w-5 h-5 ${activeTab === 'qr' ? 'stroke-[2.4]' : ''}`} />
        <span className="text-[11px]">{t.navQR}</span>
      </button>
    </nav>
  );
};

