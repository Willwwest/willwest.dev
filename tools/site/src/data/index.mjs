// One import for every page module:  import { site, services, pricing, ... } from '../data/index.mjs';
export { site, bookHref, callLabel } from './site.mjs';
export { services, serviceBySlug } from './services.mjs';
export { pricing, guarantees, guaranteesFor, BUILD_SERVICES, bundles, estimator, saasEstimator, saasPlaybooks, keepSaasWhen, priceFor } from './pricing.mjs';
export { workCategories, workCategoryLabels, work, workBySlug, workNote } from './work.mjs';
export { partners, partnerBySlug } from './partners.mjs';
export {
  stats, headlineStats, logos, logosNote, industries, media, portrait, headshot, photos, career, skills,
  process, pointOfView,
} from './proof.mjs';
// The fix log rows for the consulting proof band (sections.mjs printout(); WS3 owns the data).
export { printout as fixLog } from './proof.mjs';
export { tiers, hackathon, trainingIntro } from './training.mjs';

import { services } from './services.mjs';
import { pricing } from './pricing.mjs';
import { work, workCategories } from './work.mjs';

// Pricing rows for a service, in that service's pricingKeys order.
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

// A service's entry price, read from its FIRST pricingKey only (a later key can be another
// service's offer listed as a next step, e.g. consulting -> Idea Sprint): 'From $4,000',
// 'From $300/mo' for a monthly row, 'Quoted' for a quote-only row, null when nothing is priced.
// `service` is a slug or a services.mjs entry; `table` defaults to pricing.mjs. This is the one
// rule: components/sections.mjs fromPrice() delegates here.
export function fromPrice(service, table = pricing) {
  const s = typeof service === 'string' ? services.find((x) => x.slug === service) : service;
  const key = s && Array.isArray(s.pricingKeys) ? s.pricingKeys[0] : null;
  const row = key && Array.isArray(table) ? table.find((p) => p.key === key) : null;
  if (!row || !row.price) return null;
  if (row.price.unit === 'quote') return 'Quoted';
  if (row.price.min == null) return null;
  return `From $${Number(row.price.min).toLocaleString('en-US')}${row.price.unit === 'month' ? '/mo' : ''}`;
}

// Work categories with at least one item, in filter order. Use it to hide empty chips (e.g. 'saas').
export function activeWorkCategories() {
  const used = new Set(work.flatMap((w) => w.categories));
  return workCategories.filter((c) => used.has(c));
}
