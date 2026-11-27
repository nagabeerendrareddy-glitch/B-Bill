import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Mic,
  Loader2,
  Check,
  ScanLine,
  Wallet,
  Split,
  Home,
  BookUser,
  Truck,
  QrCode,
} from 'lucide-react';

interface SplashLoaderProps {
  onComplete: () => void;
}

const LANG_PILLS = ['हिन्दी', 'తెలుగు', 'தமிழ்', 'मराठी', 'EN'];

// 21 vertical equalizer bars transitioning smoothly from green (#16A34A) to orange (#EA580C)
const WAVE_BAR_HEIGHTS = [
  10, 14, 18, 24, 16, 28, 36, 22, 42, 30, 48, 32, 40, 24, 34, 20, 26, 16, 20, 14, 10,
];

const WAVE_BAR_COLORS = [
  '#16A34A', '#16A34A', '#19A148', '#229E44', '#309A40', '#44943A', '#5C8D34',
  '#74862E', '#8C7F28', '#A47822', '#B8721D', '#C86D18', '#D46814', '#DC6411',
  '#E2600E', '#E65D0D', '#E85B0C', '#EA580C', '#EA580C', '#EA580C', '#EA580C',
];

export const SplashLoader: React.FC<SplashLoaderProps> = ({ onComplete }) => {
  // Phase 1: 0.0s - 1.8s (Brand splash)
  // Phase 2: 1.8s - 3.0s (Skeleton + "Syncing offline records...")
  // Phase 2b: 3.0s - 3.35s (Pill morphs to solid green "Synced", then fades out)
  const [phase, setPhase] = useState<'splash' | 'skeleton' | 'synced'>('splash');
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('skeleton'), 1800);
    const t2 = setTimeout(() => setPhase('synced'), 3000);
    const t3 = setTimeout(() => setExiting(true), 3250);
    const t4 = setTimeout(() => onComplete(), 3500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div
      className={`absolute inset-0 z-50 bg-white flex flex-col overflow-hidden transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-label="Loading B-Bill"
    >
      {/* PHASE 1: BRAND SPLASH & VOICE-READY LOADER (0.0s - 1.8s) */}
      <div
        className={`absolute inset-0 flex flex-col items-center justify-between px-6 pt-20 pb-8 bg-white transition-all duration-300 ${
          phase === 'splash'
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-[0.98] pointer-events-none'
        }`}
      >
        <div className="flex-1 flex flex-col items-center justify-center w-full max-w-[320px]">
          {/* 1. Logo Entrance (0.0s - 0.5s) */}
          <div className="relative mb-5 animate-splash-logo">
            <svg
              width="92"
              height="92"
              viewBox="0 0 92 92"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Receipt silhouette */}
              <path
                d="M22 14L27 18L32 14L37 18L42 14L47 18L52 14L57 18L62 14V70L57 66L52 70L47 66L42 70L37 66L32 70L27 66L22 70V14Z"
                fill="#FFFFFF"
                stroke="#0F172A"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* Left-to-right animated receipt lines */}
              <rect
                x="30"
                y="26"
                width="24"
                height="4"
                rx="2"
                fill="#16A34A"
                className="animate-draw-line"
                style={{ animationDelay: '0.15s' }}
              />
              <rect
                x="30"
                y="35"
                width="18"
                height="4"
                rx="2"
                fill="#16A34A"
                className="animate-draw-line"
                style={{ animationDelay: '0.25s' }}
              />
              <rect
                x="30"
                y="44"
                width="14"
                height="4"
                rx="2"
                fill="#EA580C"
                className="animate-draw-line"
                style={{ animationDelay: '0.35s' }}
              />
            </svg>

            {/* Green Microphone Badge with soft pulse glow */}
            <div className="absolute -right-1 bottom-1">
              <span className="absolute inset-0 rounded-full bg-emerald-500/40 animate-mic-glow" />
              <div className="relative w-11 h-11 rounded-full bg-emerald-600 border-[3px] border-white shadow-md flex items-center justify-center text-white">
                <Mic className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* 2. Brand Typography (0.3s - 0.6s) */}
          <h1
            className="text-4xl font-extrabold tracking-tight text-slate-900 animate-fade-slide-up"
            style={{ animationDelay: '0.3s' }}
          >
            B-Bill
          </h1>
          <p
            className="text-sm font-medium text-slate-600 text-center mt-1.5 leading-snug animate-fade-slide-up"
            style={{ animationDelay: '0.4s' }}
          >
            Voice-Led Bills, Expenses &amp; Udhaar
          </p>

          {/* 3. 21-Bar Voice Waveform Loader (0.4s - 1.8s) */}
          <div
            className="mt-8 flex flex-col items-center animate-fade-slide-up"
            style={{ animationDelay: '0.4s' }}
          >
            <div className="flex items-center justify-center gap-[4px] h-12" aria-hidden="true">
              {WAVE_BAR_HEIGHTS.map((h, idx) => (
                <span
                  key={idx}
                  className="w-[3px] rounded-full animate-eq-bar"
                  style={{
                    height: `${h}px`,
                    backgroundColor: WAVE_BAR_COLORS[idx],
                    animationDelay: `${idx * 60}ms`,
                  }}
                />
              ))}
            </div>
            <p className="text-xs font-medium text-slate-500 mt-3 animate-pulse">
              Preparing voice assistant...
            </p>
          </div>

          {/* 4. Language Pills (0.6s - 1.0s) */}
          <div className="flex items-center justify-center gap-1.5 mt-7 flex-wrap">
            {LANG_PILLS.map((pill, i) => (
              <span
                key={pill}
                className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-[11px] font-semibold text-slate-700 animate-fade-slide-up"
                style={{ animationDelay: `${0.6 + i * 0.06}s` }}
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom Trust Badge */}
        <div
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 animate-fade-slide-up"
          style={{ animationDelay: '0.85s' }}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Offline-Ready • Secure on Device</span>
        </div>
      </div>

      {/* PHASE 2: TRANSITION TO HOME SKELETON & SYNC STATE (1.8s - 3.2s) */}
      <div
        className={`absolute inset-0 flex flex-col bg-slate-50 transition-opacity duration-300 ${
          phase !== 'splash' ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Top Header */}
        <div className="bg-white border-b border-slate-100 px-4 py-3.5 flex items-center justify-between">
          <span className="font-extrabold text-xl tracking-tight text-slate-900">B-Bill</span>
          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-orange-500" />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 px-4 pt-3.5 pb-4 space-y-5 overflow-hidden">
          {/* Offline Sync Status Pill */}
          <div
            className={`w-full py-2.5 px-4 rounded-full text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all duration-500 ${
              phase === 'synced'
                ? 'bg-emerald-600'
                : 'bg-gradient-to-r from-[#EA580C] to-[#16A34A]'
            }`}
          >
            {phase === 'synced' ? (
              <>
                <Check className="w-4 h-4" />
                <span>Synced</span>
              </>
            ) : (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Syncing offline records...</span>
              </>
            )}
          </div>

          {/* 4 KPI Skeleton Cards */}
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-2xl p-2.5 space-y-2 shadow-2xs"
              >
                <div className="w-6 h-6 rounded-full skeleton-shimmer" />
                <div className="h-2.5 w-full rounded-full skeleton-shimmer" />
                <div className="h-2 w-2/3 rounded-full skeleton-shimmer" />
              </div>
            ))}
          </div>

          {/* Quick Action Tiles */}
          <div>
            <p className="text-xs font-bold text-slate-800 mb-2">Quick action tiles</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: 'Scan', Icon: ScanLine },
                { label: 'Pay', Icon: Wallet },
                { label: 'Voice', Icon: Mic },
                { label: 'Split', Icon: Split },
              ].map(({ label, Icon }) => (
                <div
                  key={label}
                  className="bg-white border border-slate-200 rounded-2xl py-3 px-2 flex flex-col items-center justify-center gap-1.5"
                >
                  <Icon className="w-5 h-5 text-slate-900" />
                  <span className="text-[11px] font-semibold text-slate-600">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Transaction List Skeleton Rows (3 rows) */}
          <div>
            <p className="text-xs font-bold text-slate-800 mb-2">Transaction list</p>
            <div className="space-y-2.5">
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="bg-white border border-slate-200 rounded-2xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-9 h-9 rounded-full skeleton-shimmer shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3 w-3/4 rounded-full skeleton-shimmer" />
                      <div className="h-2.5 w-1/2 rounded-full skeleton-shimmer" />
                    </div>
                  </div>
                  <div className="h-3.5 w-12 rounded-full skeleton-shimmer shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom 4-Tab Nav + Breathing Floating Mic */}
        <div
          className={`bg-white border-t border-slate-200 px-3 pb-2.5 pt-1.5 flex items-end justify-around ${
            phase !== 'splash' ? 'animate-nav-rise' : ''
          }`}
        >
          <div className="p-2 text-slate-900">
            <Home className="w-5 h-5" />
          </div>
          <div className="p-2 text-slate-400">
            <BookUser className="w-5 h-5" />
          </div>

          <div className="relative -mt-6">
            <span className="absolute -inset-1.5 rounded-full bg-emerald-500/35 animate-ring-breathe" />
            <div className="relative w-14 h-14 rounded-full bg-slate-900 text-white border-4 border-white shadow-lg flex items-center justify-center">
              <Mic className="w-6 h-6" />
            </div>
          </div>

          <div className="p-2 text-slate-400">
            <Truck className="w-5 h-5" />
          </div>
          <div className="p-2 text-slate-400">
            <QrCode className="w-5 h-5" />
          </div>
        </div>
      </div>
    </div>
  );
};

