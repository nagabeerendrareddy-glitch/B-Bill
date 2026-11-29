import React from 'react';
import { Cloud, CloudOff, ChevronDown, ReceiptText, Brain, UserCircle2 } from 'lucide-react';
import { LanguageCode, UserProfile } from '../types';
import { LANGUAGES, UI_STRINGS } from '../i18n';

interface TopBarProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isOffline: boolean;
  pendingCount: number;
  currentUser: UserProfile | null;
  onOpenSync: () => void;
  onOpenMemoryBot: () => void;
  onOpenLogin: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  language,
  onChangeLanguage,
  isOffline,
  pendingCount,
  currentUser,
  onOpenSync,
  onOpenMemoryBot,
  onOpenLogin,
}) => {
  const [langMenuOpen, setLangMenuOpen] = React.useState(false);
  const currentLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[4];
  const t = UI_STRINGS[language];

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm">
          <ReceiptText className="w-4.5 h-4.5 text-emerald-400" />
        </div>
        <span className="font-extrabold text-xl tracking-tight text-slate-900">B-Bill</span>
      </div>

      <div className="flex items-center gap-1.5 relative">
        {/* User Profile / Login Pill */}
        <button
          onClick={onOpenLogin}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 transition"
          title="Switch or edit user profile"
        >
          <UserCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span className="max-w-[76px] truncate">
            {currentUser ? currentUser.name : t.loginLabel}
          </span>
        </button>

        {/* Memory Bot Button */}
        <button
          onClick={onOpenMemoryBot}
          className="p-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-emerald-400 transition shadow-2xs"
          title="Open B-Bill Memory Bot"
          aria-label="Open B-Bill Memory Bot"
        >
          <Brain className="w-4 h-4" />
        </button>

        {/* Sync Status Pill */}
        <button
          onClick={onOpenSync}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold transition border ${
            isOffline || pendingCount > 0
              ? 'bg-orange-50 text-orange-600 border-orange-200 hover:bg-orange-100'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
          }`}
          title="Open Sync & Offline Status"
        >
          {isOffline ? (
            <CloudOff className="w-3.5 h-3.5" />
          ) : (
            <Cloud className="w-3.5 h-3.5" />
          )}
          <span>
            {isOffline
              ? `${t.offlineMode} (${pendingCount})`
              : pendingCount > 0
              ? `${t.pendingSync} (${pendingCount})`
              : t.synced}
          </span>
        </button>

        {/* Language Switcher */}
        <button
          onClick={() => setLangMenuOpen((v) => !v)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold border border-slate-200 transition"
        >
          <span>{currentLang.code === 'en' ? 'हिन्दी / EN' : currentLang.label}</span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
        </button>

        {langMenuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setLangMenuOpen(false)}
            />
            <div className="absolute right-0 top-10 z-50 w-36 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 overflow-hidden">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    onChangeLanguage(l.code);
                    setLangMenuOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 ${
                    l.code === language ? 'text-emerald-700 bg-emerald-50/70' : 'text-slate-700'
                  }`}
                >
                  <span>{l.label}</span>
                  {l.code === language && (
                    <span className="w-2 h-2 rounded-full bg-emerald-600" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </header>
  );
};

