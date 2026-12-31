import { useEffect } from 'react';
import { HIDDEN } from '@/lib/hiddenModes';
import { AppProvider, useApp } from '@/state/AppContext';
import BottomNav from '@/components/BottomNav';
import UpgradeModal from '@/components/UpgradeModal';
import SettingsModal from '@/components/SettingsModal';
import PartnerLinks from '@/components/PartnerLinks';
import TodayTab from '@/tabs/TodayTab';
import MapMediaTab from '@/tabs/MapMediaTab';
import ReplayTab from '@/tabs/ReplayTab';

function Shell() {
  const { tab, state, set } = useApp();

  // Free a saved slot that points to a hidden option.
  useEffect(() => {
    set((s) => ({
      ...s,
      pinnedModes: s.pinnedModes.filter((m) => !HIDDEN.includes(m)),
      activeMode: HIDDEN.includes(s.activeMode) ? 'weather' : s.activeMode,
    }));
  }, [set, state.pinnedModes.length]);
  return (
    <div className="min-h-screen bg-ink-900 text-white font-sans">
      {/* ambient glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-24 h-72 w-72 rounded-full bg-mint-500/10 blur-3xl" />
        <div className="absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-sky-550/10 blur-3xl" />
      </div>

      <main className="relative mx-auto max-w-md pb-28">{tab === 'today' ? <><TodayTab /><PartnerLinks /></> : tab === 'map' ? <MapMediaTab /> : <ReplayTab />}</main>

      <BottomNav />
      <UpgradeModal />
      <SettingsModal />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
