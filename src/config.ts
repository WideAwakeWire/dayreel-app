// ============================================================
// DayReel — single config file
// Drop in your live Stripe / Lemon Squeezy checkout links here.
// Leave a URL as '' to fall back to the in-app "coming soon" note.
// ============================================================

export const CONFIG = {
  APP_NAME: 'DayReel',

  // Checkout links (paste your live payment links here)
  STRIPE_PLUS_URL: '',
  STRIPE_PRO_URL: '',
  STRIPE_FOUNDING_URL: '',

  // Contact / share
  SUPPORT_EMAIL: 'hello@dayreel.app',
} as const;

export type TierId = 'free' | 'plus' | 'pro' | 'founding';

export interface TierDef {
  id: TierId;
  name: string;
  price: string;
  cadence: string;
  tagline: string;
  perks: string[];
  checkoutUrl: string;
  highlight?: boolean;
}

export const TIERS: TierDef[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    cadence: 'forever',
    tagline: 'Your day, replayed quick.',
    perks: [
      '2 active feed modes',
      '15-second quick recap replay',
      '1 photo in replay · 24-hr history',
      'Calm Documentary narrator preview',
    ],
    checkoutUrl: '',
  },
  {
    id: 'plus',
    name: 'Plus',
    price: '$3.99',
    cadence: '/mo',
    tagline: 'The full daily cut.',
    perks: [
      '60-second full recap replay',
      '3 photos + 1 video in replay',
      '30-day replay archive',
      'All 12 feed modes unlocked',
    ],
    checkoutUrl: CONFIG.STRIPE_PLUS_URL,
    highlight: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$6.99',
    cadence: '/mo',
    tagline: 'Director-level control.',
    perks: [
      '3-minute extended cut replay',
      'All media · custom music',
      'Unlimited replay archive',
      'Scheduled auto-send + Pro narrators',
    ],
    checkoutUrl: CONFIG.STRIPE_PRO_URL,
  },
  {
    id: 'founding',
    name: 'Founding Member',
    price: '$29',
    cadence: 'one-time',
    tagline: 'Limited early-bird pass.',
    perks: [
      'Everything in Pro, forever',
      'Founding badge on your reel',
      'Vote on the roadmap',
      'Price locked for life',
    ],
    checkoutUrl: CONFIG.STRIPE_FOUNDING_URL,
  },
];
