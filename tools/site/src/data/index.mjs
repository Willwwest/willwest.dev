// One import for every page module:  import { site, services, pricing, ... } from '../data/index.mjs';
export { site, bookHref } from './site.mjs';
export { services, serviceBySlug, saasPlaybooks, keepSaasWhen } from './services.mjs';
export { pricing, guarantees, bundles, estimator, priceFor } from './pricing.mjs';
export { workCategories, workCategoryLabels, work, workBySlug, workNote } from './work.mjs';
export { partners, partnerBySlug } from './partners.mjs';
export {
  stats, headlineStats, logos, logosNote, industries, media, portrait, headshot, photos, career, skills,
  process, pointOfView,
} from './proof.mjs';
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

// Lowest one-time price for a service, e.g. 'From $4,000'. Null when it has none (quote-only).
export function fromPrice(slug) {
  const rows = pricingForService(slug).filter((p) => p.price.unit === 'one-time' && p.price.min != null);
  if (!rows.length) return null;
  const min = Math.min(...rows.map((p) => p.price.min));
  return `From $${min.toLocaleString('en-US')}`;
}

// Work categories with at least one item, in filter order. Use it to hide empty chips (e.g. 'saas').
export function activeWorkCategories() {
  const used = new Set(work.flatMap((w) => w.categories));
  return workCategories.filter((c) => used.has(c));
}
