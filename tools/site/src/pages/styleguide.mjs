// /styleguide/: internal QA page (noindex, kept out of the sitemap). Shows every token with its
// measured contrast, the type scale, and every design-system component in every state, so one
// screenshot per viewport covers the system. Colours and ratios are read from 00-tokens.css at
// build time through scripts/contrast.mjs, so this page can never disagree with the CSS.
//
// State classes (.is-hover, .is-focus, .is-checked) exist only for this page.

import { html } from '../lib/html.mjs';
import {
  button,
  linkArrow,
  serviceCard,
  chip,
  stat,
  sectionHeader,
  tabs,
  faq,
  priceTable,
  field,
  selectField,
  textareaField,
  rangeField,
  radioCards,
  logoStrip,
} from '../components/ui.mjs';
import { readTokens, resolveColor, ratio, toHex } from '../../scripts/contrast.mjs';

const SURFACES = ['bg-0', 'bg-1', 'bg-2', 'bg-3'];

// [token, role, checks]. A check is [fg, bg, min]; '$' stands for the swatch's own token.
const COLOR_GROUPS = [
  {
    title: 'Surfaces',
    note: 'Each surface with the three inks on it.',
    tokens: [
      ['bg-0', 'page'],
      ['bg-1', 'base sections, field fill'],
      ['bg-2', 'cards'],
      ['bg-3', 'raised, hover, selected'],
      ['bg-4', 'hover on a raised control'],
    ],
    checks: (t) => ['ink-1', 'ink-2', 'ink-3'].map((ink) => [ink, t, 4.5]),
  },
  {
    title: 'Ink',
    note: 'Text colours on every surface. Body text needs 4.5:1.',
    tokens: [
      ['ink-1', 'headings, strong text'],
      ['ink-2', 'body'],
      ['ink-3', 'meta, notes, placeholders'],
    ],
    checks: (t) => SURFACES.map((s) => [t, s, 4.5]),
  },
  {
    title: 'Signal',
    note: 'Teal is live data, links and focus. Amber is action.',
    tokens: [
      ['teal', 'live, links, focus ring'],
      ['amber', 'primary CTA fill'],
      ['amber-hi', 'primary CTA hover'],
      ['on-amber', 'text on amber'],
    ],
    checks: (t) =>
      t === 'on-amber'
        ? [['$', 'amber', 4.5], ['$', 'amber-hi', 4.5]]
        : t === 'amber-hi'
          ? [['on-amber', '$', 4.5]]
          : SURFACES.map((s) => [t, s, 4.5]),
  },
  {
    title: 'Service colours',
    note: 'Node, chip, card glow and scene colour for each service. Checked as small text.',
    tokens: [
      ['sky', 'Websites'],
      ['teal', 'Forward deployed engineering'],
      ['violet', 'Agentic workflows'],
      ['coral', 'SaaS replacement; also errors'],
      ['lime', 'AI training'],
      ['amber', 'Hackathons'],
      ['orchid', 'Consulting'],
    ],
    checks: (t) => SURFACES.map((s) => [t, s, 4.5]),
  },
  {
    title: 'Lines',
    note: 'Field borders must reach 3:1 (WCAG 1.4.11). The others are decorative.',
    tokens: [
      ['line', 'hairlines, card borders'],
      ['line-2', 'stronger dividers, ghost buttons'],
      ['line-field', 'input, select boundary'],
      ['logo-keyline', 'outline on dark-ink client logos'],
    ],
    checks: (t) => (t === 'line-field' ? SURFACES.map((s) => [t, s, 3]) : []),
  },
];

const TYPE = [
  ['display', '--text-display', '38–80px', 'Your business, running itself.'],
  ['h1', '--text-3xl', '34–56px', 'An engineer inside your walls.'],
  ['h2', '--text-2xl', '28–40px', 'Stop renting your software.'],
  ['h3', '--text-xl', '20–24px', 'Ideas in. Prototypes out.'],
  ['lede', '--text-lg', '18–21px', 'Agents, apps and training that cut cost in weeks, not quarters.'],
  ['', '--text-base', '16–18px', 'Body copy in Inter. Hands-on training for teams of 10 to 200, built on the tools they already use.'],
  ['muted', '--text-base, --ink-3', '16–18px', 'Meta text: a written, fixed quote within 24 hours.'],
  ['eyebrow', '--text-xs', '12–13px', 'Forward deployed engineering'],
  ['eyebrow eyebrow--live', '--text-xs', '12–13px', '7 services online'],
  ['mono', '--font-mono', '0.9em', 'quotes@willwest.dev · $15,000–$30,000'],
];

const SPACE = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32];

function swatch(tokens, [name, role], checks) {
  const value = tokens[name];
  const fill = toHex(resolveColor(name, tokens, resolveColor('bg-0', tokens)));
  const results = checks.map(([fg, bg, min]) => {
    const f = fg === '$' ? name : fg;
    const b = bg === '$' ? name : bg;
    const r = ratio(f, b, tokens);
    const on = f === name ? `on ${b}` : `${f} on it`;
    return { on, r, min, pass: r >= min };
  });
  return html`<div class="swatch">
  <svg class="swatch__chip" viewBox="0 0 160 72" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="160" height="72" fill="${fill}"/></svg>
  <p class="swatch__name">--${name}</p>
  <p class="muted">${role}<br><span class="mono">${value}</span></p>
  ${results.length
    ? html`<ul class="swatch__ratios" role="list">${results.map((x) => html`<li>${x.on} <span class="${x.pass ? 'swatch__pass' : 'swatch__fail'}">${x.r.toFixed(2)}:1 ${x.pass ? (x.min === 3 ? 'UI pass' : 'AA pass') : 'FAIL'}</span></li>`)}</ul>`
    : html`<p class="swatch__ratios">decorative, no minimum</p>`}
</div>`;
}

function block(id, title, lede, body, { band = false } = {}) {
  return html`<section class="${band ? 'section section--tight section--band' : 'section section--tight'}" aria-labelledby="sg-${id}">
  <div class="container">
    ${sectionHeader({ eyebrow: 'Style guide', title, lede, id: `sg-${id}` })}
    <div class="stack stack--xl">${body}</div>
  </div>
</section>`;
}

function sub(title, body, note = null) {
  return html`<div class="stack">
  <h3 class="h3">${title}</h3>
  ${note ? html`<p class="muted">${note}</p>` : null}
  ${body}
</div>`;
}

export default {
  path: '/styleguide/',
  title: 'Style guide',
  description: 'Internal QA page for the Control Room design system: tokens, type and every component state.',
  noindex: true,
  render(ctx) {
    const data = ctx.data || {};
    const services = data.services || [];
    const pricing = data.pricing || [];
    const tokens = readTokens();
    const priceOf = typeof data.fromPrice === 'function' ? data.fromPrice : () => null;
    const rowsFor = (slug) => pricing.filter((p) => p.service === slug);
    const categoryLabels = data.workCategoryLabels || {};
    const categories = (data.workCategories || []).map((key) => ({ key, label: categoryLabels[key] || key }));

    const contents = [
      ['colour', 'Colour'],
      ['type', 'Type'],
      ['space', 'Space, radius, depth'],
      ['actions', 'Actions'],
      ['surfaces', 'Cards, chips, stats'],
      ['logos', 'Logo strip'],
      ['pricing', 'Price table and tabs'],
      ['faq', 'FAQ'],
      ['forms', 'Forms'],
    ];

    const intro = html`<section class="section section--tight" aria-labelledby="sg-title">
  <div class="container stack">
    <p class="eyebrow eyebrow--live">Internal QA · not indexed</p>
    <h1 class="h1" id="sg-title">Style guide</h1>
    <p class="lede">Every token, type size and component state of the Control Room system. Contrast ratios are measured from the shipped tokens at build time.</p>
    <nav aria-label="Style guide sections">
      <ul class="cluster cluster--xs" role="list">
        ${contents.map(([id, label]) => html`<li>${chip({ label }, { as: 'a', href: `#sg-${id}` })}</li>`)}
      </ul>
    </nav>
  </div>
</section>`;

    const colour = block(
      'colour',
      'Colour',
      'Dark only. Deep navy base, electric teal for live data, warm amber for action.',
      COLOR_GROUPS.map((g) =>
        sub(g.title, html`<div class="grid grid--4">${g.tokens.map((t) => swatch(tokens, t, g.checks(t[0])))}</div>`, g.note),
      ),
    );

    const type = block(
      'type',
      'Type',
      'Space Grotesk for display and labels, Inter for body. Fluid from a 360px to a 1280px viewport.',
      [
        html`<div class="stack stack--lg">${TYPE.map(([cls, token, range, sample]) => html`<div class="stack stack--xs">
  <p class="${cls || null}">${sample}</p>
  <p class="muted mono">${cls ? `.${cls.split(' ').join(' .')}` : 'body'} · ${token} · ${range}</p>
</div>`)}</div>`,
        sub(
          'Long words on small screens',
          html`<p class="h2">Supercalifragilisticexpialidocious-operationalization-pipeline</p>`,
          'Headings wrap anywhere rather than push the page sideways at 320px.',
        ),
        sub(
          'Links and prose',
          html`<div class="prose">
  <p>Inline links look like <a href="#sg-type">this teal link</a>, underlined so colour is not the only cue. <strong>Strong text</strong> lifts to ink-1.</p>
  <ul><li>Lists in long-form copy get teal markers.</li><li>Spacing comes from .prose, not element margins.</li></ul>
  <blockquote>We build where your data lives.</blockquote>
</div>`,
        ),
      ],
    );

    const space = block(
      'space',
      'Space, radius, depth',
      'A 4px grid. Radii 12, 18 and 28. Teal glows mean live; amber glows mean act.',
      [
        sub(
          'Spacing scale',
          html`<ul class="stack stack--xs" role="list">${SPACE.map((n) => html`<li class="cluster">
  <svg width="${n * 4}" height="12" viewBox="0 0 ${n * 4} 12" aria-hidden="true" focusable="false"><rect width="${n * 4}" height="12" rx="2" fill="${toHex(resolveColor('teal', tokens))}"/></svg>
  <span class="mono muted">--space-${n} · ${n * 4}px</span>
</li>`)}</ul>`,
        ),
        sub(
          'Radius',
          html`<div class="grid grid--3">${['radius-1', 'radius-2', 'radius-3'].map((r) => html`<div class="sg-demo" data-demo="${r}"><span class="mono">--${r} · ${tokens[r]}</span></div>`)}</div>`,
        ),
        sub(
          'Shadows and glows',
          html`<div class="grid grid--3" data-service="saas-replacement">${['shadow-1', 'shadow-2', 'shadow-3', 'glow-teal', 'glow-amber', 'glow-accent'].map((s) => html`<div class="sg-demo" data-demo="${s}"><span class="mono">--${s}</span></div>`)}</div>`,
          '--glow-accent reads the nearest --accent; shown here in the SaaS replacement coral.',
        ),
      ],
      { band: true },
    );

    const btnRow = (variant, label) => html`<div class="cluster">
  ${button({ label, variant, href: '#sg-actions' })}
  ${button({ label: 'Hover', variant, className: 'is-hover' })}
  ${button({ label: 'Focus', variant, className: 'is-focus' })}
  ${button({ label: 'Disabled', variant, attrs: { disabled: true } })}
</div>`;

    const actions = block('actions', 'Actions', 'Buttons are at least 44px tall at every size. One amber CTA per block.', [
      sub('Primary (amber)', btnRow('primary', 'Book a call')),
      sub('Default', btnRow('default', 'See the work')),
      sub('Ghost', btnRow('ghost', 'See what it costs')),
      sub(
        'Sizes and icons',
        html`<div class="cluster">
  ${button({ label: 'Small', variant: 'primary', size: 'sm' })}
  ${button({ label: 'Medium', variant: 'primary' })}
  ${button({ label: 'Large', variant: 'primary', size: 'lg', icon: 'arrow' })}
  ${button({ label: 'Price my build', variant: 'ghost', icon: 'arrow' })}
  ${button({ label: 'Watch the keynote', size: 'sm', icon: 'external' })}
</div>`,
      ),
      sub('Block (full width)', button({ label: 'Book a 20-min call', variant: 'primary', block: true, href: '#sg-actions' })),
      sub(
        'Arrow links',
        html`<div class="cluster cluster--lg">
  ${linkArrow({ label: 'See all services', href: '#sg-actions' })}
  ${linkArrow({ label: 'Hover', href: '#sg-actions', className: 'is-hover' })}
  ${linkArrow({ label: 'Focus', href: '#sg-actions', className: 'is-focus' })}
</div>`,
      ),
    ]);

    const surfaces = block('surfaces', 'Cards, chips, stats', 'Service colour arrives through data-service on the element.', [
      sub(
        'Service cards',
        html`<div class="grid grid--3">${services.map((s) => serviceCard(s, { level: 4, priceLabel: priceOf(s.slug) }))}</div>`,
        'The whole card is one link. Hover lifts it and widens the accent line; focus rings the card.',
      ),
      services.length
        ? sub(
            'Card states',
            html`<div class="grid grid--3">
  ${serviceCard(services[2] || services[0], { level: 4, className: 'is-hover' })}
  ${serviceCard(services[3] || services[0], { level: 4, className: 'is-focus' })}
  <article class="card"><p class="eyebrow">Plain card</p><h4 class="h3 card__title">No link, no lift.</h4><p class="card__text">A static surface for content that is not a destination.</p><p class="card__meta">Meta line in ink-3.</p></article>
</div>`,
            'Left: hover. Middle: keyboard focus. Right: a plain .card.',
          )
        : null,
      sub('Chips', html`<div class="cluster">${services.map((s) => chip(s))}</div>`),
      categories.length
        ? sub(
            'Filter chips',
            html`<div class="cluster">
  ${categories.map((c, i) => chip({ label: c.label }, { as: 'button', pressed: i === 0 }))}
  ${chip({ label: 'Hover' }, { as: 'button', pressed: false, className: 'is-hover' })}
  ${chip({ label: 'Focus' }, { as: 'button', pressed: false, className: 'is-focus' })}
</div>`,
            'Buttons with aria-pressed. The first is selected.',
          )
        : null,
      sub(
        'Stats',
        html`<div class="grid grid--4">${(data.stats || []).map((s) => stat(s))}</div>`,
      ),
    ]);

    const logos = block(
      'logos',
      'Logo strip',
      'Grayscale at rest, brand colour on hover. Dark-ink marks carry the legacy keyline.',
      [
        sub('Wrapped grid', logoStrip(data.logos || [], { label: 'Built for', note: data.logosNote })),
        sub(
          'Marquee',
          logoStrip(data.logos || [], { marquee: true }),
          'Scrolls only when motion is allowed; pauses on hover, focus or the Pause toggle. Reduced motion gets the grid.',
        ),
      ],
      { band: true },
    );

    const tabItems = [
      ...services.map((s) => ({ id: s.slug, label: s.short || s.name, service: s.slug, panel: priceTable(rowsFor(s.slug), { caption: `${s.name} prices` }) })),
      { id: 'partners', label: 'Partners', panel: priceTable(rowsFor('partners'), { caption: 'Partner offerings' }) },
    ].filter((t) => t.id === 'partners' || rowsFor(t.id).length);

    const pricingBlock = block(
      'pricing',
      'Price table and tabs',
      'The table turns into stacked cards below 640px. Tabs scroll inside their own rail.',
      [
        sub(
          'Price table',
          priceTable(rowsFor('forward-deployed-engineering'), { caption: 'Forward deployed engineering prices' }),
        ),
        tabItems.length ? sub('Tabs', tabs({ id: 'sg-tabs', label: 'Prices by service', items: tabItems, panelLevel: 4 })) : null,
        sub(
          'Tab states',
          tabs({
            id: 'sg-tabstates',
            label: 'Tab states',
            panelLevel: 4,
            items: [
              { id: 'selected', label: 'Selected', panel: html`<p class="muted">Selected tab: raised fill and an accent bar.</p>` },
              { id: 'hover', label: 'Hover', className: 'is-hover', panel: html`<p class="muted">Hover.</p>` },
              { id: 'focus', label: 'Focus', className: 'is-focus', panel: html`<p class="muted">Focus.</p>` },
              { id: 'rest', label: 'Rest', panel: html`<p class="muted">Rest.</p>` },
            ],
          }),
        ),
      ],
    );

    const firstFaq = (services[0] && services[0].faq) || [];
    const faqBlock = block('faq', 'FAQ', 'Native details and summary. The plus turns into a cross as the answer opens.', [
      sub('Questions', faq(firstFaq, { open: [0] })),
      sub(
        'Focus state',
        html`<div class="faq"><details class="faq__item"><summary class="faq__q is-focus"><span>Focused question</span></summary><div class="faq__a"><p>Answer.</p></div></details></div>`,
      ),
    ]);

    const serviceOptions = services.map((s) => ({ value: s.slug, label: s.name }));
    const forms = block(
      'forms',
      'Forms',
      'Visible labels, 16px text so phones never zoom, and field borders at 3:1.',
      [
        html`<div class="grid grid--2">
  ${field({ id: 'sg-name', label: 'Your name', autocomplete: 'name', required: true })}
  ${field({ id: 'sg-email', label: 'Work email', type: 'email', autocomplete: 'email', inputmode: 'email', required: true, note: 'We reply from quotes@willwest.dev within 24 hours.' })}
  ${field({ id: 'sg-company', label: 'Company', optional: true, placeholder: 'Placeholder text in ink-3' })}
  ${field({ id: 'sg-hover', label: 'Hover state', value: 'Hovered field', attrs: { class: 'is-hover' } })}
  ${field({ id: 'sg-focus', label: 'Focus state', value: 'Focused field', attrs: { class: 'is-focus' } })}
  ${field({ id: 'sg-error', label: 'Phone', type: 'tel', value: '555', error: 'Enter a full phone number, or leave it blank.' })}
  ${field({ id: 'sg-disabled', label: 'Disabled', value: 'Not editable', disabled: true })}
  ${selectField({ id: 'sg-select-error', label: 'Team size', options: [{ value: '25', label: 'Up to 25' }, { value: '75', label: 'Up to 75' }, { value: '200', label: 'Up to 200' }], error: 'Pick a team size.' })}
  ${selectField({ id: 'sg-service', label: 'Service', placeholder: 'Choose a service', options: serviceOptions, required: true, className: 'field--wide' })}
  ${rangeField({ id: 'sg-range', label: 'Seats you pay for', min: 0, max: 500, step: 5, value: 120, valueText: '120 seats', scale: ['0', '500'], note: 'Drag, or use the arrow keys.', className: 'field--wide' })}
</div>`,
        textareaField({ id: 'sg-message', label: 'What should we build?', rows: 4, note: 'A line or two is enough.' }),
        radioCards({
          id: 'sg-size',
          legend: 'How many people?',
          columns: 3,
          required: true,
          options: [
            { value: '25', title: 'Up to 25', text: 'One team', meta: 'Half day', checked: true },
            { value: '75', title: 'Up to 75', text: 'A department', meta: 'Full day', className: 'is-hover' },
            { value: '200', title: 'Up to 200', text: 'The whole company', meta: 'Full day', className: 'is-focus' },
          ],
          note: 'Checked, hover and focus states, left to right.',
        }),
        radioCards({
          id: 'sg-addons',
          legend: 'Add-ons',
          type: 'checkbox',
          columns: 2,
          options: [
            { value: 'managed', title: 'Managed site', text: 'Hosting, updates and monitoring', checked: true },
            { value: 'disabled', title: 'Unavailable option', text: 'Disabled state', disabled: true },
          ],
          error: 'Example group error.',
        }),
        html`<div class="stack stack--xs"><p class="form-note">.form-note: helper text under a field.</p><p class="form-error">.form-error: what went wrong and how to fix it.</p></div>`,
      ],
      { band: true },
    );

    return html`${intro}${colour}${type}${space}${actions}${surfaces}${logos}${pricingBlock}${faqBlock}${forms}`;
  },
};
