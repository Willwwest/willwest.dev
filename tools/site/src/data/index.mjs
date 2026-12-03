// One import for every page module:  import { site, services, pricing, ... } from '../data/index.mjs';
export { site, bookHref, callLabel } from './site.mjs';
export { services, serviceBySlug } from './services.mjs';
export { pricing, guarantees, guaranteesFor, BUILD_SERVICES, bundles, estimator, saasEstimator, saasPlaybooks, keepSaasWhen, priceFor } from './pricing.mjs';
export { workCategories, workCategoryLabels, work, workBySlug, workNote } from './work.mjs';
export { partners, partnerBySlug } from './partners.mjs';
export {
  stats, headlineStats, logos, logosNote, industries, media, portrait, headshot, photos, career, careerFieldPhoto, skills,
  process, pointOfView,
} from './proof.mjs';
// The fix log rows for the consulting proof band (sections.mjs printout(); WS3 owns the data).
export { printout as fixLog } from './proof.mjs';
export { tiers, hackathon, trainingIntro } from './training.mjs';

import { services } from './services.mjs';
import { pricing, UNIT_SUFFIX } from './pricing.mjs';
import { partners } from './partners.mjs';
import { work, workCategories } from './work.mjs';

// Full rate card: group every offer by its owner, including the three partner referrals. A
// service that only sells shared rows (apps: the App MVP, owned by forward-deployed-engineering)
// has no panel of its own, so each row prints once and the estimator keeps the App MVP, Idea
// Sprint and Product Partner in one panel.
export const pricingPanels = [
  ...services.map(({ slug, short }) => ({ slug, label: short })),
  { slug: 'partners', label: 'Partners' },
].map((panel) => ({ ...panel, rows: pricing.filter((row) => row.service === panel.slug) }))
  .filter((panel) => panel.rows.length);

// The option values in the rendered select are also the client's ?topic= allowlist.
export const bookingTopics = [...services, ...partners].map(({ slug, name }) => ({ value: slug, label: name }));

// The inverse of the partner nameplates actually rendered on service pages.
export function servicesForPartner(slug) {
  return services.filter((service) => service.partner?.slugs.includes(slug));
}

// Pricing rows for a service, in that service's pricingKeys order (its own rows and any shared ones).
export function pricingForService(slug) {
  const s = services.find((x) => x.slug === slug);
  if (!s) return [];
  return s.pricingKeys.map((k) => pricing.find((p) => p.key === k)).filter(Boolean);
}

// Work items for a service's proof list, in order. Empty array when there is no real proof yet.
export function proofForService(slug) {
  const s = services.find((x) => x.slug === slug);
  if (!s) return [];
  return s.proof.map((w) => work.find((x) => x.slug === w)).filter(Boolean);
}

// A service's entry price, read from its first pricingKey: 'From $2,000',
// 'From $100/yr' for a yearly row, 'From $500/wk' for a weekly one, 'Quoted' for a quote-only row, null when nothing is priced.
// `service` is a slug or a services.mjs entry; `table` defaults to pricing.mjs. This is the one
// rule: components/sections.mjs fromPrice() delegates here.
export function fromPrice(service, table = pricing) {
  const s = typeof service === 'string' ? services.find((x) => x.slug === service) : service;
  const key = s && Array.isArray(s.pricingKeys) ? s.pricingKeys[0] : null;
  const row = key && Array.isArray(table) ? table.find((p) => p.key === key) : null;
  if (!row || !row.price) return null;
  if (row.price.unit === 'quote') return 'Quoted';
  if (row.price.min == null) return null;
  return `From $${Number(row.price.min).toLocaleString('en-US')}${UNIT_SUFFIX[row.price.unit] ?? ''}`;
}

// Work categories with at least one item, in filter order. Use it to hide empty chips (e.g. 'saas').
export function activeWorkCategories() {
  const used = new Set(work.flatMap((w) => w.categories));
  return workCategories.filter((c) => used.has(c));
}
