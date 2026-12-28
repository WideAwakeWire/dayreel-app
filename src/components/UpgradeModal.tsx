import React, { useEffect } from 'react';
import { X, Check, Sparkles } from 'lucide-react';
import { TIERS, CONFIG } from '@/config';
import { useApp } from '@/state/AppContext';

export default function UpgradeModal() {
  const { upgradeOpen, setUpgradeOpen, setTier, state } = useApp();

  useEffect(() => {
    if (!upgradeOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUpgradeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [upgradeOpen, setUpgradeOpen]);

  if (!upgradeOpen) return null;

  const handleCheckout = (tierId: string, url: string) => {
    if (url) {
      window.open(url, '_blank', 'noopener');
      return;
    }
    // Demo mode while no live checkout link is configured:
    setTier(tierId === 'founding' ? 'founding' : tierId === 'free' ? 'free' : (tierId as 'plus' | 'pro'));
    setUpgradeOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setUpgradeOpen(false)}
      />
      <div className="relative z-10 w-full sm:max-w-lg max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border border-white/10 bg-ink-850/95 backdrop-blur-2xl p-5 pb-8 shadow-glass animate-fade-up">
        <button
          onClick={() => setUpgradeOpen(false)}
          className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={18} className="text-sun-400" />
          <h2 className="text-xl font-bold text-white">Upgrade DayReel</h2>
        </div>
        <p className="text-sm text-white/55 mb-5">
          Unlock every feed mode, longer replays, and pro narrators. Cancel anytime.
        </p>

        {state.tier !== 'free' && (
          <div className="mb-4 rounded-xl border border-mint-500/30 bg-mint-500/10 px-4 py-2.5 text-sm text-mint-300">
            Current plan: <strong>{state.tier === 'founding' ? 'Founding Member' : state.tier === 'pro' ? 'Pro' : 'Plus'}</strong>
          </div>
        )}

        <div className="space-y-3">
          {TIERS.map((tier) => {
            const hasLink = Boolean(tier.checkoutUrl);
            return (
              <div
                key={tier.id}
                className={`relative rounded-2xl border p-4 transition-colors ${
                  tier.highlight
                    ? 'border-mint-500/40 bg-mint-500/[0.07]'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                {tier.highlight && (
                  <span className="absolute -top-2 left-4 rounded-full bg-mint-500 px-2 py-0.5 text-[10px] font-bold text-ink-950">
                    MOST POPULAR
                  </span>
                )}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2">
                      <h3 className="text-base font-bold text-white">{tier.name}</h3>
                      <span className="text-lg font-bold text-white">{tier.price}</span>
                      <span className="text-xs text-white/50">{tier.cadence}</span>
                    </div>
                    <p className="text-xs text-white/55 mt-0.5">{tier.tagline}</p>
                    <ul className="mt-2.5 space-y-1.5">
                      {tier.perks.map((perk) => (
                        <li key={perk} className="flex items-start gap-2 text-xs text-white/75">
                          <Check size={13} className="mt-0.5 shrink-0 text-mint-400" />
                          {perk}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                {tier.id !== 'free' && (
                  <button
                    onClick={() => handleCheckout(tier.id, tier.checkoutUrl)}
                    className={`mt-3 w-full rounded-xl py-2.5 text-sm font-semibold transition-all active:scale-[0.98] ${
                      tier.highlight
                        ? 'bg-mint-500 text-ink-950 hover:bg-mint-400'
                        : 'bg-white/10 text-white hover:bg-white/15 border border-white/10'
                    }`}
                  >
                    {hasLink ? `Get ${tier.name}` : `Get ${tier.name} (demo)`}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-center text-[11px] text-white/40">
          {CONFIG.STRIPE_PLUS_URL
            ? 'Secure checkout via Stripe.'
            : 'Demo mode: no live checkout connected yet. Add your payment links in one config file to go live.'}
        </p>
      </div>
    </div>
  );
}
