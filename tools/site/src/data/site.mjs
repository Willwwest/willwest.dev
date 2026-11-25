// Site-wide facts. Sources: legacy-source:index.html (email, LinkedIn, GitHub, keynote video,
// podcast episode, Phoenix, "Usually replies same day") and REDESIGN.md (nav, hero, booking rule).

export const site = {
  name: 'Will West',
  role: 'Applied AI and forward deployed engineering',
  origin: 'https://willwest.dev',
  email: 'quotes@willwest.dev',
  // When null, every "Book a call" goes to /book/ (mailto flow). Set a URL to switch on direct booking.
  bookingUrl: null,
  location: 'Phoenix, Arizona',
  social: {
    linkedin: 'https://www.linkedin.com/in/westwill',
    github: 'https://github.com/Willwwest',
    // No channel or show profile exists on the legacy site: these point at the keynote video and
    // the podcast episode Will appears in.
    youtube: 'https://www.youtube.com/watch?v=7HvOlSnfubQ',
    spotify: 'https://open.spotify.com/episode/3UsIQgwNsOesVHUtFTl23L',
  },
  // Header order from REDESIGN.md section 6. "Book a call" is the separate amber button (site.cta).
  nav: [
    { label: 'Services', href: '/services/' },
    { label: 'Work', href: '/work/' },
    { label: 'Replace SaaS', href: '/replace/' },
    { label: 'Partners', href: '/partners/' },
    { label: 'Pricing', href: '/pricing/' },
  ],
  footerTagline: 'Agents, apps and training, built from Phoenix. Remote first, on site when the work earns the trip.',

  // Extras (not in the minimum contract; safe to ignore).
  description: 'Agents, apps and training that cut cost in weeks, not quarters. A written, fixed quote within 24 hours.',
  cta: { label: 'Book a call', href: '/book/' },
  secondaryCta: { label: 'Pricing', href: '/pricing/' },
  replyNote: 'Usually replies same day',
  hero: {
    headline: 'Your business, running itself.',
    subline: 'Agents, apps and training that cut cost in weeks, not quarters.',
    primary: { label: 'Book a 20-min call', href: '/book/' },
    secondary: { label: 'See what it costs', href: '/pricing/' },
  },
  footerNav: [
    {
      heading: 'Services',
      links: [
        { label: 'All services', href: '/services/' },
        { label: 'Replace SaaS', href: '/replace/' },
        { label: 'Training & hackathons', href: '/training/' },
        { label: 'Consulting', href: '/consulting/' },
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'Work', href: '/work/' },
        { label: 'Partners', href: '/partners/' },
        { label: 'About', href: '/about/' },
        { label: 'Pricing', href: '/pricing/' },
      ],
    },
    {
      heading: 'Start',
      links: [
        { label: 'Book a call', href: '/book/' },
        { label: 'quotes@willwest.dev', href: 'mailto:quotes@willwest.dev' },
      ],
    },
  ],
};

// "Book a call" target for a topic (a service or partner slug). Honors bookingUrl when set.
export function bookHref(topic) {
  if (site.bookingUrl) return site.bookingUrl;
  return topic ? `/book/?topic=${encodeURIComponent(topic)}` : '/book/';
}
