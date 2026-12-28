import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Square, Share2, Copy, Mail, Volume2, Film } from 'lucide-react';
import { useApp } from '@/state/AppContext';
import { GlassCard, SectionTitle, Toggle, Badge } from '@/components/ui';
import { REPLAY_LENGTHS, NARRATORS, tierIndex, type ReplayToggles, type NarratorId, type ReplayLengthId } from '@/lib/dayreel';
import { collectFacts, buildScript, type ScriptLine } from '@/lib/narrator';
import { CONFIG } from '@/config';
import { localizeMeta } from '@/lib/format';

function StoryPlayer({ script, seconds }: { script: ScriptLine[]; seconds: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<number | null>(null);
  const startedAt = useRef<number>(0);
  const remaining = useRef<number>(0);

  const cardMs = script.length > 0 ? (seconds * 1000) / script.length : 3000;

  useEffect(() => {
    setIndex(0);
    setPaused(false);
    remaining.current = cardMs;
  }, [script, cardMs]);

  useEffect(() => {
    if (paused) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt.current));
      return;
    }
    startedAt.current = Date.now();
    timerRef.current = window.setTimeout(() => {
      setIndex((i) => (i + 1 < script.length ? i + 1 : 0));
      remaining.current = cardMs;
    }, remaining.current || cardMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [paused, index, script.length, cardMs]);

  if (script.length === 0) {
    return (
      <GlassCard className="p-6 text-center">
        <p className="text-sm text-white/50">Nothing to show yet — turn on some content toggles below.</p>
      </GlassCard>
    );
  }

  const line = script[index];
  const progress = ((index + 1) / script.length) * 100;

  return (
    <GlassCard className="overflow-hidden">
      <div className="h-1 bg-white/10">
        <div className="h-full bg-mint-400 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>
      <button onClick={() => setPaused((p) => !p)} className="block w-full p-6 text-left">
        <p className="text-[10px] uppercase tracking-[0.18em] text-mint-300 mb-2">
          Scene {index + 1} of {script.length} {paused ? '· paused' : ''}
        </p>
        <p key={index} className="text-lg font-medium leading-relaxed text-white animate-fade-up">
          {line.text}
        </p>
      </button>
    </GlassCard>
  );
}

function NarratorStrip({ script }: { script: ScriptLine[] }) {
  const { state, setNarrator, setUpgradeOpen } = useApp();
  const [speaking, setSpeaking] = useState(false);
  const [subIndex, setSubIndex] = useState(0);
  const isPro = tierIndex(state.tier) >= 2;
  const current = NARRATORS.find((n) => n.id === state.narrator)!;
  const stoppedRef = useRef(false);

  const stop = () => {
    stoppedRef.current = true;
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  };

  useEffect(() => () => stop(), []);

  const play = () => {
    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support voice narration.');
      return;
    }
    window.speechSynthesis.cancel();
    stoppedRef.current = false;
    setSpeaking(true);
    setSubIndex(0);

    let i = 0;
    const speakNext = () => {
      if (stoppedRef.current || i >= script.length) {
        setSpeaking(false);
        return;
      }
      const line = script[i];
      setSubIndex(i);
      const utter = new SpeechSynthesisUtterance(line.text);
      utter.pitch = current.pitch;
      utter.rate = current.rate;
      utter.onend = () => {
        i += 1;
        window.setTimeout(speakNext, line.pauseAfter);
      };
      window.speechSynthesis.speak(utter);
    };
    speakNext();
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {NARRATORS.map((n) => {
          const locked = n.pro && !isPro;
          const selected = state.narrator === n.id;
          return (
            <button
              key={n.id}
              onClick={() => {
                if (locked) {
                  setUpgradeOpen(true);
                  return;
                }
                setNarrator(n.id as NarratorId);
              }}
              className={`relative rounded-xl border px-2 py-2.5 text-[11px] font-semibold transition-all active:scale-[0.97] ${
                selected
                  ? 'border-mint-500/50 bg-mint-500/15 text-mint-300'
                  : locked
                    ? 'border-white/10 bg-white/[0.03] text-white/40'
                    : 'border-white/10 bg-white/[0.05] text-white/70 hover:bg-white/10'
              }`}
            >
              {n.name}
              {locked && <span className="absolute -top-1.5 -right-1.5 rounded-full bg-sun-400 px-1 text-[9px] font-bold text-ink-950">PRO</span>}
            </button>
          );
        })}
      </div>

      {speaking && (
        <GlassCard className="p-4 text-center animate-pop">
          <Volume2 size={16} className="mx-auto mb-2 text-mint-300 animate-pulse-soft" />
          <p className="text-sm font-medium text-white">{script[subIndex]?.text}</p>
          <p className="mt-1 text-[10px] text-white/40">
            subtitle {subIndex + 1} / {script.length}
          </p>
        </GlassCard>
      )}

      <button
        onClick={speaking ? stop : play}
        className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all active:scale-[0.98] ${
          speaking ? 'bg-rose-450/20 text-rose-450 border border-rose-450/40' : 'bg-mint-500 text-ink-950 hover:bg-mint-400'
        }`}
      >
        {speaking ? <Square size={15} /> : <Play size={15} />}
        {speaking ? 'Stop Narrator' : 'Play Narrator'}
      </button>
    </div>
  );
}

function ReplayLengthPicker() {
  const { state, setReplayLength, setUpgradeOpen } = useApp();
  const currentTier = tierIndex(state.tier);
  return (
    <div className="space-y-2">
      {REPLAY_LENGTHS.map((rl) => {
        const locked = currentTier < rl.minTier;
        const selected = state.replayLength === rl.id;
        return (
          <button
            key={rl.id}
            onClick={() => {
              if (locked) {
                setUpgradeOpen(true);
                return;
              }
              setReplayLength(rl.id as ReplayLengthId);
            }}
            className={`w-full flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-all active:scale-[0.99] ${
              selected
                ? 'border-mint-500/50 bg-mint-500/10'
                : locked
                  ? 'border-white/10 bg-white/[0.03]'
                  : 'border-white/10 bg-white/[0.05] hover:bg-white/10'
            }`}
          >
            <div>
              <p className={`text-sm font-semibold ${locked ? 'text-white/40' : 'text-white'}`}>{rl.label}</p>
              <p className="text-[11px] text-white/45">
                {rl.tier === 'free' ? 'Free' : rl.tier === 'plus' ? 'Plus — 3 photos + 1 video · 30-day archive' : 'Pro — all media · custom music · auto-send'}
              </p>
            </div>
            {locked ? (
              <Badge tone="warn">{rl.tier.toUpperCase()}</Badge>
            ) : selected ? (
              <Badge tone="good">Selected</Badge>
            ) : (
              <Badge tone="info">Available</Badge>
            )}
          </button>
        );
      })}
    </div>
  );
}

function PrivacyToggles() {
  const { state, setReplayToggle } = useApp();
  const labels: Array<{ key: keyof ReplayToggles; label: string }> = [
    { key: 'includeMap', label: 'GPS map' },
    { key: 'includeStops', label: 'Individual stops' },
    { key: 'includeEvents', label: 'Calendar events' },
    { key: 'includeMedia', label: 'Photos & videos' },
    { key: 'includeCards', label: 'Market / shopping cards' },
  ];
  return (
    <div className="space-y-1">
      {labels.map(({ key, label }) => (
        <div key={key} className="flex items-center justify-between rounded-xl bg-white/[0.04] px-4 py-2.5">
          <span className="text-sm text-white/80">{label}</span>
          <Toggle on={state.replayToggles[key]} onChange={(v) => setReplayToggle(key, v)} label={label} />
        </div>
      ))}
    </div>
  );
}

function ShareRow({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  const email = () => {
    const subject = encodeURIComponent('My DayReel — daily replay');
    const body = encodeURIComponent(text);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };
  const native = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My DayReel', text });
      } catch {
        // user cancelled
      }
    } else {
      void copy();
    }
  };
  return (
    <div className="grid grid-cols-3 gap-2">
      <button onClick={() => void copy()} className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] py-3 text-white transition-all hover:bg-white/10 active:scale-[0.98]">
        <Copy size={16} className={copied ? 'text-mint-300' : ''} />
        <span className="text-[10px] font-semibold">{copied ? 'Copied!' : 'Copy'}</span>
      </button>
      <button onClick={email} className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] py-3 text-white transition-all hover:bg-white/10 active:scale-[0.98]">
        <Mail size={16} />
        <span className="text-[10px] font-semibold">Email</span>
      </button>
      <button onClick={() => void native()} className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/[0.05] py-3 text-white transition-all hover:bg-white/10 active:scale-[0.98]">
        <Share2 size={16} />
        <span className="text-[10px] font-semibold">Share</span>
      </button>
    </div>
  );
}

export default function ReplayTab() {
  const { state } = useApp();
  const settings = state.settings;
  // keep the script in sync with unit/currency preference for shared text
  const facts = useMemo(() => collectFacts(state, new Date()), [state]);
  const length = REPLAY_LENGTHS.find((r) => r.id === state.replayLength)!;
  const script = useMemo(() => {
    const raw = buildScript(state, facts, new Date());
    if (settings.currency === '$' && settings.distUnit === 'mi') return raw;
    return raw.map((l) => ({ ...l, text: localizeMeta(l.text, settings) }));
  }, [state, facts, settings]);

  const shareText = useMemo(() => {
    const parts: string[] = [
      `${CONFIG.APP_NAME} — my day, replayed`,
      '',
      ...script.map((l) => `• ${l.text}`),
      '',
      `Stops logged: ${state.stops.length} · Alarms synced: ${facts.alarmCount} · Media: ${facts.photoCount} photos, ${facts.videoCount} videos`,
    ];
    return parts.join('\n');
  }, [script, state.stops.length, facts.alarmCount, facts.photoCount, facts.videoCount]);

  return (
    <div className="space-y-5 px-4 pt-3 pb-4">
      <div className="flex items-center gap-2 px-1">
        <Film size={16} className="text-mint-300" />
        <h1 className="text-lg font-bold text-white">Daily Replay</h1>
        <Badge tone="good">Always available</Badge>
      </div>

      <StoryPlayer script={script} seconds={length.seconds} />

      <div>
        <SectionTitle>Narrator Mode</SectionTitle>
        <NarratorStrip script={script} />
      </div>

      <div>
        <SectionTitle>Replay Length</SectionTitle>
        <ReplayLengthPicker />
      </div>

      <div>
        <SectionTitle>Privacy & Detail Controls</SectionTitle>
        <PrivacyToggles />
      </div>

      <div>
        <SectionTitle>Share Your Reel</SectionTitle>
        <ShareRow text={shareText} />
      </div>
    </div>
  );
}
