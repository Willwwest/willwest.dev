// Partner bench. Facts policy: the partner facts here come from the partners' own sites, read on
// 3 Dec 2026 (the lead's partner spec, v2 with the v2.1 referral addendum). Add no other partner
// facts, numbers, savings, ratings, client names or logos. Prices stay "On request" (pricing.mjs).
//
// Referral lens (v2.1): Will is paid a referral fee when a client signs up through him, so every
// CTA routes to his booking flow with the partner slug as the topic, and no page links to a
// partner's site (url: null). The partner's domain may appear as plain text (`domain`) in the
// facts line. CTA labels go through callLabel() unless they never change ("Send me your
// statement"). A nameplate already shows the name, so `line` (the hub card line) never repeats it.
// `place` is the small location note on the cards; `facts` is the page's facts line.
import { bookHref, callLabel } from './site.mjs';

export const partners = [
  {
    slug: 'blue-finch',
    name: 'BlueFinch',
    category: 'Payments',
    headline: 'Find out what your card fees really cost.',
    line: 'A 0% processing rate on eligible card sales under dual pricing, and a free terminal for approved accounts.',
    subline: 'BlueFinch runs a dual pricing program: eligible card sales carry a 0% merchant processing rate.',
    body: ['BlueFinch runs a dual pricing program. You post a cash price and a card price, and eligible card sales carry a 0% merchant processing rate.'],
    fit: ['Shops, restaurants, auto repair, dealerships, clinics, salons, home services and offices', 'Businesses with steady card volume'],
    place: 'Las Vegas',
    facts: ['Based in Las Vegas', 'Serves all 50 states'],
    domain: 'bluefinchadvisors.com',
    cta: { label: 'Send me your statement', href: bookHref('blue-finch') },
    url: null,
    pricingKey: 'blue-finch',
  },
  {
    slug: 'go-ai',
    name: 'Go.AI',
    category: 'Private AI',
    headline: 'Private AI that stays in your building.',
    line: 'On-premises AI servers for banks, credit unions and hospitals. Your data stays in your building.',
    subline: 'Go.AI builds on-premises AI for regulated businesses.',
    body: ['Go.AI builds on-premises AI for regulated businesses. The Go1 is a server you install on site.'],
    fit: ['Banks', 'Credit unions', 'Healthcare', 'Insurance and professional services'],
    place: 'Chicago',
    facts: ['Founded 2018', 'Chicago', 'Formerly Go Abacus', 'States SOC 2 Type II and ISO 27001 certification'],
    domain: 'go.ai',
    cta: { label: callLabel('a Go.AI call'), href: bookHref('go-ai') },
    url: null,
    pricingKey: 'go-ai',
  },
  {
    slug: 'clearsquare',
    name: 'ClearSquare',
    category: 'Data team',
    headline: 'A full data team when you need one, fast.',
    line: 'Domo dashboards, data pipelines and analysts on demand, from a team in Utah.',
    subline: 'ClearSquare is a Domo consulting partner in Orem, Utah.',
    body: ['ClearSquare is a Domo consulting partner in Orem, Utah.'],
    fit: ['Dashboards and reporting', 'Data pipelines', 'Analysts on demand', 'Part-time data leadership'],
    place: 'Orem, Utah',
    facts: ['Orem, Utah', '15+ people', '20+ years of analytics experience'],
    domain: 'clearsquare.co',
    cta: { label: callLabel('a scoping call'), href: bookHref('clearsquare') },
    url: null,
    pricingKey: 'clearsquare',
  },
];

export function partnerBySlug(slug) {
  return partners.find((p) => p.slug === slug);
}
