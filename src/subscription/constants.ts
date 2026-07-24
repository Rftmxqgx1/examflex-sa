export const DEFAULT_PLANS = [
  { name: 'Free', code: 'free', description: 'Basic access to past papers and AI tutor', price: 0, currency: 'ZAR', durationDays: null, features: ['10 queries/day', 'Past papers (current year)', 'Basic progress tracking'], sortOrder: 0 },
  { name: 'Premium Monthly', code: 'monthly', description: 'Unlock everything — cancel anytime', price: 59, currency: 'ZAR', durationDays: 30, features: ['Unlimited AI tutor queries', 'All past papers (all years)', 'Advanced progress analytics', 'Parent reports', 'Priority support'], sortOrder: 1 },
  { name: 'Premium Annual', code: 'annual', description: 'Best value — save 40%', price: 420, currency: 'ZAR', durationDays: 365, features: ['Everything in Premium Monthly', '2 months free (save R288)', 'Early access to new papers', 'Premium badge'], sortOrder: 2 },
];
