import { feedFor, modeHighlightLine } from '@/lib/feedData';
import type { DayReelState, NarratorId } from '@/lib/dayreel';

export interface ScriptLine {
  text: string;
  pauseAfter: number; // ms
}

export interface ReplayFact {
  events: string[];
  stops: string[];
  alarmCount: number;
  photoCount: number;
  videoCount: number;
  topEvent: string | null;
  lastStop: string | null;
}

export function collectFacts(state: DayReelState, now: Date): ReplayFact {
  const events = state.replayToggles.includeEvents
    ? state.events.filter((e) => e.title.trim()).map((e) => `${e.title} at ${e.time}`)
    : [];
  const stops = state.replayToggles.includeStops
    ? state.stops.slice(0, 6).map((s) => s.name)
    : [];
  return {
    events,
    stops,
    alarmCount: state.events.filter((e) => e.alarmSynced).length,
    photoCount: state.replayToggles.includeMedia ? state.media.filter((m) => m.type === 'photo').length : 0,
    videoCount: state.replayToggles.includeMedia ? state.media.filter((m) => m.type === 'video').length : 0,
    topEvent: events[0] ?? null,
    lastStop: stops[stops.length - 1] ?? null,
  };
}

export function buildScript(state: DayReelState, facts: ReplayFact, now: Date): ScriptLine[] {
  const hh = now.getHours();
  const partOfDay = hh < 12 ? 'morning' : hh < 17 ? 'afternoon' : 'evening';
  const modeLine = modeHighlightLine(state.activeMode);
  const feed = feedFor(state.activeMode);
  const feedTop = feed[0]?.title;
  const stopCount = facts.stops.length;
  const firstStop = facts.stops[0] ?? 'home base';
  const weather = feedFor('weather')[0]?.title ?? 'The weather did weather things';

  switch (state.narrator) {
    case 'witty':
      return withPauses([
        `Okay okay, so this ${partOfDay} started like any other.`,
        firstStop ? `First stop, ${firstStop}. Classic. Predictable. Iconic.` : 'First stop: the couch. We respect it.',
        stopCount > 1 ? `Then like ${stopCount} more stops, because apparently walking is free.` : 'And then… honestly not much moving happened.',
        facts.topEvent ? `Calendar says "${facts.topEvent}". The calendar never lies. Unfortunately.` : 'No calendar events. A mystery day. Very artsy.',
        `${weather}. Sure. Riveting stuff.`,
        feedTop ? `Meanwhile in ${state.activeMode} news: ${feedTop}. You're welcome.` : '',
        modeLine ? `In the end, ${modeLine}.` : '',
        `${facts.photoCount} photo${facts.photoCount === 1 ? '' : 's'} captured, zero regrets. This… is your DayReel.`,
      ]);
    case 'announcer':
      return withPauses([
        `LADIES AND GENTLEMEN — welcome to the ${partOfDay} edition of THE DAILY REEL!`,
        firstStop ? `Starting strong at ${firstStop}! What a launch!` : 'A quiet start! The crowd goes mild!',
        stopCount > 1 ? `STOP NUMBER ${stopCount}: ${facts.lastStop ?? 'unknown territory'}! UNBELIEVABLE!` : 'One stop. One legend. That is efficiency, folks!',
        facts.topEvent ? `THE CALENDAR STRIKES: ${facts.topEvent}! Will they make it?!` : 'Empty calendar! Freedom mode! ACTIVATED!',
        `${weather.toUpperCase()}! THE SKIES HAVE SPOKEN!`,
        facts.alarmCount > 0 ? `${facts.alarmCount} alarm${facts.alarmCount === 1 ? '' : 's'} synced and ready! Time waits for NO ONE!` : '',
        modeLine ? `AND THE FINAL SCORE: ${modeLine}!` : '',
        `THIS… WAS YOUR DAY. AND WHAT A DAY IT WAS. dayReeeeeeel!`,
      ]);
    case 'calm':
    default:
      return withPauses([
        `In a world of endless scrolling… this was your ${partOfDay}.`,
        firstStop ? `It began at ${firstStop}, like most stories do.` : 'It began quietly, at home base.',
        stopCount > 1 ? `From there, ${stopCount} stops unfolded across the day.` : 'From there, the day kept a gentle pace.',
        facts.topEvent ? `At its center, one moment: ${facts.topEvent}.` : 'No appointments. Just open hours.',
        `${weather}. The day offered little resistance.`,
        feedTop ? `Somewhere between it all, ${feedTop.toLowerCase()} caught your eye.` : '',
        modeLine ? `And by the end, ${modeLine}.` : '',
        `This was your day. Your reel. Your story.`,
      ]);
  }
}

function withPauses(lines: (string | undefined | null)[]): ScriptLine[] {
  return lines
    .filter((l): l is string => Boolean(l && l.trim()))
    .map((text, i, arr) => ({
      text,
      pauseAfter: i === arr.length - 1 ? 0 : /!$/.test(text) ? 700 : 420,
    }));
}

export function scriptToPlainText(state: DayReelState, facts: ReplayFact, now: Date): string {
  const script = buildScript(state, facts, now);
  return script.map((l) => l.text).join('\n\n');
}
