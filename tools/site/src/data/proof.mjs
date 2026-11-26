// Proof: numbers, logos, photos and background, all from legacy-source:index.html.
// Image widths/heights are the files' real pixel sizes (read from the PNG/JPEG headers).

// The legacy stat bar, exact numbers and wording.
export const stats = [
  { value: '67', label: 'people in a delivery practice built from zero' },
  { value: '100s', label: 'trained, across departments and customer teams' },
  { value: '12', label: 'industries, from banking to higher education' },
  { value: '4 wks', label: 'first conversation to production' },
];

// The legacy hero claim ("200+ AI applications in production, across 100+ enterprises").
export const headlineStats = [
  { value: '200+', label: 'AI applications in production' },
  { value: '100+', label: 'enterprises, from banks and insurers to universities' },
];

// Every legacy client logo, in legacy order. All are 88 px tall.
export const logos = [
  { name: 'Regions Bank', src: '/assets/logoc-regions.51b1004c.png', width: 528, height: 88, key: 'regions', industry: 'financial' },
  { name: 'U.S. Bank', src: '/assets/logoc-usbank.8658b7de.png', width: 316, height: 88, key: 'usbank', industry: 'financial' },
  { name: 'Fidelity', src: '/assets/logoc-fidelity.ca207bc9.png', width: 404, height: 88, key: 'fidelity', industry: 'financial' },
  { name: 'Manulife', src: '/assets/logoc-manulife.d47fb3d9.png', width: 478, height: 88, key: 'manulife', industry: 'financial' },
  { name: 'Cisco', src: '/assets/logoc-cisco.2be52e64.png', width: 167, height: 88, key: 'cisco', industry: 'enterprise' },
  { name: 'UPS', src: '/assets/logoc-ups.fdbeb43e.png', width: 74, height: 88, key: 'ups', industry: 'enterprise' },
  { name: 'Omnicom', src: '/assets/logoc-omnicom.91aba5e6.png', width: 742, height: 88, key: 'omnicom', industry: 'enterprise' },
  { name: 'Concentrix', src: '/assets/logoc-concentrix.91c2a730.png', width: 569, height: 88, key: 'concentrix', industry: 'enterprise' },
  { name: 'Robert Half', src: '/assets/logoc-roberthalf.e3eb251c.png', width: 639, height: 88, key: 'roberthalf', industry: 'enterprise' },
  { name: 'Yum! Brands', src: '/assets/logoc-yum.19d61ec0.png', width: 106, height: 88, key: 'yum', industry: 'consumer' },
  { name: 'Six Flags', src: '/assets/logoc-sixflags.9b398d22.png', width: 409, height: 88, key: 'sixflags', industry: 'consumer' },
  { name: 'Fogo de Chão', src: '/assets/logoc-fogo.2238f260.png', width: 652, height: 88, key: 'fogo', industry: 'consumer' },
  { name: 'Capsa Healthcare', src: '/assets/logoc-capsa.9a4b92aa.png', width: 407, height: 88, key: 'capsa', industry: 'healthcare' },
  { name: 'CTI Foods', src: '/assets/logoc-cti.614f6086.png', width: 343, height: 88, key: 'cti', industry: 'healthcare' },
  { name: 'Fort Wayne Metals', src: '/assets/logoc-fwm.685d3868.png', width: 451, height: 88, key: 'fwm', industry: 'healthcare' },
  { name: 'The Seattle Times', src: '/assets/logoc-seattletimes.4f52fcb6.png', width: 591, height: 88, key: 'seattletimes', industry: 'media' },
  { name: 'Texas A&M AgriLife', src: '/assets/logoc-tamu.03e11cba.png', width: 334, height: 88, key: 'tamu', industry: 'media' },
  { name: 'Alchemer', src: '/assets/logoc-alchemer.932acddc.png', width: 548, height: 88, key: 'alchemer', industry: 'media' },
];

// Must travel with the logos wherever they appear (legacy wording).
export const logosNote = 'Built at Domo and through independent consulting.';

// Legacy "Who I've built for" groups.
export const industries = [
  { key: 'financial', name: 'Financial services', blurb: 'Agent deployments inside environments with role-based access, through security review.' },
  { key: 'enterprise', name: 'Global enterprise', blurb: 'Custom applications and API connectors wiring source systems into analytics.' },
  { key: 'consumer', name: 'Consumer & hospitality', blurb: 'Operational dashboards and agent workflows across distributed sites.' },
  { key: 'healthcare', name: 'Healthcare & industrial', blurb: 'Pipelines and reporting under regulated data handling.' },
  { key: 'media', name: 'Media & education', blurb: 'Data products and enablement for non-technical teams.' },
];

// Keynote and podcast (legacy proof section).
export const media = {
  keynote: {
    title: 'CEO Keynote and AI Demo with William West',
    event: 'Domopalooza 2026',
    host: 'Domo',
    date: '2026-03-31',
    href: 'https://www.youtube.com/watch?v=7HvOlSnfubQ',
    source: 'https://github.com/Willwwest/domopalooza2026',
    blurb: 'Five agents wired to governed enterprise data with Claude Code, live on stage with Josh James.',
  },
  podcast: {
    show: 'Governed Data for Agentic AI',
    title: 'From Dashboards to Digital Operators: Building Agentic AI Apps on the Domo Platform',
    date: '2026-07-28',
    minutes: 39,
    href: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L',
    blurb: 'Building a human-resources agentic app live with Domo CMO Mark Boothe.',
  },
};

// Photos. src = JPEG fallback; srcAvif = AVIF at the same size; srcAvifSmall = smaller AVIF
// (width in srcAvifSmallWidth) for srcset. alt and caption are the legacy text.
export const portrait = {
  src: '/assets/portrait-1137.fd8e7c0e.jpg',
  srcAvif: '/assets/portrait-1137.8e4d8087.avif',
  srcAvifSmall: '/assets/portrait-640.c06d48e2.avif',
  srcAvifSmallWidth: 640,
  alt: 'Will West',
  width: 1137,
  height: 1365,
};

export const headshot = {
  src: '/assets/headshot-384.99da55ca.jpg',
  srcAvif: null,
  alt: 'Will West',
  width: 384,
  height: 384,
};

export const photos = [
  {
    key: 'training',
    src: '/assets/field-training-880.0bf0248f.jpg',
    srcAvif: '/assets/field-training-880.98accaac.avif',
    srcAvifSmall: '/assets/field-training-440.42abbad5.avif',
    srcAvifSmallWidth: 440,
    alt: 'Leading a hands-on Claude Code session, splash screen projected behind',
    caption: 'Claude Code, taught live',
    width: 880,
    height: 1100,
  },
  {
    key: 'workshop',
    src: '/assets/field-workshop-880.e5b4842b.jpg',
    srcAvif: '/assets/field-workshop-880.476b8263.avif',
    srcAvifSmall: '/assets/field-workshop-440.a91d81e2.avif',
    srcAvifSmallWidth: 440,
    alt: 'Working session with a customer team around a conference table in Tokyo',
    caption: 'Customer session · Tokyo',
    width: 880,
    height: 1174,
  },
  {
    key: 'logisteed',
    src: '/assets/field-logisteed-880.41a44c78.jpg',
    srcAvif: '/assets/field-logisteed-880.34a741be.avif',
    srcAvifSmall: '/assets/field-logisteed-440.767e0145.avif',
    srcAvifSmallWidth: 440,
    alt: 'With the LOGISTEED team, Tokyo',
    caption: 'Logisteed · Tokyo',
    width: 880,
    height: 1100,
  },
  {
    key: 'transit',
    src: '/assets/field-transit-880.b7cd0710.jpg',
    srcAvif: '/assets/field-transit-880.6b1cc96d.avif',
    srcAvifSmall: '/assets/field-transit-440.9e496b21.avif',
    srcAvifSmallWidth: 440,
    alt: 'Building from the back seat between customer meetings in Tokyo',
    caption: 'Between meetings · Tokyo',
    width: 880,
    height: 1100,
  },
  {
    key: 'mainstage',
    src: '/assets/field-mainstage-1000.e4fb5184.jpg',
    srcAvif: '/assets/field-mainstage-1000.8009124a.avif',
    srcAvifSmall: '/assets/field-mainstage-440.ace3333a.avif',
    srcAvifSmallWidth: 440,
    alt: 'A Domopalooza mainstage hall filling before a session',
    caption: 'Domopalooza mainstage',
    width: 1000,
    height: 750,
  },
  {
    key: 'keynote',
    src: '/assets/keynote-1000.349839ca.jpg',
    srcAvif: '/assets/keynote-1000.22261efb.avif',
    srcAvifSmall: '/assets/keynote-640.73d6f6ba.avif',
    srcAvifSmallWidth: 640,
    alt: 'Will West building live at the Domo podium during the Domopalooza 2026 keynote, Josh James seated on stage',
    caption: 'Domopalooza 2026 · CEO keynote',
    width: 1000,
    height: 562,
  },
  {
    key: 'podium',
    src: '/assets/podium-720.6d79bd0f.jpg',
    srcAvif: '/assets/podium-720.470be0d4.avif',
    srcAvifSmall: '/assets/podium-360.92b1ccea.avif',
    srcAvifSmallWidth: 360,
    alt: 'Will West presenting at the Domopalooza 2026 keynote, Josh James watching',
    caption: 'Domopalooza 2026 · the keynote',
    width: 720,
    height: 480,
  },
  {
    key: 'evidence',
    src: '/assets/evidence-532.225fce4e.jpg',
    srcAvif: '/assets/evidence-532.d9ecc35e.avif',
    srcAvifSmall: null,
    srcAvifSmallWidth: null,
    alt: 'On-screen output: 25 fixes applied across all 5 ETLs, zero errors',
    caption: 'The fix log, as it appeared to the room',
    width: 532,
    height: 492,
  },
  {
    key: 'domo-enablement',
    src: '/assets/domo-stc-720.a6fc8e7c.jpg',
    srcAvif: '/assets/domo-stc-720.10b36fa5.avif',
    srcAvifSmall: '/assets/domo-stc-360.ccf3fc21.avif',
    srcAvifSmallWidth: 360,
    alt: 'Presenting a Claude Code session at Domo, the welcome screen projected behind',
    caption: 'Domo · Claude Code enablement session',
    width: 720,
    height: 480,
  },
];

// Career timeline for /about/ (legacy "Background"). Larger JPEGs exist for lightbox use (fullSrc).
export const career = [
  {
    era: '2015 – 2017 · Milwaukee Tool',
    title: '#1 U.S. Sales Representative',
    body: 'Grew a 250-account distributor territory 130%, past $1M a year.',
    photo: {
      src: '/assets/milwaukee-720.e54f7be0.jpg', srcAvif: '/assets/milwaukee-720.dae48c8a.avif',
      fullSrc: '/assets/milwaukee-1400.4c98975e.jpg', fullWidth: 1400, fullHeight: 933,
      alt: 'Will West with a customer and a cart stacked with Milwaukee tools at a demo day',
      caption: 'Milwaukee Tool · demo day', width: 720, height: 480,
    },
  },
  {
    era: '2020 – 2022 · Turo',
    title: 'Senior Account Executive',
    body: 'Scaled top accounts past $100K a month; won Account Manager MVP and a SOAR award.',
    photo: {
      src: '/assets/turo-ae-720.1d1339cd.jpg', srcAvif: '/assets/turo-ae-720.d73ff4ed.avif',
      fullSrc: '/assets/turo-ae-1280.029d3837.jpg', fullWidth: 1280, fullHeight: 853,
      alt: 'Turo Top Sales Performer trophy engraved Will West, 2022 H1',
      caption: 'Turo · Top Sales Performer · 2022 H1', width: 720, height: 480,
    },
  },
  {
    era: '2022 – 2024 · Turo',
    title: 'Host Success Team Lead',
    body: 'Led nine to thirteen Host Success Managers on the largest account book in the company.',
    photo: {
      src: '/assets/turo-880.83b915b0.jpg', srcAvif: '/assets/turo-880.80ca4cdd.avif',
      fullSrc: '/assets/turo-880.83b915b0.jpg', fullWidth: 880, fullHeight: 540,
      alt: "A member of Will's Host Success team holding a Turo award",
      caption: 'Turo · an award on my team', width: 880, height: 540,
    },
  },
  {
    era: '2024 – 2025 · Turo',
    title: 'Data Analyst',
    body: 'Led the company-wide migration from Salesforce and Tableau to Domo, and built the Redshift logic underneath.',
    photo: {
      src: '/assets/turo-analyst-720.951ca4a0.jpg', srcAvif: '/assets/turo-analyst-720.824a07d1.avif',
      fullSrc: '/assets/turo-analyst-1200.9a96c472.jpg', fullWidth: 1200, fullHeight: 801,
      alt: "Recognition slide on the Turo CEO's shared screen: Will West, Data Analyst, Phoenix",
      caption: 'Turo · CEO recognition · Dec 2024', width: 720, height: 480,
    },
  },
  {
    era: '2025 – 2026 · Domo',
    title: 'Senior Technical Consultant',
    body: 'Full-stack custom applications and API connectors for enterprise accounts, on fixed-timeline contracts.',
    photo: {
      src: '/assets/domo-stc-720.a6fc8e7c.jpg', srcAvif: '/assets/domo-stc-720.10b36fa5.avif',
      fullSrc: '/assets/domo-stc-1200.7bad58ff.jpg', fullWidth: 1200, fullHeight: 800,
      alt: 'Presenting a Claude Code session at Domo, the welcome screen projected behind',
      caption: 'Domo · Claude Code enablement session', width: 720, height: 480,
    },
  },
  {
    era: '2026 – Present · Domo',
    title: 'Director of AI Ecosystems',
    body: 'Production AI built inside enterprise customer environments, and the forward-deployed practice that delivers it.',
    photo: {
      src: '/assets/podium-720.6d79bd0f.jpg', srcAvif: '/assets/podium-720.470be0d4.avif',
      fullSrc: '/assets/podium-1400.a12b4004.jpg', fullWidth: 1400, fullHeight: 933,
      alt: 'Will West presenting at the Domopalooza 2026 keynote, Josh James watching',
      caption: 'Domopalooza 2026 · the keynote', width: 720, height: 480,
    },
  },
];

// Legacy "Background" kit.
export const skills = [
  { label: 'Languages and data', items: ['JavaScript', 'React', 'SQL', 'REST APIs', 'Amazon Redshift'] },
  { label: 'AI tooling', items: ['MCP', 'Multi-agent orchestration', 'RAG', 'Claude Code'] },
];

// Legacy "How I work" and "Point of view", condensed to the voice rules. Facts unchanged.
export const process = [
  { value: '5–10 min', label: "to connect an agent to a customer's live data" },
  { value: '1 afternoon', label: 'to a usable prototype' },
  { value: '1–4 wks', label: 'to production, for most scopes' },
];

export const pointOfView = [
  {
    title: 'Full SaaS replacement',
    body: 'Most core SaaS functions can now be rebuilt in-house and owned outright. The build-versus-buy line moved, and most companies have not caught up.',
  },
  {
    title: 'Agentic workflow optimization',
    body: 'The wins are in the workflows nobody documented: handoffs, approvals, copy-paste between systems. Agents take the mechanical parts and give people back the judgment calls.',
  },
  {
    title: 'Each build makes the next cheaper',
    body: 'Every engagement leaves pattern libraries, playbooks and readiness checklists. As they tighten, token use falls and the model tier each task needs comes down.',
  },
];
