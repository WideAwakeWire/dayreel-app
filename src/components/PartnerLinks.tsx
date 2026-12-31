import { useApp } from '@/state/AppContext';
import type { ModeId } from '@/lib/dayreel';

// Swap in your affiliate links here once a company approves you.
const LINKS: Partial<Record<ModeId, [string, string][]>> = {
  deals: [['GasBuddy', 'https://www.gasbuddy.com'], ['PlugShare (EV charging)', 'https://www.plugshare.com'], ['Flipp (store deals)', 'https://flipp.com']],
  shopping: [['Flipp (store deals)', 'https://flipp.com'], ['Stores on OpenStreetMap', 'https://www.openstreetmap.org']],
  markets: [['Live stocks: Webull', 'https://www.webull.com'], ['Live stocks: Moomoo', 'https://www.moomoo.com'], ['Charts: TradingView', 'https://www.tradingview.com']],
  events: [['Ticketmaster', 'https://www.ticketmaster.com']],
  sports: [['ESPN scores', 'https://www.espn.com']],
  news: [['Wide Awake Wire news', 'https://wideawakewire.github.io/wideawakewire/']],
};

export default function PartnerLinks() {
  const { state } = useApp();
  const links = LINKS[state.activeMode];
  if (!links) return null;
  return (
    <div className="mt-5 space-y-2 px-4">
      <p className="text-[11px] uppercase tracking-wider text-white/45">Open for live info</p>
      {links.map(([name, url]) => (
        <a key={name} href={url} target="_blank" rel="noopener noreferrer"
          className="block rounded-xl border border-white/10 bg-white/5 py-2.5 text-center text-sm font-semibold text-mint-300 hover:bg-white/10">
          {name} ↗
        </a>
      ))}
    </div>
  );
}
