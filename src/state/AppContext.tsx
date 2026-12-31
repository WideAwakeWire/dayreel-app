import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  loadState,
  saveState,
  loadSettings,
  saveSettings,
  tierIndex,
  defaultState,
  type DayReelState,
  type TabId,
  type ModeId,
  type CalendarEvent,
  type GpsStop,
  type MediaItem,
  type ReplayToggles,
  type ReplayLengthId,
  type NarratorId,
  type TierId,
  type Settings,
} from '@/lib/dayreel';
import { TIERS } from '@/config';
import { putMediaItem, deleteMediaItem, clearMediaItems, getAllMediaItems } from '@/lib/mediaStore';

interface AppState {
  state: DayReelState;
  set: React.Dispatch<React.SetStateAction<DayReelState>>;
  tab: TabId;
  setTab: (t: TabId) => void;
  upgradeOpen: boolean;
  setUpgradeOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  // derived
  isPro: boolean;
  maxPinnedModes: number;
  // actions
  setActiveMode: (m: ModeId) => void;
  togglePinnedMode: (m: ModeId) => void;
  toggleEventAlarm: (id: string) => void;
  toggleEventCompleted: (id: string) => void;
  addStop: (s: GpsStop) => void;
  addMedia: (item: MediaItem) => boolean;
  removeMedia: (id: string) => void;
  clearAllMedia: () => void;
  setReplayToggle: (key: keyof ReplayToggles, value: boolean) => void;
  setReplayLength: (id: ReplayLengthId) => void;
  setNarrator: (id: NarratorId) => void;
  setTier: (t: TierId) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  deleteAllData: () => Promise<void>;
  resetDay: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, set] = useState<DayReelState>(() => {
    const s = loadState();
    // A plan with no payment link cannot have been bought, so put it back to Free.
    const paid = TIERS.some((t) => t.id === s.tier && t.checkoutUrl);
    return {
      ...s,
      tier: paid ? s.tier : 'free',
      foundingUnlocked: paid && s.foundingUnlocked,
      // Also drop anything only a paid plan allows.
      ...(paid ? {} : {
        pinnedModes: s.pinnedModes.slice(0, 2),
        replayLength: defaultState().replayLength,
        narrator: defaultState().narrator,
      }),
      settings: loadSettings(),
    };
  });
  const [tab, setTab] = useState<TabId>('today');
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Hydrate media metadata from IndexedDB on first mount.
  useEffect(() => {
    let cancelled = false;
    getAllMediaItems()
      .then((items) => {
        if (!cancelled && items.length) {
          set((s) => ({ ...s, media: items.map((m) => ({ ...m, dataUrl: '' })) }));
        }
      })
      .catch(() => {
        // IndexedDB unavailable — keep localStorage fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    saveSettings(state.settings);
  }, [state.settings]);

  const isPro = tierIndex(state.tier) >= 2;
  const maxPinnedModes = state.tier === 'free' ? 2 : 12;

  const setActiveMode = useCallback((m: ModeId) => {
    set((s) => ({ ...s, activeMode: m }));
  }, []);

  const togglePinnedMode = useCallback((m: ModeId) => {
    set((s) => {
      const pinned = s.pinnedModes.includes(m)
        ? s.pinnedModes.filter((p) => p !== m)
        : [...s.pinnedModes, m];
      return { ...s, pinnedModes: pinned };
    });
  }, []);

  const toggleEventAlarm = useCallback((id: string) => {
    set((s) => ({
      ...s,
      events: s.events.map((e) => (e.id === id ? { ...e, alarmSynced: !e.alarmSynced } : e)),
    }));
  }, []);

  const toggleEventCompleted = useCallback((id: string) => {
    set((s) => ({
      ...s,
      events: s.events.map((e) => (e.id === id ? { ...e, completed: !e.completed } : e)),
    }));
  }, []);

  const addStop = useCallback((stop: GpsStop) => {
    set((s) => ({ ...s, stops: [...s.stops, stop] }));
  }, []);

  const addMedia = useCallback((item: MediaItem): boolean => {
    let ok = false;
    set((s) => {
      const photos = s.media.filter((m) => m.type === 'photo').length;
      const videos = s.media.filter((m) => m.type === 'video').length;
      if (item.type === 'photo' && photos >= 3) return s;
      if (item.type === 'video' && videos >= 2) return s;
      ok = true;
      return { ...s, media: [...s.media, { ...item, dataUrl: '' }] };
    });
    if (ok) void putMediaItem(item).catch(() => undefined);
    return ok;
  }, []);

  const removeMedia = useCallback((id: string) => {
    set((s) => ({ ...s, media: s.media.filter((m) => m.id !== id) }));
    void deleteMediaItem(id).catch(() => undefined);
  }, []);

  const clearAllMedia = useCallback(() => {
    set((s) => ({ ...s, media: [] }));
    void clearMediaItems().catch(() => undefined);
  }, []);

  const setReplayToggle = useCallback((key: keyof ReplayToggles, value: boolean) => {
    set((s) => ({ ...s, replayToggles: { ...s.replayToggles, [key]: value } }));
  }, []);

  const setReplayLength = useCallback((id: ReplayLengthId) => {
    set((s) => ({ ...s, replayLength: id }));
  }, []);

  const setNarrator = useCallback((id: NarratorId) => {
    set((s) => ({ ...s, narrator: id }));
  }, []);

  const setTier = useCallback((t: TierId) => {
    set((s) => ({ ...s, tier: t, foundingUnlocked: t === 'founding' ? true : s.foundingUnlocked }));
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    set((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, []);

  const deleteAllData = useCallback(async () => {
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
    try {
      await clearMediaItems();
    } catch {
      // ignore
    }
    set(defaultState());
  }, []);

  const resetDay = useCallback(() => {
    set((s) => ({ ...defaultState(), tier: s.tier, foundingUnlocked: s.foundingUnlocked, settings: s.settings }));
  }, []);

  const value = useMemo<AppState>(
    () => ({
      state, set, tab, setTab, upgradeOpen, setUpgradeOpen, settingsOpen, setSettingsOpen,
      isPro, maxPinnedModes,
      setActiveMode, togglePinnedMode, toggleEventAlarm, toggleEventCompleted, addStop,
      addMedia, removeMedia, clearAllMedia, setReplayToggle, setReplayLength, setNarrator,
      setTier, updateSettings, deleteAllData, resetDay,
    }),
    [
      state, tab, upgradeOpen, settingsOpen, isPro, maxPinnedModes, setActiveMode,
      togglePinnedMode, toggleEventAlarm, toggleEventCompleted, addStop, addMedia,
      removeMedia, clearAllMedia, setReplayToggle, setReplayLength, setNarrator,
      setTier, updateSettings, deleteAllData, resetDay,
    ],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
