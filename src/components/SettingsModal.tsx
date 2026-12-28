import React, { useEffect, useState } from 'react';
import { X, Shield, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '@/state/AppContext';
import { TIMEZONES, CURRENCIES } from '@/lib/dayreel';
import { Toggle } from '@/components/ui';
import type { TempUnit, DistUnit, CurrencySymbol } from '@/lib/dayreel';

function Pill<T extends string>({
  options,
  value,
  onChange,
  labels,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  labels?: Partial<Record<T, string>>;
}) {
  return (
    <div className="flex rounded-xl border border-white/10 bg-white/[0.04] p-0.5">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
            value === o ? 'bg-mint-500 text-ink-950' : 'text-white/60 hover:text-white'
          }`}
        >
          {labels?.[o] ?? o}
        </button>
      ))}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <span className="text-sm text-white/80">{label}</span>
      {children}
    </div>
  );
}

const LEGAL = `Privacy Policy & Terms — DayReel

What stays on your device: your GPS stops, photos, videos, calendar entries, alarms, and settings are stored only in your browser (localStorage and IndexedDB). They are never uploaded to any server. "Delete All My Data" below erases everything permanently.

What leaves your device: if you enable live weather, your chosen city or coordinates are sent to the Open-Meteo public weather API (open-meteo.com) to fetch forecasts. These requests contain no personal identifiers. The map loads map tiles from OpenStreetMap, which sees your IP address as with any web request.

Alarms: web alarms sound only while DayReel is open in a tab or installed and running. For alarms that ring with the app closed, export events to your phone calendar with the .ics button.

Demo content: stock prices, store deals, sports scores, and local place listings are illustrative samples marked "Demo" — not live data.

Payments: upgrade checkout is handled by Stripe or Lemon Squeezy; DayReel never sees your card details.

By using DayReel you agree to these terms. DayReel is provided as-is, without warranty.`;

export default function SettingsModal() {
  const { settingsOpen, setSettingsOpen, state, updateSettings, deleteAllData } = useApp();
  const [legalOpen, setLegalOpen] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wiped, setWiped] = useState(false);

  useEffect(() => {
    if (!settingsOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettingsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [settingsOpen, setSettingsOpen]);

  if (!settingsOpen) return null;

  const settings = state.settings;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSettingsOpen(false)} />
      <div className="relative z-10 w-full sm:max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/10 bg-ink-850/95 backdrop-blur-2xl p-5 pb-8 shadow-glass animate-fade-up">
        <button
          onClick={() => setSettingsOpen(false)}
          className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Close settings"
        >
          <X size={18} />
        </button>

        <h2 className="text-xl font-bold text-white mb-1">Settings</h2>
        <p className="text-sm text-white/55 mb-5">Time zone, units, and your data.</p>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Time zone</p>
            <select
              value={settings.timezone}
              onChange={(e) => updateSettings({ timezone: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none focus:border-mint-500/50"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.id} value={tz.id} className="bg-ink-800">
                  {tz.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-white/40">Updates the clock, dates, event times, and alarm countdowns.</p>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Temperature</p>
            <Pill<TempUnit> options={['C', 'F']} value={settings.tempUnit} onChange={(v) => updateSettings({ tempUnit: v })} />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Distance</p>
            <Pill<DistUnit>
              options={['km', 'mi']}
              value={settings.distUnit}
              onChange={(v) => updateSettings({ distUnit: v })}
              labels={{ km: 'km', mi: 'miles' }}
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Clock</p>
            <Pill<'12h' | '24h'>
              options={['12h', '24h']}
              value={settings.clock24 ? '24h' : '12h'}
              onChange={(v) => updateSettings({ clock24: v === '24h' })}
              labels={{ '12h': '12-hour', '24h': '24-hour' }}
            />
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/50">Currency symbol</p>
            <div className="flex gap-1.5">
              {CURRENCIES.map((c) => (
                <button
                  key={c}
                  onClick={() => updateSettings({ currency: c as CurrencySymbol })}
                  className={`h-9 w-9 rounded-xl border text-sm font-bold transition-all active:scale-95 ${
                    settings.currency === c
                      ? 'border-mint-500/50 bg-mint-500/15 text-mint-300'
                      : 'border-white/10 bg-white/[0.05] text-white/60 hover:bg-white/10'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-4">
            <button
              onClick={() => setLegalOpen(true)}
              className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Shield size={16} className="text-mint-300" />
              Privacy Policy & Terms
            </button>
          </div>

          <div className="border-t border-white/10 pt-4">
            {wiped ? (
              <div className="rounded-xl border border-mint-500/30 bg-mint-500/10 px-4 py-3 text-sm text-mint-300">
                All data erased. Fresh start!
              </div>
            ) : (
              <button
                onClick={() => {
                  if (confirmWipe) {
                    void deleteAllData().then(() => {
                      setConfirmWipe(false);
                      setWiped(true);
                      setTimeout(() => {
                        setWiped(false);
                        setSettingsOpen(false);
                      }, 1600);
                    });
                  } else {
                    setConfirmWipe(true);
                    setTimeout(() => setConfirmWipe(false), 4000);
                  }
                }}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition-all active:scale-[0.98] ${
                  confirmWipe
                    ? 'border-rose-450/50 bg-rose-450/15 text-rose-450'
                    : 'border-rose-450/30 bg-rose-450/[0.07] text-rose-450 hover:bg-rose-450/15'
                }`}
              >
                {confirmWipe ? <AlertTriangle size={16} /> : <Trash2 size={16} />}
                {confirmWipe ? 'Tap again — permanently erase everything' : 'Delete All My Data'}
              </button>
            )}
            <p className="mt-2 flex items-start gap-1.5 text-[11px] text-white/40">
              <AlertTriangle size={12} className="mt-0.5 shrink-0" />
              Wipes all stops, media, events, and settings from this device. Cannot be undone.
            </p>
          </div>
        </div>
      </div>

      {legalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setLegalOpen(false)} />
          <div className="relative z-10 w-full sm:max-w-md max-h-[80vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/10 bg-ink-800 p-5 pb-8 animate-pop">
            <button
              onClick={() => setLegalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <pre className="mt-2 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-white/80">{LEGAL}</pre>
            <button
              onClick={() => setLegalOpen(false)}
              className="mt-4 w-full rounded-xl bg-mint-500 py-2.5 text-sm font-bold text-ink-950 hover:bg-mint-400"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
