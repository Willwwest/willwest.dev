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
export const workNote = 'Built at Domo and through independent consulting.';

export const workCategoryLabels = {
  websites: 'Websites',
  agents: 'Agents',
  apps: 'Apps',
  training: 'Training',
  hackathons: 'Hackathons',
  saas: 'SaaS',
};

export const work = [
  {
    slug: 'domopalooza-keynote-build',
    title: 'Five agents, built live on stage',
    client: 'Domo',
    year: 2026,
    categories: ['agents'],
    summary:
      "Domo put a live, unrehearsed build inside its CEO keynote at Domopalooza 2026. Will wired five agents to governed enterprise data with Claude Code, on stage with Josh James.",
    result: '5 agents, built live in the CEO keynote',
    href: 'https://www.youtube.com/watch?v=7HvOlSnfubQ',
    external: true,
    image: {
      src: '/assets/keynote-1000.349839ca.jpg',
      srcAvif: '/assets/keynote-1000.22261efb.avif',
      alt: 'Will West building live at the Domo podium during the Domopalooza 2026 keynote, Josh James seated on stage',
      width: 1000,
      height: 562,
    },
    featured: true,
    // Extras
    context: 'Built at Domo · Domopalooza 2026',
    date: '2026-03-31',
    links: [
      { label: 'Watch on YouTube', href: 'https://www.youtube.com/watch?v=7HvOlSnfubQ', external: true },
      { label: 'Source on GitHub', href: 'https://github.com/Willwwest/domopalooza2026', external: true },
    ],
  },
  {
    slug: 'domo-ai-pipeline-audit',
    title: 'Silent errors, found and fixed live',
    client: 'Domo',
    year: 2026,
    categories: ['agents'],
    summary:
      'Two mortgage dataflows ran clean and still produced wrong numbers. Claude Code and the Domo API found the silent errors on stage.',
    result: '25 fixes, 5 ETLs, zero errors',
    href: '/work/domo-ai-pipeline-audit/',
    external: false,
    image: {
      src: '/assets/evidence-532.225fce4e.jpg',
      srcAvif: '/assets/evidence-532.d9ecc35e.avif',
      alt: 'Live fix log reporting 25 fixes across five ETLs with zero errors',
      width: 532,
      height: 492,
    },
    featured: true,
    context: 'Built at Domo · Domopalooza 2026',
    date: '2026-03-31',
    links: [
      { label: 'Read the audit', href: '/work/domo-ai-pipeline-audit/', external: false },
      { label: 'Source on GitHub', href: 'https://github.com/Willwwest/domopalooza2026', external: true },
    ],
  },
  {
    slug: 'claude-code-enablement',
    title: 'Claude Code, taught live',
    client: 'Domo',
    year: null, // Legacy timeline places it in the 2025–2026 Domo years; no exact date published.
    categories: ['training'],
    summary:
      'Hands-on Claude Code sessions, taught live at Domo. The wider training reached hundreds across departments and customer teams.',
    result: '100s trained across departments and customer teams',
    href: '/services/ai-training/',
    external: false,
    image: {
      src: '/assets/domo-stc-720.a6fc8e7c.jpg',
      srcAvif: '/assets/domo-stc-720.10b36fa5.avif',
      alt: 'Presenting a Claude Code session at Domo, the welcome screen projected behind',
      width: 720,
      height: 480,
    },
    featured: false,
    context: 'Built at Domo',
  },
  {
    slug: 'governed-agents-podcast',
    title: 'From dashboards to digital operators',
    client: 'Domo',
    year: 2026,
    categories: ['agents', 'apps'],
    summary:
      'A human-resources agentic app, built live with Domo CMO Mark Boothe. Human-in-the-loop workflows, role-level security and pro-code App Studio builds.',
    result: '39-minute episode, Governed Data for Agentic AI',
    href: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L',
    external: true,
    image: null,
    featured: false,
    context: 'Domo podcast · Governed Data for Agentic AI',
    date: '2026-07-28',
    fullTitle: 'From Dashboards to Digital Operators: Building Agentic AI Apps on the Domo Platform',
    links: [{ label: 'Listen on Spotify', href: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L', external: true }],
  },
  {
    slug: 'third-strand-coffee',
    title: 'Third Strand Coffee Co. website',
    client: 'Third Strand Coffee Co.',
    year: 2026,
    categories: ['websites'],
    summary:
      'A site for a Glendale, Arizona coffee shop: signature drinks, the full menu board, order-ahead and directions. The holiday theme switches on by date.',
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
      alt: 'Third Strand Coffee Co. home page: the headline “Poured with heart.” beside an iced latte, with Order ahead and See the menu buttons',
      width: 1024,
      height: 640,
    },
    featured: true,
    context: 'Website build · Glendale, Arizona',
    links: [{ label: 'See website builds', href: '/services/websites/', external: false }],
  },
  {
    slug: 'logisteed-tokyo',
    title: 'On site with Logisteed in Tokyo',
    client: 'Logisteed',
    year: null, // Not dated on the legacy site.
    categories: ['training'],
    summary:
      "With the Logisteed team in Tokyo. Sitting with a customer's team in Japan beats shipping them a runbook.",
    result: 'On site in Tokyo, not a runbook',
    href: '/about/',
    external: false,
    image: {
      src: '/assets/field-logisteed-880.41a44c78.jpg',
      srcAvif: '/assets/field-logisteed-880.34a741be.avif',
      alt: 'With the LOGISTEED team, Tokyo',
      width: 880,
      height: 1100,
    },
    featured: false,
    context: 'Customer session · Tokyo',
  },
  {
    slug: 'domo-delivery-practice',
    title: 'A 67-person practice, from zero',
    client: 'Domo',
    year: null, // "Inside a year" during the Domo years; no exact date published.
    categories: ['training'],
    summary:
      'Inside a year: a five-phase delivery model, an engineering team of 20 and a 47-person Center of Excellence. Those 67 people now run the work.',
    result: '67 people now run the work',
    href: '/about/',
    external: false,
    image: null,
    featured: false,
    context: 'Built at Domo',
  },
];

export function workBySlug(slug) {
  return work.find((w) => w.slug === slug);
}
