// Partner bench. Facts policy (REDESIGN.md sections 1–2): every line restates only the sentence
// section 1 allows for that partner. No partner logos, no partner website URLs (url: null), no
// rates, no fit or outcome claims ("lower fees", "faster", "one contact" are all out).
// CTAs route to the mailto booking flow with the partner slug as the topic.
import { bookHref } from './site.mjs';

export const partners = [
  {
    slug: 'blue-finch',
    name: 'Blue Finch',
    category: 'Payments',
    headline: 'Card processing through Blue Finch.',
    subline: 'Credit card transaction processing we offer through Blue Finch.',
    body: ['Credit card transaction processing we offer through Blue Finch.'],
    fit: ['Credit card transaction processing'],
    cta: { label: 'Book a payments call', href: bookHref('blue-finch') },
    url: null,
    pricingKey: 'blue-finch',
  },
  {
    slug: 'go-ai',
    name: 'Go.AI',
    category: 'Private inference',
    headline: 'Private model inference through Go.AI.',
    subline: 'We sell local / private model inference through Go.AI.',
    body: ['We sell local / private model inference through Go.AI.'],
    fit: ['Local model inference', 'Private model inference'],
    cta: { label: 'Book an inference call', href: bookHref('go-ai') },
    url: null,
    pricingKey: 'go-ai',
  },
  {
    slug: 'clearsquare',
    name: 'ClearSquare',
    category: 'BI and delivery',
    headline: 'BI and heavier builds, with ClearSquare.',
    subline: 'Our partner for BI work and heavier builds that need a team on a shorter timeline.',
    body: ['Our partner for BI work and heavier builds that need a team on a shorter timeline.'],
    fit: ['BI work', 'Heavier builds that need a team on a shorter timeline'],
    cta: { label: 'Book a scoping call', href: bookHref('clearsquare') },
    url: null,
    pricingKey: 'clearsquare',
  },
];

export function partnerBySlug(slug) {
  return partners.find((p) => p.slug === slug);
}
