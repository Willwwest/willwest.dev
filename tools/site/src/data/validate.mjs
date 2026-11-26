// Data gate. Run:  node tools/site/src/data/validate.mjs
// Checks shapes, cross-references (pricingKeys, proof slugs, bundles, tiers), that every asset path
// exists with its stated pixel size, and the copy rules (headline <= 6 words, body <= 2 sentences).
// Exits 1 on any error. Warnings (long sentences) do not fail the run.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as D from './index.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const arr = (v, lo, hi) => Array.isArray(v) && v.length >= lo && v.length <= hi;

const SLUGS = ['websites', 'forward-deployed-engineering', 'agentic-workflows', 'saas-replacement', 'ai-training', 'hackathons', 'consulting'];
const URLS = SLUGS.map((s) => (s === 'consulting' ? '/consulting/' : `/services/${s}/`));
const COLORS = { websites: 'sky', 'forward-deployed-engineering': 'teal', 'agentic-workflows': 'violet', 'saas-replacement': 'coral', 'ai-training': 'lime', hackathons: 'amber', consulting: 'orchid' };

// ---------- site
const { site } = D;
for (const k of ['name', 'role', 'origin', 'email', 'location', 'footerTagline']) if (!isStr(site[k])) err(`site.${k} missing`);
if (site.origin !== 'https://willwest.dev') err('site.origin');
if (site.email !== 'quotes@willwest.dev') err('site.email');
if (site.bookingUrl !== null) err('site.bookingUrl must be null until a booking tool is chosen');
for (const k of ['linkedin', 'github', 'youtube', 'spotify']) if (!/^https:\/\//.test(site.social?.[k] ?? '')) err(`site.social.${k}`);
if (!arr(site.nav, 1, 8) || !site.nav.every((n) => isStr(n.label) && /^\//.test(n.href))) err('site.nav');

// ---------- pricing
const { pricing, guarantees, bundles, estimator } = D;
const pkeys = new Set();
for (const p of pricing) {
  if (pkeys.has(p.key)) err(`pricing duplicate key ${p.key}`);
  pkeys.add(p.key);
  if (!SLUGS.includes(p.service) && p.service !== 'partners') err(`pricing ${p.key}: bad service ${p.service}`);
  if (!['one-time', 'month', 'quote'].includes(p.price?.unit)) err(`pricing ${p.key}: bad unit`);
  if (!['published', 'proposed', 'referral'].includes(p.status)) err(`pricing ${p.key}: bad status`);
  if (p.price.unit === 'quote') {
    if (p.price.min !== null || p.price.max !== null) err(`pricing ${p.key}: quote rows carry null min/max`);
  } else {
    if (!(Number.isFinite(p.price.min) && Number.isFinite(p.price.max) && p.price.min < p.price.max)) err(`pricing ${p.key}: min/max`);
    const want = `$${p.price.min.toLocaleString('en-US')}–$${p.price.max.toLocaleString('en-US')}${p.price.unit === 'month' ? '/mo' : ''}`;
    if (p.priceLabel !== want) err(`pricing ${p.key}: priceLabel "${p.priceLabel}" != "${want}"`);
  }
  if (p.service === 'partners' && (p.status !== 'referral' || p.price.unit !== 'quote')) err(`pricing ${p.key}: partner rows are referral + quote`);
  if (!isStr(p.offer) || !isStr(p.timeline) || !arr(p.includes, 1, 6)) err(`pricing ${p.key}: offer/timeline/includes`);
}
const LEGACY = { 'idea-sprint': [2000, 3000, 'one-time'], 'mvp-build': [15000, 30000, 'one-time'], 'product-partner': [6000, 10000, 'month'] };
for (const [k, [lo, hi, unit]] of Object.entries(LEGACY)) {
  const p = pricing.find((r) => r.key === k);
  if (!p || p.price.min !== lo || p.price.max !== hi || p.price.unit !== unit || p.status !== 'published') err(`pricing ${k}: must match legacy ${lo}–${hi} ${unit} published`);
}
for (const p of pricing) if (p.status === 'published' && !LEGACY[p.key]) err(`pricing ${p.key}: only the three legacy offers may be 'published'`);
if (!arr(guarantees, 2, 4) || !guarantees.every((g) => isStr(g.title) && isStr(g.body))) err('guarantees');
for (const g of guarantees) {
  if (g.appliesTo && !(Array.isArray(g.appliesTo) && g.appliesTo.every((s) => SLUGS.includes(s)) && isStr(g.scope))) err(`guarantee ${g.title}: appliesTo must list service slugs and carry a scope label`);
}
for (const s of SLUGS) if (!D.guaranteesFor(s).some((g) => /24 hours/.test(g.title))) err(`guarantees: ${s} has no 24-hour quote promise near its price`);
for (const b of bundles) for (const k of b.includes) if (!pkeys.has(k)) err(`bundle ${b.key}: unknown pricingKey ${k}`);
if (estimator.base !== 15000 || estimator.cap !== 30000) err('estimator base/cap must equal the MVP build range');

// ---------- work
const { work, workCategories } = D;
const wslugs = new Set();
for (const w of work) {
  if (wslugs.has(w.slug)) err(`work duplicate ${w.slug}`);
  wslugs.add(w.slug);
  for (const k of ['slug', 'title', 'client', 'summary', 'result', 'href']) if (!isStr(w[k])) err(`work ${w.slug}: ${k}`);
  if (!(w.year === null || Number.isInteger(w.year))) err(`work ${w.slug}: year`);
  if (!arr(w.categories, 1, 3) || !w.categories.every((c) => workCategories.includes(c))) err(`work ${w.slug}: categories`);
  if (typeof w.external !== 'boolean' || typeof w.featured !== 'boolean') err(`work ${w.slug}: external/featured`);
  if (w.external !== /^https?:/.test(w.href)) err(`work ${w.slug}: external flag disagrees with href`);
  if (w.image !== null) for (const k of ['src', 'srcAvif', 'alt']) if (!isStr(w.image[k])) err(`work ${w.slug}: image.${k}`);
}
const featured = work.filter((w) => w.featured).length;
if (featured !== 3) err(`work: ${featured} featured, want 3`);

// ---------- services
const { services } = D;
if (services.map((s) => s.slug).join() !== SLUGS.join()) err('services order/slugs differ from REDESIGN.md section 1');
services.forEach((s, i) => {
  if (s.url !== URLS[i]) err(`service ${s.slug}: url`);
  if (s.color !== COLORS[s.slug]) err(`service ${s.slug}: color ${s.color} != ${COLORS[s.slug]}`);
  for (const k of ['name', 'short', 'headline', 'subline', 'summary']) if (!isStr(s[k])) err(`service ${s.slug}: ${k}`);
  if (s.short.split(/\s+/).length > 2) err(`service ${s.slug}: short label > 2 words`);
  if (!arr(s.forWho, 3, 3)) err(`service ${s.slug}: forWho must be 3`);
  if (!arr(s.deliverables, 4, 6)) err(`service ${s.slug}: deliverables 4–6`);
  if (!arr(s.steps, 3, 4) || !s.steps.every((x) => isStr(x.title) && isStr(x.body))) err(`service ${s.slug}: steps 3–4`);
  if (!arr(s.faq, 4, 6) || !s.faq.every((x) => isStr(x.q) && isStr(x.a))) err(`service ${s.slug}: faq 4–6`);
  if (!isStr(s.cta?.label) || !/^\//.test(s.cta?.href ?? '')) err(`service ${s.slug}: cta`);
  if (!Array.isArray(s.proof)) err(`service ${s.slug}: proof`);
  for (const w of s.proof) if (!wslugs.has(w)) err(`service ${s.slug}: proof slug ${w} not in work.mjs`);
  if (!arr(s.pricingKeys, 1, 4)) err(`service ${s.slug}: pricingKeys`);
  for (const k of s.pricingKeys) if (!pkeys.has(k)) err(`service ${s.slug}: unknown pricingKey ${k}`);
});
for (const p of pricing) if (p.service !== 'partners' && !services.find((s) => s.slug === p.service).pricingKeys.includes(p.key)) warn(`pricing ${p.key} not listed in its own service's pricingKeys`);

// ---------- partners
const { partners } = D;
for (const p of partners) {
  for (const k of ['slug', 'name', 'category', 'headline', 'subline']) if (!isStr(p[k])) err(`partner ${p.slug}: ${k}`);
  if (p.url !== null) err(`partner ${p.slug}: url must be null`);
  if (p.cta?.href !== `/book/?topic=${p.slug}`) err(`partner ${p.slug}: cta must route to /book/?topic=${p.slug}`);
  if (!arr(p.body, 1, 3) || !arr(p.fit, 1, 4)) err(`partner ${p.slug}: body/fit`);
  if (p.pricingKey && !pkeys.has(p.pricingKey)) err(`partner ${p.slug}: pricingKey`);
}

// ---------- training
const { tiers, hackathon } = D;
for (const t of tiers) {
  if (!pkeys.has(t.pricingKey)) err(`tier ${t.key}: pricingKey`);
  if (!isStr(t.name) || !isStr(t.size) || !arr(t.formats, 1, 4) || !arr(t.outcomes, 1, 5)) err(`tier ${t.key}: fields`);
}
if (!pkeys.has(hackathon.pricingKey)) err('hackathon.pricingKey');
if (!arr(hackathon.steps, 3, 5) || !arr(hackathon.youGet, 3, 6)) err('hackathon steps/youGet');

// ---------- proof
const { stats, logos } = D;
const LEGACY_STATS = ['67', '100s', '12', '4 wks'];
if (stats.map((s) => s.value).join() !== LEGACY_STATS.join()) err('stats must keep the legacy numbers');
if (logos.length !== 18) err(`logos: ${logos.length}, legacy has 18`);

// ---------- assets on disk, with real pixel sizes
function dims(file) {
  const b = readFileSync(file);
  if (b.slice(1, 4).toString() === 'PNG') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) return null;
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      i += 2 + b.readUInt16BE(i + 2);
    }
    return null;
  }
  const at = b.indexOf('ispe');
  if (at > 0) return [b.readUInt32BE(at + 8), b.readUInt32BE(at + 12)];
  return null;
}
const checked = new Map();
function asset(p, w, h, where) {
  if (p === null || p === undefined) return;
  if (!/^\//.test(p)) return err(`${where}: path must be root-relative: ${p}`);
  const file = path.join(ROOT, p.split('?')[0]);
  if (!existsSync(file)) return err(`${where}: missing on disk ${p}`);
  checked.set(p, true);
  if (w && h && /\.(png|jpe?g|avif)$/i.test(p)) {
    const d = dims(file);
    if (!d) warn(`${where}: could not read size of ${p}`);
    else if (d[0] !== w || d[1] !== h) err(`${where}: ${p} is ${d[0]}x${d[1]}, data says ${w}x${h}`);
  }
}
for (const l of logos) asset(l.src, l.width, l.height, `logo ${l.name}`);
for (const w of work) {
  if (w.image) { asset(w.image.src, w.image.width, w.image.height, `work ${w.slug}`); asset(w.image.srcAvif, w.image.width, w.image.height, `work ${w.slug}`); }
  if (!w.external) asset(w.href.endsWith('/') ? null : w.href, 0, 0, `work ${w.slug} href`);
}
for (const p of [D.portrait, D.headshot, ...D.photos]) {
  asset(p.src, p.width, p.height, `photo ${p.key ?? p.src}`);
  asset(p.srcAvif, p.width, p.height, `photo ${p.key ?? p.src}`);
  if (p.srcAvifSmall) asset(p.srcAvifSmall, p.srcAvifSmallWidth, Math.round((p.height * p.srcAvifSmallWidth) / p.width), `photo ${p.key} small`);
}
for (const c of D.career) {
  asset(c.photo.src, c.photo.width, c.photo.height, `career ${c.title}`);
  asset(c.photo.srcAvif, c.photo.width, c.photo.height, `career ${c.title}`);
  asset(c.photo.fullSrc, c.photo.fullWidth, c.photo.fullHeight, `career ${c.title} full`);
}

// ---------- copy rules
const words = (s) => s.replace(/[—–]/g, ' ').trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s) => s.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/).filter(Boolean);
const headlines = [];
const head = (where, s) => { headlines.push([where, s, words(s)]); if (words(s) > 6) err(`headline > 6 words: ${where}: "${s}"`); };
const body = (where, s) => {
  const ss = sentences(s);
  if (ss.length > 2) err(`body > 2 sentences: ${where}: "${s}"`);
  for (const x of ss) if (words(x) > 20) warn(`long sentence (${words(x)} words): ${where}: "${x}"`);
};
head('site.hero', site.hero.headline); body('site.hero.subline', site.hero.subline);
for (const s of services) {
  head(`service ${s.slug}`, s.headline);
  body(`service ${s.slug} subline`, s.subline);
  body(`service ${s.slug} summary`, s.summary);
  s.steps.forEach((x, i) => { if (words(x.title) > 3) err(`step title > 3 words: ${s.slug}: ${x.title}`); body(`service ${s.slug} step ${i + 1}`, x.body); });
  s.faq.forEach((x, i) => body(`service ${s.slug} faq ${i + 1}`, x.a));
}
for (const p of partners) { head(`partner ${p.slug}`, p.headline); p.body.forEach((b, i) => body(`partner ${p.slug} body ${i + 1}`, b)); }
head('hackathon', hackathon.headline); head('training intro', D.trainingIntro.headline);
hackathon.steps.forEach((x, i) => body(`hackathon step ${i + 1}`, x.body));
for (const g of guarantees) { head(`guarantee`, g.title); body(`guarantee ${g.title}`, g.body); }
for (const w of work) { head(`work ${w.slug}`, w.title); body(`work ${w.slug} summary`, w.summary); }
for (const p of pricing) body(`pricing ${p.key} blurb`, p.blurb);
for (const b of bundles) body(`bundle ${b.key}`, b.pitch);

// Banned content anywhere in the data: emoji, markup, partner claims, invented sites.
const strings = [];
const walk = (v, where) => {
  if (typeof v === 'string') strings.push([where, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`);
};
for (const k of ['site', 'services', 'pricing', 'guarantees', 'bundles', 'work', 'partners', 'stats', 'logos', 'tiers', 'hackathon', 'photos', 'career', 'saasPlaybooks', 'keepSaasWhen', 'pointOfView']) walk(D[k], k);
for (const [where, s] of strings) {
  if (/\p{Extended_Pictographic}/u.test(s)) err(`emoji in ${where}`);
  if (/[<>]/.test(s)) err(`markup in ${where}: "${s}"`);
  if (/lower fees|cheaper than|save \d|saves? \$|\d+% (cheaper|savings?)/i.test(s)) err(`claim in ${where}: "${s}"`);
}
// Every dollar figure in services/training/partners copy must be a price from pricing.mjs.
const labels = pricing.map((p) => p.priceLabel).join(' ');
for (const [where, s] of strings.filter(([w]) => /^(services|partners|tiers|hackathon|saasPlaybooks)/.test(w))) {
  for (const m of s.match(/\$\d{1,3}(?:,\d{3})*(?:–\$\d{1,3}(?:,\d{3})*)?(?:\/mo)?/g) ?? []) if (!labels.includes(m)) err(`price not from pricing.mjs in ${where}: ${m}`);
}

// ---------- report
console.log('Headline word counts:');
for (const [where, s, n] of headlines) console.log(`  ${n > 6 ? 'FLAG' : ' ok '} ${String(n).padStart(2)}  ${where}: ${s}`);
console.log(`\nAssets verified on disk: ${checked.size}`);
console.log(`Work: ${work.length} items, ${featured} featured; categories in use: ${D.activeWorkCategories().join(', ')}`);
console.log(`Pricing rows: ${pricing.length} (${['published', 'proposed', 'referral'].map((s) => `${pricing.filter((p) => p.status === s).length} ${s}`).join(', ')})`);
if (warns.length) console.log(`\nWarnings (${warns.length}):\n  ` + warns.join('\n  '));
if (errors.length) {
  console.log(`\nERRORS (${errors.length}):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('\nData OK');
