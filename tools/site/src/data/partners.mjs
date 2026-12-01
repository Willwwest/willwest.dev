// Partner bench. Facts policy (REDESIGN.md sections 1–2): every line restates only the sentence
// section 1 allows for that partner, without its "we"/"our" (COPY-V2 F-16: pronoun-free, or "my
// partner" for ClearSquare). No partner logos, no partner website URLs (url: null), no rates, no
// fit or outcome claims ("lower fees", "faster", "one contact" are all out).
// CTAs route to the mailto booking flow with the partner slug as the topic; their labels go
// through callLabel() (COPY-V2 B1). A nameplate already shows the name and the category, so
// `line` (COPY-V2 C8) never repeats the name; `subline` is the partner page's first sentence (E8).
import { bookHref, callLabel } from './site.mjs';

export const partners = [
  {
    slug: 'blue-finch',
    name: 'Blue Finch',
    category: 'Payments',
    headline: 'Credit card transaction processing.',
    line: 'Card payment processing.',
    subline: 'Credit card transaction processing, offered through Blue Finch.',
    body: ['Credit card transaction processing, offered through Blue Finch. Quoted on request.'],
    fit: ['Credit card transaction processing'],
    cta: { label: callLabel('a payments call'), href: bookHref('blue-finch') },
    url: null,
    pricingKey: 'blue-finch',
  },
  {
    slug: 'go-ai',
    name: 'Go.AI',
    category: 'Private inference',
    headline: 'Local or private model inference.',
    line: 'Run AI models privately, on infrastructure you control.',
    subline: 'Local or private model inference, sold through Go.AI.',
    body: ['Local or private model inference, sold through Go.AI. Quoted on request.'],
    fit: ['Local model inference', 'Private model inference'],
    cta: { label: callLabel('a Go.AI call'), href: bookHref('go-ai') },
    url: null,
    pricingKey: 'go-ai',
  },
  {
    slug: 'clearsquare',
    name: 'ClearSquare',
    category: 'BI and team builds',
    headline: 'BI work and team builds.',
    line: 'Reporting and dashboards, plus bigger builds that need a full team, fast.',
    subline: 'ClearSquare is my partner for BI work and heavier builds that need a team on a shorter timeline.',
    body: ['ClearSquare is my partner for BI work and heavier builds that need a team on a shorter timeline. Quoted on request.'],
    fit: ['BI work', 'Heavier builds that need a team on a shorter timeline'],
    cta: { label: callLabel('a scoping call'), href: bookHref('clearsquare') },
    url: null,
    pricingKey: 'clearsquare',
  },
];

export function partnerBySlug(slug) {
  return partners.find((p) => p.slug === slug);
}
