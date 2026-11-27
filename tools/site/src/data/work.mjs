// Real work only (REDESIGN.md section 2). Every item and number below comes from
// legacy-source:index.html, legacy-source:work/domo-ai-pipeline-audit/index.html or
// legacy-source:third-strand/preview.html (the Third Strand image is a capture of that page).
// Image dimensions are the real pixel sizes of the files.
//
// Filter order for /work/. 'saas' has no real item yet: render an empty-safe filter (hide the chip
// or show "Playbooks on /replace/") rather than inventing one.
export const workCategories = ['websites', 'agents', 'apps', 'training', 'hackathons', 'saas'];

// Show wherever Domo-era work appears: Domo was Will's employer, not a client of this business.
// Each item's `context` says where it was built.
//
// Story fields (Art Direction v2, COPY-V2 C5; rendered by sections.mjs workCard() as a .story):
//   meta       the mono line over the headline ("Domo · Domopalooza 2026 · 31 March 2026")
//   headline   the story headline (no full stop); falls back to `title`, which stays the short
//              label (validate.mjs keeps it to six words)
//   summary    the story paragraph
//   links      the story's text links, in order
//   image      the photo or capture, with its COPY-V2 B3 caption; capture: true for a screen capture
//   date       ISO date when sourced, otherwise null (year may still be known)
//   figure     the primary sourced { value, unit } for the /work/ ledger
//   figures    the optional multi-stat story readout: [{ value, unit }] set large in Newsreader with mono units
//   titleIsWork the headline is the title of a work (the podcast episode): set in italic
export const workNote = 'Built at Domo and through independent consulting.';

export const workCategoryLabels = {
  websites: 'Websites',
  agents: 'Agents',
  apps: 'Apps',
  training: 'Training',
  hackathons: 'Hackathons',
  saas: 'SaaS',
};

const auditFixes = { value: '25', unit: 'fixes' };

export const work = [
  {
    slug: 'domopalooza-keynote-build',
    title: 'Five agents, built live on stage',
    headline: 'Five agents, built live inside a CEO keynote',
    meta: 'Domo · Domopalooza 2026 · 31 March 2026',
    client: 'Domo',
    year: 2026,
    figure: { value: '5', unit: 'agents built live' },
    categories: ['agents'],
    summary:
      "Domo put a live, unrehearsed build inside its CEO keynote. I wired five agents to governed enterprise data with Claude Code, on stage with Josh James, in front of the company's largest audience of the year.",
    result: '5 agents, built live in the CEO keynote',
    href: 'https://www.youtube.com/watch?v=7HvOlSnfubQ',
    external: true,
    // The home lead story and /work/ show the same moment wider: proof.mjs photos 'podium-wide'.
    image: {
      src: '/assets/keynote-1000.349839ca.jpg',
      srcAvif: '/assets/keynote-1000.22261efb.avif',
      alt: 'Will West building live at the Domo podium during the Domopalooza 2026 keynote, Josh James on stage',
      caption: 'Domopalooza 2026 · CEO keynote',
      width: 1000,
      height: 562,
    },
    featured: true,
    // Extras
    context: 'Built at Domo · Domopalooza 2026',
    date: '2026-03-31',
    links: [
      { label: 'Watch the keynote', href: 'https://www.youtube.com/watch?v=7HvOlSnfubQ', external: true },
      { label: 'Source on GitHub', href: 'https://github.com/Willwwest/domopalooza2026', external: true },
    ],
  },
  {
    slug: 'domo-ai-pipeline-audit',
    title: 'Silent errors, found and fixed live',
    headline: 'A misspelled filter, found live on stage',
    meta: 'Domo · Pipeline audit · 31 March 2026',
    figure: auditFixes,
    figures: [
      auditFixes,
      { value: '5', unit: 'ETLs' },
      { value: '0', unit: 'errors applying fixes' },
    ],
    client: 'Domo',
    year: 2026,
    categories: ['agents'],
    // L-audit: "Another rule used Prinicial residence where the data used Principal residence";
    // "eleven branches of a purchaser_type rule checked the same value".
    summary:
      'Two mortgage dataflows ran without an error and still produced wrong numbers. Eleven branches of one rule tested the same value, and a filter written as "Prinicial residence" dropped every matching record.',
    result: '25 fixes across 5 ETLs, zero errors applying the changes',
    href: '/work/domo-ai-pipeline-audit/',
    external: false,
    image: {
      src: '/assets/evidence-532.225fce4e.jpg',
      srcAvif: '/assets/evidence-532.d9ecc35e.avif',
      alt: 'On-screen output: 25 fixes applied across all 5 ETLs, zero errors applying the changes',
      caption: 'The fix log, as it appeared to the room',
      width: 532,
      height: 492,
    },
    featured: true,
    context: 'Built at Domo · Domopalooza 2026',
    date: '2026-03-31',
    links: [
      { label: 'Read the audit', href: '/work/domo-ai-pipeline-audit/', external: false },
    ],
  },
  {
    slug: 'claude-code-enablement',
    title: 'Claude Code, taught live',
    headline: 'Claude Code, taught live',
    client: 'Domo',
    date: null,
    year: null, // Legacy timeline places it in the 2025–2026 Domo years; no exact date published.
    // F-11: the legacy count covers the broader practice, across its sessions.
    figure: { value: '100s', unit: 'people through the wider Domo training' },
    categories: ['training'],
    summary:
      'I taught hands-on sessions at Domo. The wider program included people from across departments and inside customer organizations.',
    result: 'Hundreds came through the wider training across departments and customer teams',
    href: '/services/ai-training/',
    external: false,
    links: [{ label: 'See AI training', href: '/services/ai-training/', external: false }],
    image: {
      src: '/assets/domo-stc-720.a6fc8e7c.jpg',
      srcAvif: '/assets/domo-stc-720.10b36fa5.avif',
      alt: 'Presenting a Claude Code session at Domo, the welcome screen projected behind',
      caption: 'Domo · Claude Code enablement session', // COPY-V2 B3
      width: 720,
      height: 480,
    },
    featured: false,
    context: 'Built at Domo',
  },
  {
    slug: 'governed-agents-podcast',
    title: 'From dashboards to digital operators',
    headline: 'From Dashboards to Digital Operators',
    titleIsWork: true,
    meta: 'Podcast · Governed Data for Agentic AI · 28 July 2026 · 39 min',
    minutes: 39,
    client: 'Domo',
    year: 2026,
    figure: { value: '39', unit: 'minutes' },
    categories: ['agents', 'apps'],
    summary:
      'Building a human-resources agentic app live with Domo CMO Mark Boothe: human-in-the-loop workflows, access rules by role and pro-code App Studio builds.',
    result: '39-minute episode, Governed Data for Agentic AI',
    href: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L',
    external: true,
    image: null,
    featured: false,
    context: 'Domo podcast · Governed Data for Agentic AI',
    date: '2026-07-28',
    fullTitle: 'From Dashboards to Digital Operators: Building Agentic AI Apps on the Domo Platform',
    links: [{ label: 'Listen to the episode', href: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L', external: true }],
  },
  {
    slug: 'third-strand-coffee',
    title: 'Third Strand Coffee Co. website',
    headline: 'Third Strand Coffee Co.',
    meta: 'Website build · Glendale, Arizona',
    client: 'Third Strand Coffee Co.',
    date: null,
    year: null, // F-13: the Glendale work has no sourced year.
    figure: { value: '1', unit: 'page' },
    categories: ['websites'],
    summary:
      'Signature drinks, the full menu board, order-ahead and directions on one page. The holiday theme switches on by date.',
    result: 'Menu, order-ahead and directions on one page',
    // The site itself (/third-strand/preview.html) is a private client preview: its own header
    // says it is not linked from willwest.dev and it is noindex. So the card never links to it.
    // It points at the Websites service instead, and the image is a capture of that page
    // (1280×800 at 2x, ?season=none so it does not date, resized to 1024 wide).
    href: '/services/websites/',
    external: false,
    image: {
      src: '/assets/third-strand-1024.d68c26bb.jpg',
      srcAvif: '/assets/third-strand-1024.56f8fdd6.avif',
      srcAvifSmall: '/assets/third-strand-512.5d99602d.avif',
      srcAvifSmallWidth: 512,
      alt: 'Third Strand Coffee Co. home page: the headline "Poured with heart." beside an iced latte, with Order ahead and See the menu buttons',
      caption: 'Third Strand Coffee Co. · Glendale, Arizona', // never "launched" or "live" (F-13)
      capture: true,
      width: 1024,
      height: 640,
    },
    featured: true,
    context: 'Website build · Glendale, Arizona',
    links: [{ label: 'See website builds', href: '/services/websites/#proof', external: false }],
  },
  // F-8: the Logisteed group photograph lives in proof.mjs. The legacy
  // caption documents a visit, with no verified engagement for this ledger.
  {
    slug: 'domo-delivery-practice',
    title: 'Building the delivery practice',
    headline: 'Building the delivery practice',
    client: 'Domo',
    date: null,
    year: null, // "Inside a year" during the Domo years; no exact date published.
    figure: { value: '67', unit: 'people running the practice' },
    categories: ['training'],
    summary:
      'Inside a year I put a five-phase delivery model in place with an engineering team of twenty and a forty-seven-person Center of Excellence.',
    result: '67 people now run the work',
    href: '/',
    external: false,
    links: [{ label: 'Read the record', href: '/#record', external: false }],
    image: null,
    featured: false,
    context: 'Built at Domo',
  },
];

export function workBySlug(slug) {
  return work.find((w) => w.slug === slug);
}
