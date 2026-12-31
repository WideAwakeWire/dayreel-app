import React, { useEffect, useMemo, useState } from 'react';
import { Lock, AlarmClock, CheckCircle2, Circle, Zap, Settings2, CalendarPlus, RefreshCw, Search, MapPin } from 'lucide-react';
import { MODES, type ModeId } from '@/lib/dayreel';
import { useApp } from '@/state/AppContext';
import { GlassCard, Toggle, SectionTitle, Badge } from '@/components/ui';
import { feedFor, type FeedRow } from '@/lib/feedData';
import { fmtClock, fmtDate, fmtEventTime, countdownText, fmtTemp, fmtWind, localizeMeta, wallNow, downloadEventIcs } from '@/lib/format';
import { weatherEmoji, weatherLabel, aqiLabel } from '@/lib/weather';
import { useWeather } from '@/lib/useWeather';

function useTickingNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}

function WeatherCard() {
  const { state } = useApp();
  const { weather, place, loading, error, refresh, searchCity, useDeviceLocation: locateDevice } = useWeather();
  const [query, setQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const settings = state.settings;

  const temp = weather ? fmtTemp(weather.tempC, settings.tempUnit) : null;
  const feels = weather ? fmtTemp(weather.feelsC, settings.tempUnit) : null;

  return (
    <GlassCard className="p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {loading && !weather ? (
            <p className="text-sm text-white/50 animate-pulse-soft">Fetching live weather…</p>
          ) : weather && temp !== null && feels !== null ? (
            <>
              <div className="flex items-center gap-2">
                <span className="text-2xl leading-none">{weatherEmoji(weather.code)}</span>
                <p className="text-lg font-bold text-white">
                  {temp}°{settings.tempUnit} — {weatherLabel(weather.code).toLowerCase()}
                </p>
              </div>
              <p className="text-xs text-white/50 mt-1">
                Feels like {feels}° · {fmtWind(weather.windKmh, settings.distUnit)} wind · humidity {weather.humidity}%
                {weather.rainPct !== null ? ` · rain ${weather.rainPct}%` : ''}
              </p>
              <p className="text-xs text-white/50 mt-0.5">
                {weather.aqi !== null ? `Air quality: ${weather.aqi} ${aqiLabel(weather.aqi)}` : 'Air quality unavailable'}
              </p>
              <p className="mt-1.5 flex items-center gap-1 text-[10px] text-white/40">
                <MapPin size={10} />
                {weather.place} · live via Open-Meteo
                <button onClick={refresh} className="ml-1 rounded p-0.5 hover:bg-white/10" aria-label="Refresh weather">
                  <RefreshCw size={10} />
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="text-2xl leading-none">⛅</span>
                <p className="text-lg font-bold text-white">
                  {fmtTemp(16, settings.tempUnit)}°{settings.tempUnit} — partly cloudy
                  <Badge tone="warn">Demo</Badge>
                </p>
              </div>
              <p className="text-xs text-white/50 mt-1">
                Feels like {fmtTemp(13, settings.tempUnit)}° · {settings.distUnit === 'mi' ? '9 mph' : '14 km/h'} wind · AQI 42 (Good)
              </p>
              <p className="mt-1 text-[11px] text-sun-400">{error ?? 'Enable location for live weather.'}</p>
            </>
          )}
        </div>
        <button
          onClick={() => setShowSearch((s) => !s)}
          className="shrink-0 rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Change location"
        >
          <Search size={15} />
        </button>
      </div>

      {showSearch && (
        <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
          <div className="flex gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city… e.g. Lisbon"
              className="flex-1 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-mint-500/50"
            />
            <button
              onClick={() => void searchCity(query).then((ok) => ok && setShowSearch(false))}
              disabled={loading}
              className="rounded-xl bg-mint-500 px-3 text-xs font-bold text-ink-950 hover:bg-mint-400 disabled:opacity-50"
            >
              Go
            </button>
          </div>
          <button
            onClick={() => locateDevice()}
            className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-2 text-xs font-semibold text-white/70 hover:bg-white/10"
          >
            Use my device location
          </button>
          {place && <p className="text-[10px] text-white/40">Current: {place.name} ({place.source === 'device' ? 'device GPS' : place.source === 'city' ? 'city search' : 'sample'})</p>}
        </div>
      )}
    </GlassCard>
  );
}

function EventRow(props: {
  title: string;
  time: string;
  location: string;
  alarmSynced: boolean;
  completed: boolean;
  wall: ReturnType<typeof wallNow>;
  clock24: boolean;
  onToggleAlarm: () => void;
  onToggleCompleted: () => void;
}) {
  const countdown = countdownText(props.time, props.wall);
  return (
    <GlassCard className="p-3">
      <div className="flex items-center gap-3">
        <button onClick={props.onToggleCompleted} className="shrink-0" aria-label="Toggle completed">
          {props.completed ? (
            <CheckCircle2 size={20} className="text-mint-400" />
          ) : (
            <Circle size={20} className="text-white/30 hover:text-white/60 transition-colors" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-mint-300">{fmtEventTime(props.time, props.clock24)}</span>
            <span className={`text-sm font-medium truncate ${props.completed ? 'text-white/40 line-through' : 'text-white'}`}>
              {props.title}
            </span>
          </div>
          <p className="text-[11px] text-white/45 truncate">{props.location}</p>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          {props.alarmSynced && countdown && (
            <span className={`text-[10px] font-mono ${countdown === 'now' ? 'text-rose-450 animate-pulse-soft' : 'text-sky-450'}`}>
              {countdown === 'now' ? 'RINGING' : `in ${countdown}`}
            </span>
          )}
          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                downloadEventIcs({
                  title: props.title,
                  time: props.time,
                  location: props.location,
                  wall: props.wall,
                })
              }
              className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-[10px] font-semibold text-white/60 border border-white/10 hover:bg-white/10 transition-all active:scale-95"
              aria-label="Add to phone calendar"
            >
              <CalendarPlus size={11} />
              .ics
            </button>
            <button
              onClick={props.onToggleAlarm}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all active:scale-95 ${
                props.alarmSynced
                  ? 'bg-mint-500/20 text-mint-300 border border-mint-500/40'
                  : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
              }`}
            >
              <AlarmClock size={11} />
              {props.alarmSynced ? 'Alarm on' : 'Sync Alarm'}
            </button>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

function ModeChipGrid() {
  const { state, setActiveMode, togglePinnedMode, setUpgradeOpen } = useApp();
  const free = state.tier === 'free';

  const handleModeClick = (m: ModeId) => {
    const isPinned = state.pinnedModes.includes(m);
    if (!isPinned && free && state.pinnedModes.length >= 2) {
      setUpgradeOpen(true);
      return;
    }
    if (!isPinned) togglePinnedMode(m);
    setActiveMode(m);
  };

  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
      {MODES.map((m) => {
        const pinned = state.pinnedModes.includes(m.id);
        const active = state.activeMode === m.id;
        const locked = free && !pinned && state.pinnedModes.length >= 2;
        return (
          <button
            key={m.id}
            onClick={() => handleModeClick(m.id)}
            className={`shrink-0 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all active:scale-95 border ${
              active
                ? 'bg-mint-500 text-ink-950 border-mint-500 shadow-glow'
                : pinned
                  ? 'bg-mint-500/15 text-mint-300 border-mint-500/40'
                  : locked
                    ? 'bg-white/[0.03] text-white/35 border-white/10'
                    : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
            }`}
          >
            <span>{m.emoji}</span>
            <span className="whitespace-nowrap">{m.label}</span>
            {locked && <Lock size={11} className="text-sun-400" />}
          </button>
        );
      })}
    </div>
  );
}

function FeedRowCard({ row, i }: { row: FeedRow; i: number }) {
  const { state } = useApp();
  const meta = useMemo(() => localizeMeta(row.meta, state.settings), [row.meta, state.settings]);
  return (
    <GlassCard className="p-3.5 animate-fade-up">
      <div className="flex items-start gap-3" style={{ animationDelay: `${i * 40}ms` }}>
        <span className="text-xl leading-none mt-0.5">{row.icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white">{localizeMeta(row.title, state.settings)}</p>
          <p className="text-xs text-white/50 mt-0.5">{meta}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {row.badge && <Badge tone={row.badgeTone ?? 'info'}>{localizeMeta(row.badge, state.settings)}</Badge>}
          {row.demo && <Badge tone="warn">Demo</Badge>}
        </div>
      </div>
    </GlassCard>
  );
}

function ActiveModeFeed() {
  const { state, togglePinnedMode, setUpgradeOpen } = useApp();
  const mode = MODES.find((m) => m.id === state.activeMode)!;
  const isWeatherMode = mode.id === 'weather';
  const rows = feedFor(mode.id);
  const pinned = state.pinnedModes.includes(mode.id);
  const canPinMore = state.tier !== 'free' || state.pinnedModes.length < 2;

  return (
    <div className="space-y-2">
      {isWeatherMode && <WeatherCard />}
      {rows.map((row, i) => (
        <FeedRowCard key={`${row.title}-${i}`} row={row} i={i} />
      ))}
      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] p-3">
        <div className="flex items-center gap-2 text-xs text-white/60">
          <Zap size={13} className="text-sun-400" />
          {pinned ? `${mode.label} is pinned active` : `${mode.label} — temporary view`}
        </div>
        {pinned ? (
          <button onClick={() => togglePinnedMode(mode.id)} className="text-[11px] font-semibold text-white/50 hover:text-white transition-colors">
            Unpin
          </button>
        ) : canPinMore ? (
          <button onClick={() => togglePinnedMode(mode.id)} className="text-[11px] font-semibold text-mint-300 hover:text-mint-400 transition-colors">
            Pin active
          </button>
        ) : (
          <button onClick={() => setUpgradeOpen(true)} className="flex items-center gap-1 text-[11px] font-semibold text-sun-400">
            <Lock size={11} /> Upgrade
          </button>
        )}
      </div>
    </div>
  );
}

function AutoSwitchRow() {
  const { state, set, setUpgradeOpen } = useApp();
  const locked = state.tier === 'free';
  return (
    <GlassCard className="p-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm font-semibold text-white flex items-center gap-1.5">
            Auto-Switch by Time of Day
            {locked && <Lock size={12} className="text-sun-400" />}
          </p>
          <p className="text-[11px] text-white/50 mt-0.5">
            Morning: Weather/News · Midday: Dining/Deals · Evening: World Photos & Replay
          </p>
        </div>
        <Toggle
          on={state.autoSwitch}
          disabled={locked}
          onChange={(v) => {
            if (locked) {
              setUpgradeOpen(true);
              return;
            }
            set((s) => ({ ...s, autoSwitch: v, lastAutoSwitchSlot: '' }));
          }}
          label="Auto-switch by time of day"
        />
      </div>
    </GlassCard>
  );
}

export default function TodayTab() {
  const { state, set, setSettingsOpen } = useApp();
  const now = useTickingNow();
  const settings = state.settings;
  const wall = useMemo(() => wallNow(settings.timezone, now), [settings.timezone, now]);

  // Slot key = minute in the display zone, so auto-switch reacts to zone changes too.
  const slotKey = `${wall.y}-${wall.m}-${wall.d}-${Math.floor(wall.mins / 60)}`;
  useEffect(() => {
    if (!state.autoSwitch || state.lastAutoSwitchSlot === slotKey) return;
    const hours = Math.floor(wall.mins / 60);
    const timeSlot = hours < 12 ? 'morning' : hours < 17 ? 'midday' : 'evening';
    set((s) => {
      const next: ModeId = timeSlot === 'morning' ? 'weather' : timeSlot === 'midday' ? 'dining' : 'photos';
      return { ...s, activeMode: next, lastAutoSwitchSlot: slotKey };
    });
  }, [state.autoSwitch, state.lastAutoSwitchSlot, slotKey, wall.mins, set]);

  const nextAlarm = useMemo(() => {
    const upcoming = state.events
      .filter((e) => e.alarmSynced && !e.completed)
      .map((e) => {
        const [h, m] = e.time.split(':').map(Number);
        const diff = h * 60 + m - wall.mins;
        return { event: e, diff };
      })
      .filter((x) => x.diff > -60)
      .sort((a, b) => a.diff - b.diff);
    return upcoming[0] ?? null;
  }, [state.events, wall.mins]);

  const syncedAlarms = state.events.filter((e) => e.alarmSynced).length;

  return (
    <div className="space-y-5 px-4 pt-3">
      {/* Clock header */}
      <div className="text-center pt-2 relative">
        <button
          onClick={() => setSettingsOpen(true)}
          className="absolute right-0 top-0 rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Open settings"
        >
          <Settings2 size={18} />
        </button>
        <p className="text-[11px] uppercase tracking-[0.2em] text-white/45">{fmtDate(now, settings)}</p>
        <p className="font-mono text-5xl font-semibold text-white mt-1 tabular-nums tracking-tight">
          {fmtClock(now, settings)}
        </p>
        {nextAlarm ? (
          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-mint-500/30 bg-mint-500/10 px-3 py-1">
            <AlarmClock size={12} className="text-mint-300" />
            <span className="text-[11px] font-medium text-mint-300">
              Next alarm: {nextAlarm.event.title} · {fmtEventTime(nextAlarm.event.time, settings.clock24)}
            </span>
          </div>
        ) : (
          <p className="mt-2.5 text-[11px] text-white/40">No alarms armed · {syncedAlarms} synced today</p>
        )}
      </div>

      <AutoSwitchRow />

      <div>
        <SectionTitle>Feed Mode</SectionTitle>
        <ModeChipGrid />
      </div>

      <div>
        <SectionTitle>Active Feed</SectionTitle>
        <ActiveModeFeed />
      </div>

      <div>
        <SectionTitle right={<span className="text-[11px] text-white/40">tap circle to complete</span>}>
          Calendar & Reminders
        </SectionTitle>
        <div className="space-y-2">
          {state.events.map((ev) => (
            <EventRow
              key={ev.id}
              title={ev.title}
              time={ev.time}
              location={ev.location}
              alarmSynced={ev.alarmSynced}
              completed={ev.completed}
              wall={wall}
              clock24={settings.clock24}
              onToggleAlarm={() =>
                set((s) => ({
                  ...s,
                  events: s.events.map((x) => (x.id === ev.id ? { ...x, alarmSynced: !x.alarmSynced } : x)),
                }))
              }
              onToggleCompleted={() =>
                set((s) => ({
                  ...s,
                  events: s.events.map((x) => (x.id === ev.id ? { ...x, completed: !x.completed } : x)),
                }))
              }
            />
          ))}
          <p className="px-1 pt-1 text-[10px] leading-relaxed text-white/40">
            Alarms ring while DayReel is open or installed & running. For alarms that work with the app closed, tap
            <span className="font-semibold text-white/60"> .ics</span> to add the event to your phone calendar.
          </p>
        </div>
      </div>
    </div>
  );
}
