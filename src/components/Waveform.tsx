import React from 'react';

interface WaveformProps {
  active?: boolean;
  compact?: boolean;
}

const BAR_HEIGHTS = [16, 28, 42, 24, 52, 36, 58, 30, 48, 22, 54, 34, 44, 26, 38, 18];
const BAR_COLORS = [
  'bg-orange-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-emerald-600',
  'bg-teal-500',
  'bg-sky-500',
  'bg-indigo-500',
  'bg-purple-500',
];

export const Waveform: React.FC<WaveformProps> = ({ active = true, compact = false }) => {
  const heights = compact ? BAR_HEIGHTS.slice(0, 12) : BAR_HEIGHTS;
  return (
    <div
      className={`flex items-center justify-center gap-1 ${compact ? 'h-8' : 'h-14'}`}
      aria-hidden="true"
    >
      {heights.map((h, i) => (
        <span
          key={i}
          className={`w-1 rounded-full transition-all ${BAR_COLORS[i % BAR_COLORS.length]} ${
            active ? 'animate-wave' : 'opacity-40'
          }`}
          style={{
            height: compact ? `${Math.round(h * 0.55)}px` : `${h}px`,
            animationDelay: `${(i * 65) % 600}ms`,
          }}
        />
      ))}
    </div>
  );
};

