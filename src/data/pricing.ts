export const studioUrl = 'https://studio.shot.is/';

/** Where Studio CTAs point while Studio sign-in is invite-only: the waitlist
 *  form on the home page. A link to Studio itself would end on "waitlisted". */
export const studioWaitlistHref = '/#join';

export const launchOffer = {
  label: 'Launch offer',
  price: '$4.99',
  priceValue: '4.99',
  currency: 'USD',
  unit: 'per video',
  note: 'Launch price for Studio early access. Once you are in, Studio shows the model, duration, and credit cost before you generate.',
};

export type PricingOption = {
  id: 'single' | 'packs' | 'managed';
  eyebrow: string;
  title: string;
  price: string;
  unit: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
};

/** Managed first: it is the one offer anyone can buy today. */
export const pricingOptions: PricingOption[] = [
  {
    id: 'managed',
    eyebrow: 'Available now',
    title: 'Managed production',
    price: 'Custom',
    unit: 'per campaign',
    description:
      'We direct, generate, QA, and cut finished ad variants ready for paid social — no tools to learn, no creators to wrangle.',
    features: [
      'Creative direction & hook scripting',
      'Human QA on faces, products, and labels',
      'Test-ready edits named by hook and angle',
    ],
    cta: 'Brief a campaign',
    href: '/contact',
    featured: true,
  },
  {
    id: 'single',
    eyebrow: 'Studio · early access',
    title: 'One AI video',
    price: launchOffer.price,
    unit: 'per video',
    description:
      'Generate a real ad in SHOT.IS Studio with zero subscription. Invite-only during launch — join the list and we email your slot.',
    features: [
      'Pay per video, no monthly lock-in',
      'Reference-locked faces and products',
      'Exact credit cost shown before you run',
    ],
    cta: 'Request early access',
    href: studioWaitlistHref,
  },
  {
    id: 'packs',
    eyebrow: 'Studio · volume',
    title: 'Video packs',
    price: 'Volume',
    unit: 'credit packs',
    description:
      'Built for teams testing 10+ hooks a week across multiple models. Pack pricing unlocks inside Studio with your invite.',
    features: [
      'Multi-variant hook and angle testing',
      'Route credits across Veo, Kling & more',
      'Transparent checkout pricing inside Studio',
    ],
    cta: 'Join waitlist',
    href: studioWaitlistHref,
  },
];

export const pricingPageMeta = {
  path: '/pricing',
  dateModified: '2026-11-11',
  title: 'SHOT.IS Pricing: Managed AI Ads + Studio Early Access',
  description:
    'Managed AI UGC ad production, quoted per campaign brief. SHOT.IS Studio, the self-serve app, is in invite-only early access at a $4.99 launch price per video.',
};
