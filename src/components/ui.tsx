import React from 'react';

export function GlassCard({
  children,
  className = '',
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const interactive = typeof onClick === 'function';
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl shadow-glass ${
        interactive ? 'cursor-pointer transition-all duration-200 hover:bg-white/[0.09] hover:border-white/20 active:scale-[0.99]' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function Toggle({
  on,
  onChange,
  label,
  disabled = false,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
        on ? 'bg-mint-500' : 'bg-ink-600'
      } ${disabled ? 'opacity-40' : ''}`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 h-[18px] w-[18px] transform rounded-full bg-white shadow transition-transform duration-200 ${
          on ? 'translate-x-[24px]' : 'translate-x-[4px]'
        }`}
      />
    </button>
  );
}

export function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-1 mb-2">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">{children}</h2>
      {right}
    </div>
  );
}

export function Badge({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'good' | 'warn' | 'bad' | 'info' }) {
  const tones: Record<string, string> = {
    good: 'bg-mint-500/15 text-mint-300 border-mint-500/30',
    warn: 'bg-sun-400/15 text-sun-400 border-sun-400/30',
    bad: 'bg-rose-450/15 text-rose-450 border-rose-450/30',
    info: 'bg-sky-450/15 text-sky-450 border-sky-450/30',
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}
