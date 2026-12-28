import { CONFIG, TIERS, type TierId } from '@/config';

export type { TierId };

export type TabId = 'today' | 'map' | 'replay';

export type ModeId =
  | 'shopping'
  | 'markets'
  | 'photos'
  | 'dining'
  | 'weather'
  | 'events'
  | 'deals'
  | 'focus'
  | 'health'
  | 'news'
  | 'travel'
  | 'sports';

export interface ModeDef {
  id: ModeId;
  label: string;
  emoji: string;
}

export const MODES: ModeDef[] = [
  { id: 'shopping', label: 'Shopping & Stores', emoji: '🛍️' },
  { id: 'markets', label: 'Markets & Crypto', emoji: '📈' },
  { id: 'photos', label: 'World Photos & Music', emoji: '🌍' },
  { id: 'dining', label: 'Dining & Local Eats', emoji: '🍜' },
  { id: 'weather', label: 'Weather, Air & Commute', emoji: '⛅' },
  { id: 'events', label: 'Events & Tonight', emoji: '🎭' },
  { id: 'deals', label: 'Deals, Fuel & Essentials', emoji: '⛽' },
  { id: 'focus', label: 'Focus & Priorities', emoji: '🎯' },
  { id: 'health', label: 'Health & Daily Pace', emoji: '❤️' },
  { id: 'news', label: 'News & 2-Min Brief', emoji: '📰' },
  { id: 'travel', label: 'Travel & Local Gems', emoji: '🧭' },
  { id: 'sports', label: 'Sports & Live Scores', emoji: '🏆' },
];

export interface CalendarEvent {
  id: string;
  title: string;
  time: string; // HH:MM 24h
  location: string;
  alarmSynced: boolean;
  completed: boolean;
}

export interface GpsStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  time: string; // HH:MM
  source: 'device' | 'sample';
}

export type MediaType = 'photo' | 'video';

export interface MediaItem {
  id: string;
  type: MediaType;
  dataUrl: string;
  name: string;
  createdAt: number;
}

export type NarratorId = 'calm' | 'witty' | 'announcer';

export interface NarratorDef {
  id: NarratorId;
  name: string;
  pitch: number;
  rate: number;
  pro: boolean;
}

export const NARRATORS: NarratorDef[] = [
  { id: 'calm', name: 'Calm Documentary', pitch: 0.9, rate: 0.86, pro: false },
  { id: 'witty', name: 'Witty Friend', pitch: 1.1, rate: 1.15, pro: true },
  { id: 'announcer', name: 'Sports Announcer', pitch: 0.7, rate: 1.35, pro: true },
];

export type ReplayLengthId = 'free15' | 'plus60' | 'pro180';

export interface ReplayLengthDef {
  id: ReplayLengthId;
  seconds: number;
  label: string;
  tier: TierId;
  minTier: number;
}

export const REPLAY_LENGTHS: ReplayLengthDef[] = [
  { id: 'free15', seconds: 15, label: '15-sec quick recap', tier: 'free', minTier: 0 },
  { id: 'plus60', seconds: 60, label: '60-sec full recap', tier: 'plus', minTier: 1 },
  { id: 'pro180', seconds: 180, label: '3-min extended cut', tier: 'pro', minTier: 2 },
];

export interface ReplayToggles {
  includeMap: boolean;
  includeStops: boolean;
  includeEvents: boolean;
  includeMedia: boolean;
  includeCards: boolean;
}

export type TempUnit = 'C' | 'F';
export type DistUnit = 'km' | 'mi';
export type CurrencySymbol = '$' | '€' | '£' | '¥' | '₹';

export interface Settings {
  timezone: string; // 'auto' or IANA zone
  tempUnit: TempUnit;
  distUnit: DistUnit;
  clock24: boolean;
  currency: CurrencySymbol;
}

export const TIMEZONES: Array<{ id: string; label: string }> = [
  { id: 'auto', label: 'Auto (Device)' },
  { id: 'Pacific/Honolulu', label: 'Honolulu' },
  { id: 'America/Los_Angeles', label: 'Los Angeles' },
  { id: 'America/Denver', label: 'Denver' },
  { id: 'America/Chicago', label: 'Chicago' },
  { id: 'America/New_York', label: 'New York' },
  { id: 'America/Sao_Paulo', label: 'São Paulo' },
  { id: 'Europe/London', label: 'London' },
  { id: 'Europe/Paris', label: 'Paris' },
  { id: 'Europe/Berlin', label: 'Berlin' },
  { id: 'Europe/Moscow', label: 'Moscow' },
  { id: 'Asia/Dubai', label: 'Dubai' },
  { id: 'Asia/Kolkata', label: 'Mumbai' },
  { id: 'Asia/Shanghai', label: 'Shanghai' },
  { id: 'Asia/Tokyo', label: 'Tokyo' },
  { id: 'Australia/Sydney', label: 'Sydney' },
];

export const CURRENCIES: CurrencySymbol[] = ['$', '€', '£', '¥', '₹'];

export interface DayReelState {
  pinnedModes: ModeId[];
  activeMode: ModeId;
  autoSwitch: boolean;
  events: CalendarEvent[];
  stops: GpsStop[];
  media: MediaItem[]; // metadata mirror of IndexedDB (dataUrl unused at rest in LS)
  replayToggles: ReplayToggles;
  replayLength: ReplayLengthId;
  narrator: NarratorId;
  tier: TierId;
  foundingUnlocked: boolean;
  lastAutoSwitchSlot: string;
  settings: Settings;
}

const STORAGE_KEY = 'dayreel:state:v1';
const SETTINGS_KEY = 'dayreel:settings:v1';

function defaultEvents(): CalendarEvent[] {
  return [
    { id: 'ev1', title: 'Standup with team', time: '09:30', location: 'Zoom', alarmSynced: true, completed: true },
    { id: 'ev2', title: 'Lunch with Maya', time: '12:30', location: 'Verde Kitchen', alarmSynced: true, completed: false },
    { id: 'ev3', title: 'Dentist appointment', time: '16:00', location: 'Bright Smile Clinic', alarmSynced: false, completed: false },
    { id: 'ev4', title: 'Gym — leg day', time: '18:30', location: 'Ironhouse Gym', alarmSynced: false, completed: false },
  ];
}

export function sampleStops(): GpsStop[] {
  const t = (h: number, m: number) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  return [
    { id: 's1', name: 'Home', lat: 37.7749, lng: -122.4194, time: t(7, 15), source: 'sample' },
    { id: 's2', name: 'Bluebird Coffee', lat: 37.7771, lng: -122.4246, time: t(8, 2), source: 'sample' },
    { id: 's3', name: 'Downtown Office', lat: 37.7863, lng: -122.4062, time: t(9, 12), source: 'sample' },
    { id: 's4', name: 'Verde Kitchen', lat: 37.7831, lng: -122.4129, time: t(12, 30), source: 'sample' },
    { id: 's5', name: 'Riverside Park', lat: 37.7962, lng: -122.3976, time: t(17, 45), source: 'sample' },
  ];
}

export function defaultSettings(): Settings {
  return { timezone: 'auto', tempUnit: 'F', distUnit: 'mi', clock24: false, currency: '$' };
}

export function defaultState(): DayReelState {
  return {
    pinnedModes: ['weather', 'dining'],
    activeMode: 'weather',
    autoSwitch: false,
    events: defaultEvents(),
    stops: sampleStops(),
    media: [],
    replayToggles: {
      includeMap: true,
      includeStops: true,
      includeEvents: true,
      includeMedia: true,
      includeCards: true,
    },
    replayLength: 'free15',
    narrator: 'calm',
    tier: 'free',
    foundingUnlocked: false,
    lastAutoSwitchSlot: '',
    settings: defaultSettings(),
  };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultSettings();
    return { ...defaultSettings(), ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(s: Settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
}

export function loadState(): DayReelState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<DayReelState>;
    const merged: DayReelState = { ...defaultState(), ...parsed };
    // Media blobs now live in IndexedDB; strip any legacy inline data.
    if (merged.media.length) merged.media = merged.media.map((m) => ({ ...m, dataUrl: '' }));
    return merged;
  } catch {
    return defaultState();
  }
}

export function saveState(state: DayReelState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    try {
      const slim = { ...state, media: state.media.slice(-1).map((m) => ({ ...m, dataUrl: '' })) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    } catch {
      // give up silently
    }
  }
}

export function tierIndex(tier: TierId): number {
  if (tier === 'founding') return 2;
  return Math.max(0, TIERS.findIndex((t) => t.id === tier));
}

export function tierName(tier: TierId): string {
  const t = TIERS.find((x) => x.id === tier);
  return t ? t.name : 'Free';
}

export const APP_NAME = CONFIG.APP_NAME;
