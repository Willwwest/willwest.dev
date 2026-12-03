// Data gate. Run:  node tools/site/src/data/validate.mjs
// Checks shapes, cross-references (pricingKeys, proof slugs, bundles, tiers), that every asset path
// exists with its stated pixel size, and the copy lengths of COPY-V2.md A3 (H1 <= 10 words, H2 and
// guarantee titles <= 8, ledes <= 2 sentences and 32 words, index lines <= 16 words, list items
// <= 12 words, FAQ answers <= 2 sentences or 3 when one quotes a price).
// Exits 1 on any error. Warnings (long sentences) do not fail the run.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as D from './index.mjs';
import { record } from './proof.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const errors = [];
const warns = [];
const err = (m) => { errors.push(m); };
const warn = (m) => warns.push(m);
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const arr = (v, lo, hi) => Array.isArray(v) && v.length >= lo && v.length <= hi;

// The seven services of REDESIGN.md section 1, then apps (the home hero's third pillar, Dec 2026).
const SLUGS = ['websites', 'forward-deployed-engineering', 'agentic-workflows', 'saas-replacement', 'ai-training', 'hackathons', 'consulting', 'apps'];
const URLS = SLUGS.map((s) => (s === 'consulting' ? '/consulting/' : `/services/${s}/`));
// ART-DIRECTION.md 13.4: the figure each service page draws.
const FIGURES = { websites: 'page-markup', 'forward-deployed-engineering': 'stack', 'agentic-workflows': 'workflow', 'saas-replacement': 'bricks', 'ai-training': 'seats', hackathons: 'judging-sheet', consulting: 'two-weeks', apps: 'photo' };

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
  if (!['one-time', 'month', 'year', 'week', 'quote'].includes(p.price?.unit)) err(`pricing ${p.key}: bad unit`);
  if (!['published', 'proposed', 'referral'].includes(p.status)) err(`pricing ${p.key}: bad status`);
  if (p.price.unit === 'quote') {
    if (p.priceLabel !== 'Quoted on request') err(`pricing ${p.key}: invalid quote label`);
    if (p.price.min !== null || p.price.max !== null) err(`pricing ${p.key}: quote rows carry null min/max`);
  } else {
    // max null: an open-ended "from" price ('$100+/yr').
    const open = p.price.max === null;
    if (!(Number.isFinite(p.price.min) && p.price.min > 0 && (open || (Number.isFinite(p.price.max) && p.price.min < p.price.max)))) err(`pricing ${p.key}: min/max`);
    const suffix = { 'one-time': '', month: '/mo', year: '/yr', week: '/wk' }[p.price.unit];
    const want = `$${p.price.min.toLocaleString('en-US')}${open ? '+' : `–$${p.price.max?.toLocaleString('en-US')}`}${suffix}`;
    if (p.priceLabel !== want) err(`pricing ${p.key}: priceLabel "${p.priceLabel}" != "${want}"`);
  }
  if (p.service === 'partners' && (p.status !== 'referral' || p.price.unit !== 'quote')) err(`pricing ${p.key}: partner rows are referral + quote`);
  if (!isStr(p.offer) || !isStr(p.timeline) || !arr(p.includes, p.service === 'partners' ? 0 : 1, 6)) err(`pricing ${p.key}: offer/timeline/includes`);
  // leadDays (ART-DIRECTION.md 12.1): [min, max] days wherever the timeline is a duration
  // ('2–3 weeks'), null where it is a billing note ('Billed monthly') or the row is quote-only.
  if (p.price.unit !== 'quote' && !/^billed /i.test(p.timeline)) {
    const ld = p.leadDays;
    if (!(Array.isArray(ld) && ld.length === 2 && ld.every((n) => Number.isFinite(n) && n > 0) && ld[0] <= ld[1] && ld[1] <= 42)) err(`pricing ${p.key}: leadDays must be [min, max] days, 0 < min <= max <= 42`);
    else {
      const want = leadFromTimeline(p.timeline);
      if (!want) err(`pricing ${p.key}: cannot read a lead time from timeline "${p.timeline}" (teach leadFromTimeline)`);
      else if (want[0] !== ld[0] || want[1] !== ld[1]) err(`pricing ${p.key}: leadDays [${ld}] disagree with timeline "${p.timeline}" ([${want}])`);
    }
  } else if (p.leadDays !== null) err(`pricing ${p.key}: leadDays must be null on quote rows and billing-note timelines`);
}
// The lead time a timeline string states, in days: '2–3 weeks' [14, 21], '1 week' [7, 7],
// 'Half or full day' [0.5, 1], 'Full day' [1, 1], '1–2 days plus prep' [1, 2] (prep not counted).
function leadFromTimeline(t) {
  const s = String(t).toLowerCase().replace(/\s+plus prep$/, '');
  let m;
  if ((m = /^(\d+)–(\d+) weeks$/.exec(s))) return [m[1] * 7, m[2] * 7];
  if ((m = /^(\d+) weeks?$/.exec(s))) return [m[1] * 7, m[1] * 7];
  if ((m = /^(\d+)–(\d+) days$/.exec(s))) return [+m[1], +m[2]];
  if ((m = /^(\d+) days?$/.exec(s))) return [+m[1], +m[1]];
  if (s === 'half or full day') return [0.5, 1];
  if (s === 'full day') return [1, 1];
  if (s === 'half day') return [0.5, 0.5];
  return null;
}
// Prices Will has published: the two legacy offers (legacy-source:pricing/index.html) and his
// current website and app prices (laptop-lid wrap, 30 Nov 2026). max null = open-ended "from".
const PUBLISHED = {
  'idea-sprint': [2000, 3000, 'one-time'],
  'product-partner': [6000, 10000, 'month'],
  'basic-site': [100, null, 'year'],
  'site-seo': [500, null, 'year'],
  'app-mvp': [500, null, 'week'],
};
for (const [k, [lo, hi, unit]] of Object.entries(PUBLISHED)) {
  const p = pricing.find((r) => r.key === k);
  if (!p || p.price.min !== lo || p.price.max !== hi || p.price.unit !== unit || p.status !== 'published') err(`pricing ${k}: must match published ${lo}–${hi ?? 'open'} ${unit}`);
}
for (const p of pricing) if (p.status === 'published' && !PUBLISHED[p.key]) err(`pricing ${p.key}: only Will's published offers may be 'published'`);
if (!arr(guarantees, 2, 4) || !guarantees.every((g) => isStr(g.title) && isStr(g.body))) err('guarantees');
for (const g of guarantees) {
  if (g.appliesTo && !(Array.isArray(g.appliesTo) && g.appliesTo.every((s) => SLUGS.includes(s)) && isStr(g.scope))) err(`guarantee ${g.title}: appliesTo must list service slugs and carry a scope label`);
  // A scoped guarantee's shared body sits beside every offer in its scope (home rate card, hub,
  // /book/), so it may not promise one service's deliverable; each service in scope that has
  // variants carries its own wording (COPY-V2 B2, F-3).
  if (g.appliesTo && g.variants) {
    for (const s of g.appliesTo) if (!(g.variants[s] && isStr(g.variants[s].body))) err(`guarantee ${g.title}: ${s} has no service wording in variants`);
    if (/working software|your own data|pages|copy/i.test(g.body)) err(`guarantee ${g.title}: the shared body names a deliverable; keep it to what holds for every service in scope`);
  }
}
for (const s of SLUGS) if (!D.guaranteesFor(s).some((g) => /24 hours/.test(g.title))) err(`guarantees: ${s} has no 24-hour quote promise near its price`);
for (const b of bundles) for (const k of b.includes) if (!pkeys.has(k)) err(`bundle ${b.key}: unknown pricingKey ${k}`);
const mvpRate = pricing.find((r) => r.key === estimator.pricingKey);
if (mvpRate?.price.min !== estimator.rate || mvpRate?.price.unit !== estimator.unit || estimator.unit !== 'week') err('estimator rate/unit must equal the App MVP weekly rate');
if (!Array.isArray(mvpRate?.leadDays) || estimator.minWeeks !== mvpRate.leadDays[0] / 7 || estimator.maxWeeks !== mvpRate.leadDays[1] / 7) err('estimator: week span must equal the App MVP timeline');
if (!Number.isSafeInteger(estimator.phasePoints) || estimator.phasePoints <= 0) err('estimator: invalid phase threshold');
if (![estimator.sprintKey, estimator.partnerKey].every((key) => pricing.some((row) => row.key === key && row.service === mvpRate?.service))) err('estimator: recommendation outside the MVP service');
let previousThreshold = -1;
for (const { maxPoints, weeks } of estimator.weeks) {
  if (!(maxPoints > previousThreshold && (Number.isSafeInteger(maxPoints) || maxPoints === Infinity))) err('estimator: week thresholds must increase');
  if (!Number.isSafeInteger(weeks) || weeks < estimator.minWeeks || weeks > estimator.maxWeeks) err('estimator: week count outside the App MVP timeline');
  previousThreshold = maxPoints;
}
if (previousThreshold !== Infinity) err('estimator: missing final week band');
const legacyInputs = {
  goal: ['docs', 'ops', 'bi', 'product', 'unsure'],
  systems: ['one', 'few', 'many', 'unsure'],
  security: ['light', 'standard', 'regulated', 'unsure'],
  users: ['team', 'company', 'customers'],
  after: ['self', 'partner', 'unsure'],
};
if (estimator.inputs.map((input) => input.name).join() !== Object.keys(legacyInputs).join()) err('estimator: legacy scope question order');
for (const { name, label, options } of estimator.inputs) {
  if (!isStr(label) || Object.keys(options).join() !== legacyInputs[name]?.join() || !Object.values(options).every(isStr)) err(`estimator input ${name}: label/options`);
  if (['systems', 'security', 'users'].includes(name)) {
    const choices = Object.keys(options).filter((v) => v !== 'unsure');
    if (Object.keys(estimator[name] ?? {}).some((value) => !choices.includes(value))) err(`estimator input ${name}: unselectable price factor`);
    for (const value of choices) {
      const amount = estimator[name]?.[value];
      if (!Number.isSafeInteger(amount) || amount < 0 || amount > estimator.phasePoints) err(`estimator input ${name}: invalid factor for ${value}`);
    }
  }
}
// A service that only sells shared rows (apps) has no panel of its own.
const PANEL_SLUGS = [...SLUGS.filter((slug) => pricing.some((row) => row.service === slug)), 'partners'];
if (D.pricingPanels.map((p) => p.slug).join() !== PANEL_SLUGS.join()) err('pricing panel order');
for (const { slug, label, rows } of D.pricingPanels) {
  if (!isStr(label) || !rows.length || rows.some((r) => r.service !== slug)) err(`pricing panel ${slug}: label/ownership`);
}
if (D.pricingPanels.flatMap((p) => p.rows).length !== pricing.length) err('pricing panels must cover the full rate card');
const { saasEstimator, saasPlaybooks, keepSaasWhen } = D;
const replacement = pricing.find((p) => p.key === saasEstimator.pricingKey);
if (replacement?.service !== 'saas-replacement' || replacement.price.unit !== 'one-time') err('saasEstimator.pricingKey must reference the one-time replacement build');
for (const [name, min, step] of [['tools', 1, 1], ['monthly', 0, 0.01]]) {
  const input = saasEstimator.inputs[name];
  if (!isStr(input?.label) || input.min !== min || input.step !== step) err(`saasEstimator.inputs.${name}`);
}
if (saasPlaybooks.length !== 6 || new Set(saasPlaybooks.map((p) => p.key)).size !== 6) err('six distinct SaaS playbooks required (COPY-V2 B4)');
for (const p of saasPlaybooks) {
  if (![p.key, p.category, p.signs, p.build].every(isStr)) err(`saasPlaybooks ${p.key}: key/category/signs/build`);
}
if (!arr(keepSaasWhen, 4, 4) || !keepSaasWhen.every(isStr) || new Set(keepSaasWhen).size !== 4) err('four distinct reasons to keep the SaaS required (COPY-V2 C6)');

// ---------- work
const { work, workCategories } = D;
const wslugs = new Set();
for (const w of work) {
  if (wslugs.has(w.slug)) err(`work duplicate ${w.slug}`);
  wslugs.add(w.slug);
  for (const k of ['slug', 'title', 'client', 'context', 'headline', 'summary', 'result', 'href']) if (!isStr(w[k])) err(`work ${w.slug}: ${k}`);
  if (w.date !== null) {
    const day = new Date(`${w.date}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(w.date) || !Number.isFinite(day.getTime()) ||
        day.toISOString().slice(0, 10) !== w.date || day.getUTCFullYear() !== w.year) {
      err(`work ${w.slug}: date must be null or an ISO calendar date in its stated year`);
    }
  }
  if (!isStr(w.figure?.value) || !isStr(w.figure.unit)) err(`work ${w.slug}: figure must include a value and unit`);
  if (!(w.year === null || Number.isInteger(w.year))) err(`work ${w.slug}: year`);
  if (!arr(w.categories, 1, 3) || !w.categories.every((c) => workCategories.includes(c))) err(`work ${w.slug}: categories`);
  if (typeof w.external !== 'boolean' || typeof w.featured !== 'boolean') err(`work ${w.slug}: external/featured`);
  if (w.image !== null) for (const k of ['src', 'srcAvif', 'alt']) if (!isStr(w.image?.[k])) err(`work ${w.slug}: image.${k}`);
}
const featured = work.filter((w) => w.featured).length;
if (featured !== 3) err(`work: ${featured} featured, want 3`);

// ---------- services
const { services } = D;
if (services.map((s) => s.slug).join() !== SLUGS.join()) err('services order/slugs differ from REDESIGN.md section 1');
services.forEach((s, i) => {
  if (s.url !== URLS[i]) err(`service ${s.slug}: url`);
  if ('color' in s) err(`service ${s.slug}: color was removed at the Week 3 gate (no service colours, ART-DIRECTION.md 4)`);
  if (s.no !== String(i + 1).padStart(2, '0')) err(`service ${s.slug}: no "${s.no}" must be "${String(i + 1).padStart(2, '0')}" (numbers follow service order, rule 6)`);
  if (s.figure !== FIGURES[s.slug]) err(`service ${s.slug}: figure "${s.figure}" != "${FIGURES[s.slug]}" (ART-DIRECTION.md 13.4)`);
  for (const k of ['name', 'short', 'label', 'headline', 'subline', 'summary', 'line']) if (!isStr(s[k])) err(`service ${s.slug}: ${k}`);
  if (s.short.split(/\s+/).length > 2) err(`service ${s.slug}: short label > 2 words`);
  if (!arr(s.forWho, 3, 3)) err(`service ${s.slug}: forWho must be 3`);
  // A forWho line is a string, or { text, link } where link.label is a phrase of text.
  else s.forWho.forEach((x, i) => {
    if (typeof x === 'string') { if (!isStr(x)) err(`service ${s.slug}: forWho[${i}] must have text`); }
    else if (!isStr(x?.text) || !x.link) err(`service ${s.slug}: forWho[${i}] must be a line or { text, link }`);
    else serviceLink(x, 'text', `service ${s.slug} forWho[${i}]`);
  });
  if (!arr(s.highlights, 3, 3) || !s.highlights.every(isStr)) err(`service ${s.slug}: highlights must be 3 (COPY-V2 D2)`);
  if (!arr(s.deliverables, 4, 6)) err(`service ${s.slug}: deliverables 4–6`);
  else s.deliverables.forEach((text, index) => {
    if (!isStr(text)) err(`service ${s.slug}: deliverables[${index}] must have text`);
  });
  if (s.figure === 'page-markup') {
    const image = work.find((w) => w.slug === s.fig?.work)?.image;
    if (!isStr(image?.src) || !isStr(image?.alt) || !(image.width > 0 && image.height > 0)) {
      err(`service ${s.slug}: fig.work "${s.fig?.work}" must reference a work item with a sized image with alt text`);
    }
  }
  if (s.figure === 'photo' && !D.photos.some((p) => p.key === s.fig?.photo)) err(`service ${s.slug}: fig.photo "${s.fig?.photo}" must be a proof.mjs photo key`);
  // A page src/pages/services.mjs has no config for carries its own (title, description, related).
  if (s.page !== undefined) {
    if (!isStr(s.page?.title) || !isStr(s.page?.description) || s.page.description.length > 155) err(`service ${s.slug}: page { title, description <= 155 chars }`);
    if (!Array.isArray(s.page?.related) || !s.page.related.every((slug) => SLUGS.includes(slug) && slug !== s.slug)) err(`service ${s.slug}: page.related must list other service slugs`);
  }
  if (!arr(s.steps, 3, 4) || !s.steps.every((x) => isStr(x.title) && isStr(x.body))) err(`service ${s.slug}: steps 3–4`);
  // ART-DIRECTION.md 8.18: max 4 questions per page
  if (!arr(s.faq, 3, 4) || !s.faq.every((x) => isStr(x.q) && isStr(x.a))) err(`service ${s.slug}: faq 3–4`);
  if (!isStr(s.cta?.label) || !/^\//.test(s.cta?.href ?? '')) err(`service ${s.slug}: cta`);
  if (/^Book\b/.test(s.cta?.label ?? '') && D.site.bookingUrl === null) err(`service ${s.slug}: cta says "Book" while site.bookingUrl is null (COPY-V2 B1, use callLabel())`);
  serviceLink(s.cost, 'line', `service ${s.slug} cost`);
  s.faq.forEach((q, i) => serviceLink(q, 'a', `service ${s.slug} faq[${i}]`));
  // page copy blocks (COPY-V2 E)
  for (const k of ['who.title', 'get.title', 'get.intro', 'how.title', 'proofBlock.title', 'proofBlock.caption', 'cost.line', 'closing.salutation', 'closing.title', 'closing.lede']) {
    const v = k.split('.').reduce((o, x) => (o ? o[x] : undefined), s);
    if (!isStr(v)) err(`service ${s.slug}: ${k} missing`);
  }
  // a figure caption is a sentence, or { lead, text } when its first phrase is set in ink (8.17)
  const cap = s.fig?.caption;
  if (!(isStr(cap) || (cap && isStr(cap.lead) && isStr(cap.text)))) err(`service ${s.slug}: fig.caption missing`);
  if (s.how && s.how.lede !== null && s.how.lede !== undefined && !isStr(s.how.lede)) err(`service ${s.slug}: how.lede`);
  if (s.closing?.secondary && !(isStr(s.closing.secondary.label) && /^(\/|mailto:)/.test(s.closing.secondary.href ?? ''))) err(`service ${s.slug}: closing.secondary`);
  if (s.partner && !(isStr(s.partner.title) && arr(s.partner.slugs, 1, 3))) err(`service ${s.slug}: partner { title, slugs }`);
  for (const [k, v] of Object.entries(s.partner?.pitch ?? {})) if (!s.partner.slugs.includes(k) || !isStr(v)) err(`service ${s.slug}: partner pitch ${k} must name a listed partner and be a line`);
  if (s.cost?.guarantees) for (const k of s.cost.guarantees) if (!D.guaranteesFor(s.slug).some((g) => g.key === k)) err(`service ${s.slug}: cost.guarantees names "${k}", which does not hold for this service`);
  if (s.specThen) { const t = pricing.find((p) => p.key === s.specThen); if (!t || !['month', 'year'].includes(t.price.unit) || !s.pricingKeys.includes(t.key)) err(`service ${s.slug}: specThen must be one of its own recurring pricing keys`); }
  if (!Array.isArray(s.proof)) err(`service ${s.slug}: proof`);
  for (const w of s.proof) if (!wslugs.has(w)) err(`service ${s.slug}: proof slug ${w} not in work.mjs`);
  if (!arr(s.pricingKeys, 1, 4)) err(`service ${s.slug}: pricingKeys`);
  // pricingKeys: each of the service's own rates once, plus any rows it shares from another
  // service, each named in sharedKeys (apps sells the App MVP that FDE owns).
  const ownKeys = pricing.filter((row) => row.service === s.slug).map((row) => row.key);
  const shared = s.sharedKeys ?? [];
  if (!Array.isArray(shared) || shared.some((key) => !s.pricingKeys.includes(key) || ownKeys.includes(key) || !pkeys.has(key) ||
      pricing.find((row) => row.key === key).service === 'partners')) {
    err(`service ${s.slug}: sharedKeys must be rows another service owns, listed in pricingKeys`);
  }
  if (new Set(s.pricingKeys).size !== s.pricingKeys.length ||
      ownKeys.length + shared.length !== s.pricingKeys.length || s.pricingKeys.some((key) => !ownKeys.includes(key) && !shared.includes(key))) {
    err(`service ${s.slug}: pricingKeys must contain each of its own rates once`);
  }
  // the hero scope plots the entry row's lead time (12.1), so the entry row must have one
  const entry = pricing.find((p) => p.key === s.pricingKeys[0]);
  if (entry && !Array.isArray(entry.leadDays)) err(`service ${s.slug}: entry row ${entry.key} has no leadDays (the hero scope needs it)`);
});

// ---------- partners
const { partners } = D;
if (D.bookingTopics.map((t) => t.value).join() !== [...SLUGS, ...partners.map((p) => p.slug)].join() ||
    new Set(D.bookingTopics.map((t) => t.value)).size !== D.bookingTopics.length ||
    !D.bookingTopics.every((t) => isStr(t.label))) err('bookingTopics must list each service and partner once');
for (const p of partners) {
  for (const k of ['slug', 'name', 'category', 'headline', 'subline']) if (!isStr(p[k])) err(`partner ${p.slug}: ${k}`);
  if (p.url !== null) err(`partner ${p.slug}: url must be null`);
  if (p.cta?.href !== `/book/?topic=${p.slug}`) err(`partner ${p.slug}: cta must route to /book/?topic=${p.slug}`);
  if (!arr(p.body, 1, 3) || !arr(p.fit, 1, 4)) err(`partner ${p.slug}: body/fit`);
  const rate = pricing.find((row) => row.key === p.pricingKey);
  if (p.pricingKey !== p.slug || rate?.service !== 'partners' || rate.status !== 'referral' ||
      rate.price.unit !== 'quote' || rate.price.min !== null || rate.price.max !== null) {
    err(`partner ${p.slug}: expected its own quote-only referral row`);
  }
}
for (const s of services) for (const slug of s.partner?.slugs ?? []) if (!partners.some((p) => p.slug === slug)) err(`service ${s.slug}: partner slug ${slug} not in partners.mjs`);

// ---------- training
const { tiers, hackathon } = D;
// Tier keys reach SVG ids and data attributes (seats.mjs): canonical lowercase slugs, unique.
const tierKeys = new Set();
if (tiers.map((t) => t.swatch).join(',') !== 'signal,ink,ring') err('tier swatches must follow the three seat bands (12.3)');
for (const t of tiers) {
  if (typeof t.key !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.key)) err(`tier ${JSON.stringify(t.key)}: key must be a lowercase slug (a-z, 0-9, single hyphens)`);
  else if (tierKeys.has(t.key)) err(`tier ${t.key}: duplicate key`);
  tierKeys.add(t.key);
  if (t.pricingKey !== `training-${t.key}` || pricing.find((p) => p.key === t.pricingKey)?.service !== 'ai-training') {
    err(`tier ${t.key}: expected its own training offer training-${t.key}`);
  }
  if (!isStr(t.name) || !isStr(t.size) || !arr(t.formats, 1, 4) || !arr(t.outcomes, 1, 5)) err(`tier ${t.key}: fields`);
}
if (pricing.find((p) => p.key === hackathon.pricingKey)?.service !== 'hackathons') err('hackathon.pricingKey');
if (!arr(hackathon.steps, 3, 5) || !arr(hackathon.youGet, 3, 6)) err('hackathon steps/youGet');

// ---------- proof
const { stats, logos } = D;
for (const field of ['title', 'lead', 'background', 'numeral', 'practice.title', 'practice.body', 'practice.training']) {
  const value = field.split('.').reduce((obj, key) => obj?.[key], record);
  if (!isStr(value)) err(`about record.${field}: missing text`);
}
for (const role of D.career) {
  if (![role.era, role.title, role.body, role.photo?.alt, role.photo?.caption].every(isStr)) err('career: missing role or photograph text');
}
if (D.careerFieldPhoto?.key !== 'logisteed' || D.careerFieldPhoto.caption !== 'Logisteed · Tokyo') err('career field photo: neutral Logisteed caption (F-8)');
if (D.career.some((c) => /present|current/i.test(c.era))) err('career: current employment pending F-7');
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
function publicDestination(href, where) {
  if (!isStr(href) || !/^(?:\/|https?:\/\/)/.test(href) || !URL.canParse(href, site.origin)) {
    return err(`${where}: expected a site path or HTTP(S) URL`);
  }
  const url = new URL(href, site.origin);
  let pathname;
  try {
    pathname = path.posix.normalize(decodeURIComponent(url.pathname));
  } catch {
    return err(`${where}: invalid URL encoding`);
  }
  const siteHost = new URL(site.origin).hostname;
  if ((url.hostname === siteHost || url.hostname === `www.${siteHost}`) &&
      /^\/third-strand\/preview(?:\.html)?\/?$/i.test(pathname)) {
    return err(`${where}: private preview`);
  }
  return { url, pathname, external: url.origin !== site.origin };
}
function serviceLink(block, textKey, where) {
  if (!block || !Object.hasOwn(block, 'link')) return;
  const link = block.link;
  if (!isStr(link?.label) || !block[textKey]?.includes(link.label)) err(`${where}: missing link phrase`);
  const dest = publicDestination(link?.href, where);
  if (!dest) return;
  if (dest.external || !(URLS.includes(dest.url.pathname) || dest.url.pathname === '/replace/')) {
    err(`${where}: expected a public service route`);
  }
}
function workDestination(slug, link, where) {
  const dest = publicDestination(link?.href, where);
  if (!dest) return;
  const { external, pathname } = dest;
  if (external !== link.external) err(`${where}: external flag disagrees with destination`);
  if (slug === 'third-strand-coffee' && (external || pathname !== '/services/websites/')) {
    err(`${where}: the Third Strand story links to /services/websites/`);
  }
  if (external) return;
  // Generated directory routes are verified after the build. File links must exist on disk.
  if (!pathname.endsWith('/')) asset(pathname, 0, 0, where);
}
for (const l of logos) asset(l.src, l.width, l.height, `logo ${l.name}`);
for (const w of work) {
  if (w.image) { asset(w.image.src, w.image.width, w.image.height, `work ${w.slug}`); asset(w.image.srcAvif, w.image.width, w.image.height, `work ${w.slug}`); }
  workDestination(w.slug, w, `work ${w.slug} href`);
  if (w.links !== undefined && !Array.isArray(w.links)) err(`work ${w.slug}: links must be a list`);
  else (w.links ?? []).forEach((link, index) => workDestination(w.slug, link, `work ${w.slug} links[${index}]`));
}
for (const p of [D.portrait, D.headshot, ...D.photos, ...D.career.map((c) => c.photo)]) {
  asset(p.src, p.width, p.height, `photo ${p.key ?? p.src}`);
  asset(p.srcAvif, p.width, p.height, `photo ${p.key ?? p.src}`);
  if (p.srcAvifSmall) {
    if (!(Number.isSafeInteger(p.srcAvifSmallWidth) && p.srcAvifSmallWidth > 0)) err(`photo ${p.src}: invalid small width`);
    asset(p.srcAvifSmall, p.srcAvifSmallWidth, Math.round((p.height * p.srcAvifSmallWidth) / p.width), `photo ${p.src} small`);
  }
}
for (const c of D.career) {
  asset(c.photo.fullSrc, c.photo.fullWidth, c.photo.fullHeight, `career ${c.title} full`);
}

// ---------- copy rules (COPY-V2.md A3)
const words = (s) => s.replace(/[—–]/g, ' ').trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const sentences = (s) => s.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/).filter(Boolean);
const PRICE_RE = /\$\d/;
const headlines = [];
// COPY-V2 C10 is the approved verbatim exception for a closing letter (section 8.14).
const legacyLetterTitle = "If this is the shape of the problem you have, I'd like to hear about it.";
// H1 <= 10 words, H2 and guarantee titles <= 8 (verbatim legacy lines are exempt, COPY-V2 A3).
const head = (where, s, max = 10) => { headlines.push([where, s, words(s), max]); if (words(s) > max) err(`heading > ${max} words: ${where}: "${s}"`); };
// Ledes and bodies: <= 2 sentences; sentences over 20 words and ledes over 32 words warn.
const body = (where, s, { maxSentences = 2, maxWords = null } = {}) => {
  const ss = sentences(s);
  if (ss.length > maxSentences) err(`body > ${maxSentences} sentences: ${where}: "${s}"`);
  if (maxWords && words(s) > maxWords) warn(`over ${maxWords} words (${words(s)}): ${where}`);
  for (const x of ss) if (words(x) > 24) warn(`long sentence (${words(x)} words): ${where}: "${x}"`);
};
const item = (where, s, max = 12) => { if (words(s) > max) warn(`list item over ${max} words (${words(s)}): ${where}: "${s}"`); };
for (const s of services) {
  head(`service ${s.slug}`, s.headline);
  body(`service ${s.slug} subline`, s.subline, { maxWords: 32 });
  body(`service ${s.slug} summary`, s.summary);
  // COPY-V2 A3 caps index lines at 16 words; C3's own websites line has 17, so this warns.
  if (words(s.line) > 16) warn(`index line over 16 words (${words(s.line)}): ${s.slug}: "${s.line}"`);
  for (const k of ['who', 'get', 'how', 'proofBlock']) if (s[k]?.title) head(`service ${s.slug} ${k}.title`, s[k].title, 8);
  if (s.closing?.title) {
    head(`service ${s.slug} closing.title`, s.closing.title, s.closing.title === legacyLetterTitle ? 16 : 8);
  }
  if (s.get?.intro) body(`service ${s.slug} get.intro`, s.get.intro, { maxWords: 32 });
  if (s.how?.lede) body(`service ${s.slug} how.lede`, s.how.lede, { maxWords: 32 });
  if (s.closing?.lede) body(`service ${s.slug} closing.lede`, s.closing.lede, { maxWords: 32 });
  if (s.cost?.line) body(`service ${s.slug} cost.line`, s.cost.line);
  s.forWho.forEach((x, i) => item(`service ${s.slug} forWho ${i + 1}`, typeof x === 'string' ? x : x.text));
  s.highlights.forEach((x, i) => item(`service ${s.slug} highlights ${i + 1}`, x));
  s.steps.forEach((x, i) => { if (words(x.title) > 3) err(`step title > 3 words: ${s.slug}: ${x.title}`); body(`service ${s.slug} step ${i + 1}`, x.body); if (words(x.body) > 28) warn(`step body over 28 words: ${s.slug} step ${i + 1}`); });
  // FAQ answers: 2 sentences, or 3 when one quotes a price (A3). A third sentence without a price warns.
  s.faq.forEach((x, i) => {
    body(`service ${s.slug} faq ${i + 1}`, x.a, { maxSentences: 3 });
    if (sentences(x.a).length === 3 && !PRICE_RE.test(x.a)) warn(`faq answer has 3 sentences and no price: ${s.slug} faq ${i + 1}`);
  });
}
for (const p of partners) { head(`partner ${p.slug}`, p.headline); p.body.forEach((b, i) => body(`partner ${p.slug} body ${i + 1}`, b)); }
head('hackathon', hackathon.headline); head('training intro', D.trainingIntro.headline);
hackathon.steps.forEach((x, i) => body(`hackathon step ${i + 1}`, x.body));
for (const g of guarantees) { head(`guarantee`, g.title, 8); body(`guarantee ${g.title}`, g.body); }
for (const g of D.guaranteesFor('websites')) body(`guarantee ${g.title} (websites)`, g.body);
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
for (const k of ['site', 'services', 'pricing', 'guarantees', 'bundles', 'work', 'partners', 'stats', 'logos', 'tiers', 'hackathon', 'trainingIntro', 'photos', 'career', 'saasPlaybooks', 'keepSaasWhen', 'pointOfView']) walk(D[k], k);
walk(record, 'record');
for (const [where, s] of strings) {
  if (/\p{Extended_Pictographic}/u.test(s)) err(`emoji in ${where}`);
  if (/[<>]/.test(s)) err(`markup in ${where}: "${s}"`);
  if (/lower fees|cheaper than|save \d|saves? \$|\d+% (cheaper|savings?)/i.test(s)) err(`claim in ${where}: "${s}"`);
}
// Every dollar figure in services/training/partners copy must be a price from pricing.mjs.
const allowedPrices = new Set();
for (const { price, priceLabel } of pricing) {
  if (price.unit === 'quote') continue;
  const unit = { 'one-time': '', month: '/mo', year: '/yr', week: '/wk' }[price.unit];
  allowedPrices.add(priceLabel);
  for (const amount of [price.min, price.max]) {
    if (amount == null) continue;
    allowedPrices.add(`$${amount.toLocaleString('en-US')}${unit}`);
  }
}
// Consume the complete numeric token, including decimals or noncanonical grouping, before
// looking it up. A sentence-ending comma or period belongs to the surrounding copy.
const amount = /\$-?\d+(?:[,.]\d+)*[a-z]*/i.source;
const rangeEnd = /\s*(?:[–—-]|to)\s*\$?\d+(?:[,.]\d+)*[a-z]*/i.source;
const billing = /\s*\/[a-z]+|\s+per\s+[a-z]+|\s+a\s+(?:month|year|day|week|seat|hour)\b/i.source;
const currency = new RegExp(`[-−]?${amount}(?:${rangeEnd})?(?:${billing})?`, 'gi');
for (const [where, s] of strings.filter(([w]) => /^(services|partners|tiers|hackathon|saasPlaybooks)/.test(w))) {
  for (const [match] of s.matchAll(currency)) {
    const label = match.replace(/ (?:a|per) month$/, '/mo').replace(/ (?:a|per) year$/, '/yr').replace(/ (?:a|per) week$/, '/wk');
    if (!allowedPrices.has(label)) err(`price not from pricing.mjs in ${where}: ${match}`);
  }
}

// ---------- report
console.log('Headline word counts:');
for (const [where, s, n, max] of headlines) console.log(`  ${n > max ? 'FLAG' : ' ok '} ${String(n).padStart(2)}/${max}  ${where}: ${s}`);
console.log(`\nAssets verified on disk: ${checked.size}`);
console.log(`Work: ${work.length} items, ${featured} featured; categories in use: ${D.activeWorkCategories().join(', ')}`);
console.log(`Pricing rows: ${pricing.length} (${['published', 'proposed', 'referral'].map((s) => `${pricing.filter((p) => p.status === s).length} ${s}`).join(', ')})`);
if (warns.length) console.log(`\nWarnings (${warns.length}):\n  ` + warns.join('\n  '));
if (errors.length) {
  console.log(`\nERRORS (${errors.length}):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log('\nData OK');
