import React from 'react';
import { Sun, Map, Clapperboard, Crown, Settings2 } from 'lucide-react';
import { useApp } from '@/state/AppContext';
import type { TabId } from '@/lib/dayreel';

const TABS: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
  { id: 'today', label: 'Today', icon: <Sun size={20} /> },
  { id: 'map', label: 'Map', icon: <Map size={20} /> },
  { id: 'replay', label: 'Replay', icon: <Clapperboard size={20} /> },
];

export default function BottomNav() {
  const { tab, setTab, setUpgradeOpen, setSettingsOpen, state } = useApp();
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40">
      <div className="mx-auto max-w-md px-4 pb-[env(safe-area-inset-bottom)]">
        <div className="mb-2 flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-ink-850/85 backdrop-blur-2xl px-2 py-2 shadow-glass">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 transition-all ${
                  active ? 'text-mint-300 bg-white/[0.07]' : 'text-white/50 hover:text-white/80'
                }`}
              >
                {t.icon}
                <span className="text-[10px] font-semibold">{t.label}</span>
              </button>
            );
          })}
          <div className="mx-1 h-8 w-px bg-white/10" />
          <button
            onClick={() => setUpgradeOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-sun-400 hover:bg-white/[0.07] transition-all"
          >
            <Crown size={20} />
            <span className="text-[10px] font-semibold">
              {state.tier === 'free' ? 'Upgrade' : 'Plan'}
            </span>
          </button>
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-white/50 hover:bg-white/[0.07] hover:text-white transition-all"
            aria-label="Settings"
          >
            <Settings2 size={20} />
            <span className="text-[10px] font-semibold">Settings</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
