// Hand-tuned sample data so every feed mode feels alive with zero paid APIs.
import type { ModeId } from '@/lib/dayreel';

export interface TickerRow {
  symbol: string;
  name: string;
  price: string;
  change: number;
}

export interface FeedRow {
  icon: string;
  title: string;
  meta: string;
  badge?: string;
  badgeTone?: 'good' | 'warn' | 'bad' | 'info';
  demo?: boolean;
}

const FEEDS: Record<ModeId, FeedRow[]> = {
  shopping: [
    { icon: '🏬', title: 'Nordstrom Rack — Union Sq', meta: 'Open until 9:00 PM · 0.8 mi', badge: 'Extra 25% off clearance', badgeTone: 'good', demo: true },
    { icon: '🛒', title: 'Whole Foods Market', meta: 'Open until 10:00 PM · 1.2 mi', badge: 'Weekly deals end today', badgeTone: 'warn', demo: true },
    { icon: '👟', title: 'Foot Locker — Powell St', meta: 'Open until 8:00 PM · 0.4 mi', badge: 'Air Max restock', badgeTone: 'info', demo: true },
    { icon: '📚', title: 'City Lights Books', meta: 'Open until 10:30 PM · 1.6 mi', badge: 'Staff picks 2-for-1', badgeTone: 'good', demo: true },
  ],
  markets: [
    { icon: '🟢', title: 'S&P 500', meta: '5,872.16', badge: '+0.84%', badgeTone: 'good', demo: true },
    { icon: '🟢', title: 'NASDAQ', meta: '18,972.42', badge: '+1.22%', badgeTone: 'good', demo: true },
    { icon: '🟢', title: 'BTC / USD', meta: '$96,418', badge: '+2.41%', badgeTone: 'good', demo: true },
    { icon: '🔴', title: 'ETH / USD', meta: '$3,318', badge: '-0.63%', badgeTone: 'bad', demo: true },
    { icon: '🟡', title: 'Gold', meta: '$2,647/oz', badge: '+0.12%', badgeTone: 'info', demo: true },
  ],
  photos: [
    { icon: '🏔️', title: 'Dolomites, Italy — dawn fog', meta: 'Curated world photo' },
    { icon: '🌆', title: 'Hong Kong — neon alley at 2 AM', meta: 'Curated world photo' },
    { icon: '🏜️', title: 'Wadi Rum, Jordan — red sands', meta: 'Curated world photo' },
    { icon: '🎻', title: 'Budapest — street violinist', meta: 'Curated world photo' },
  ],
  dining: [
    { icon: '🥗', title: 'Verde Kitchen', meta: 'Lunch special: grain bowl + drink', badge: '~8 min wait', badgeTone: 'good', demo: true },
    { icon: '🍜', title: 'Kome Ramen', meta: 'Tonkotsu Tuesday — $13', badge: '~22 min wait', badgeTone: 'warn', demo: true },
    { icon: '🌮', title: 'Taqueria del Sol', meta: 'Taco trio happy hour until 6', badge: '~5 min wait', badgeTone: 'good', demo: true },
    { icon: '☕', title: 'Bluebird Coffee', meta: 'Your usual: oat flat white', badge: 'Open now', badgeTone: 'info', demo: true },
  ],
  weather: [
    { icon: '⛅', title: 'Partly cloudy — 61°F', meta: 'Feels like 58°F · high 66° / low 51°' },
    { icon: '🌬️', title: 'Air quality: 42 (Good)', meta: 'AQI · light breeze from the west' },
    { icon: '🚋', title: 'Commute: 24 min to Downtown', meta: 'Muni N-line on time · light traffic' },
    { icon: '🌦️', title: 'Rain chance 10% at 6 PM', meta: 'Umbrella optional' },
  ],
  events: [
    { icon: '🎤', title: 'Indie night at The Chapel', meta: 'Doors 8 PM · $18', badge: 'Tickets left', badgeTone: 'warn', demo: true },
    { icon: '🎭', title: 'Improv comedy — Punch Line', meta: '9:30 PM · $15', badge: '2-for-1 with code', badgeTone: 'good', demo: true },
    { icon: '🎬', title: 'Rooftop cinema: classic noir', meta: '8:45 PM · $12', badge: 'Bring a blanket', badgeTone: 'info', demo: true },
  ],
  deals: [
    { icon: '⛽', title: 'Cheapest fuel: $4.19/gal', meta: 'Costco · 1.8 mi', badge: 'Save 22¢', badgeTone: 'good', demo: true },
    { icon: '🧻', title: 'Essentials basket check', meta: 'Paper towels + oat milk + eggs', badge: '~$14.80 nearby', badgeTone: 'info', demo: true },
    { icon: '🥯', title: 'Bakery day-end: 40% off', meta: 'After 7 PM · 0.9 mi', badgeTone: 'good', demo: true },
  ],
  focus: [
    { icon: '🎯', title: 'Finish portfolio site hero', meta: 'Top task · ~45 min' },
    { icon: '✉️', title: 'Reply to Dana about contract', meta: 'Top task · ~10 min' },
    { icon: '🧾', title: 'Submit expense report', meta: 'Top task · ~15 min' },
  ],
  health: [
    { icon: '❤️', title: 'Resting heart rate: 58 bpm', meta: 'Looking good this week', demo: true },
    { icon: '👣', title: 'Steps today: 6,412', meta: '72% of your 8.9k pace', demo: true },
    { icon: '💧', title: 'Hydration: 4 of 8 glasses', meta: 'Two to go before dinner', demo: true },
    { icon: '😴', title: 'Last night: 7h 12m sleep', meta: 'Sleep score 82', demo: true },
  ],
  news: [
    { icon: '🌍', title: 'Global chip deal clears final hurdle', meta: 'Brief · 30 sec read' },
    { icon: '🚇', title: 'City approves night metro pilot', meta: 'Brief · 25 sec read' },
    { icon: '🔋', title: 'Battery breakthrough hits mass production', meta: 'Brief · 40 sec read' },
    { icon: '🍿', title: 'Weekend box office surprise hit', meta: 'Brief · 20 sec read' },
  ],
  travel: [
    { icon: '🧭', title: "Hidden stairway — Lyon St steps", meta: 'Local gem · sunrise best', badge: '1.1 mi', badgeTone: 'info' },
    { icon: '🖼️', title: 'Mini museum of old arcade machines', meta: 'Free Thursdays', badge: '0.7 mi', badgeTone: 'good' },
    { icon: '🌅', title: 'Best sunset bench: Tank Hill', meta: 'Golden hour 5:42 PM', badge: '2.3 mi', badgeTone: 'info' },
  ],
  sports: [
    { icon: '🏀', title: 'Warriors 108 — Lakers 102', meta: 'Q4 4:12 · LIVE', badge: 'LIVE', badgeTone: 'bad', demo: true },
    { icon: '⚽', title: 'Arsenal 2 — City 1', meta: 'Full time', demo: true },
    { icon: '🏈', title: '49ers vs Seahawks', meta: 'Tonight 5:15 PM', badge: 'Upcoming', badgeTone: 'info', demo: true },
  ],
};

export function feedFor(mode: ModeId): FeedRow[] {
  return FEEDS[mode] ?? [];
}

export function modeHighlightLine(mode: ModeId): string {
  switch (mode) {
    case 'shopping': return 'you scouted 4 stores and only spent money in zero of them';
    case 'markets': return 'the portfolio drifted sideways while you refreshed it 14 times';
    case 'photos': return 'you saw three corners of the world from a very small screen';
    case 'dining': return 'the lunch special beat the sad desk sandwich by a landslide';
    case 'weather': return 'the sky stayed mostly neutral, like a good co-pilot';
    case 'events': return 'the night had options, and the options had you';
    case 'deals': return 'the wallet stayed mostly closed, and that was the real flex';
    case 'focus': return 'the top three tasks stared back, and some blinked first';
    case 'health': return 'the body filed a positive mid-year report';
    case 'news': return 'the world kept scrolling, two minutes at a time';
    case 'travel': return 'the map had secrets, and you found at least one of them';
    case 'sports': return 'the scoreboards had opinions, loud ones';
  }
}
