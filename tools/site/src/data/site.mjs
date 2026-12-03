// Site-wide facts. Sources: legacy-source:index.html (email, LinkedIn, GitHub, keynote video,
// podcast episode, Phoenix, "Usually replies same day", "Remote from Phoenix, on site when the work
// earns the trip"), REDESIGN.md (nav order, booking rule) and COPY-V2.md B1 / C0 (shell copy).

export const site = {
  name: 'Will West',
  role: 'Websites, AI workflows and apps',
  origin: 'https://willwest.dev',
  email: 'quotes@willwest.dev',
  // While null, every call link goes to /book/ (the mailto route) and every label says "Set up …"
  // (callLabel below, COPY-V2 F-15 / F-24). Set a URL to switch on direct booking everywhere.
  bookingUrl: null,
  location: 'Phoenix, Arizona',
  // The folio strip (ART-DIRECTION.md 8.9): client/folio.js formats the visitor's current time in
  // this zone. Arizona keeps MST all year (no daylight saving), so the zone label never changes.
  clock: { timeZone: 'America/Phoenix', zone: 'MST' },
  // The masthead's note beside the wordmark, from 80em (8.10): the three things the home hook sells.
  mastNote: 'Websites, apps & AI',
  social: {
    linkedin: 'https://www.linkedin.com/in/westwill',
    github: 'https://github.com/Willwwest',
    // No channel or show profile exists on the legacy site: these point at the keynote video and
    // the podcast episode Will appears in, and the footer labels them that way.
    youtube: 'https://www.youtube.com/watch?v=7HvOlSnfubQ',
    spotify: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L',
  },
  // Header order (cleanup, Dec 2026). Replace SaaS left the main nav: it stays reachable from the
  // services hub, the home page and the footer. The call button after it is not a nav item: its
  // label comes from callLabel() and its href from bookHref().
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Work', href: '/work/' },
    { label: 'Pricing', href: '/pricing/' },
    { label: 'Partners', href: '/partners/' },
    { label: 'About', href: '/about/' },
  ],
  // The mobile menu lists the nav plus any of these it does not already hold (About is in the
  // nav now, so nothing is added); the footer's Company column is Work, Replace SaaS, Partners,
  // About, Pricing (ART-DIRECTION.md 8.10).
  menuExtra: [{ label: 'About', href: '/about/' }],
  footerTagline: 'Websites, AI workflows and apps. Based in Phoenix, on site when the work needs it.',
  replyNote: 'Usually replies same day',
  // The home hero's copy lives in src/pages/home.mjs (COPY-V2 C1); the Week 2 hero block is gone.
};

// The call link for a topic (a service or partner slug). Honors bookingUrl when set.
export function bookHref(topic) {
  if (site.bookingUrl) return site.bookingUrl;
  return topic ? `/book/?topic=${encodeURIComponent(topic)}` : '/book/';
}

// Every call-to-action label goes through here (ART-DIRECTION.md 16.2 C6, COPY-V2 B1), so the
// switch from "Set up" to "Book" happens in one place: "Book" only once a visitor can pick a time
// (site.bookingUrl set). The noun names the call:
//   callLabel()                     'Set up a call'            header, menu, bottom bar, footer
//   callLabel('a 20-minute call')   'Set up a 20-minute call'  in-page primaries, letters
//   callLabel('a scoping call')     engineering, ClearSquare;  'a workflow call', 'a training call',
//   'a hackathon call', 'a payments call', 'a Go.AI call' on their pages.
// Labels that never change ("Start your site", "Run your numbers", "Start a strategy sprint",
// "Email this to Will") do not use it. A partner's own name may lead ('a Go.AI call').
export function callLabel(noun = 'a call') {
  if (typeof noun !== 'string' || !/^an? (?:[a-zA-Z0-9][a-zA-Z0-9 .-]* )?call$/.test(noun)) {
    throw new Error(`callLabel(): noun must read like 'a call' or 'a 20-minute call', got ${JSON.stringify(noun)}`);
  }
  return `${site.bookingUrl ? 'Book' : 'Set up'} ${noun}`;
}
