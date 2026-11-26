// Training tiers and hackathon hosting. Copy: COPY-V2.md E5 (tiers table), E6 (hackathons) and E8
// (/training/ heading and first line). Capacity "up to 200 people per session" is Will's stated
// capacity (REDESIGN.md section 1). "Several hundred more people have come through the training"
// is legacy-source:index.html (F-11: never "I trained hundreds"). Everything else describes what is
// offered (pricing.mjs includes), not past outcomes. Prices live in pricing.mjs (pricingKey).

export const tiers = [
  {
    key: 'team',
    name: 'Team',
    size: 'Up to 25 people',
    formats: ['Half or full day', 'On site or remote'],
    outcomes: ['Hands-on exercises on your own tools', 'A prompt and workflow playbook to keep'],
    pricingKey: 'training-team',
  },
  {
    key: 'department',
    name: 'Department',
    size: 'Up to 75 people',
    formats: ['Full day', 'On site', 'Tracks by role'],
    outcomes: [
      'Exercises built on your workflows',
      'Separate tracks for builders and everyone else',
      'A shortlist of ideas worth building',
    ],
    pricingKey: 'training-department',
  },
  {
    key: 'all-hands',
    name: 'All-hands',
    size: 'Up to 200 people',
    formats: ['Full day', 'On site', 'Keynote plus labs'],
    outcomes: ['Keynote plus hands-on labs', 'A prompt and workflow playbook to keep', 'A shortlist of ideas worth building'],
    pricingKey: 'training-all-hands',
  },
];

// F-5: who staffs the event is unconfirmed; the voice is "I" and no facilitator count is stated.
export const hackathon = {
  headline: 'Hackathons work better than documentation.',
  subline: 'Your teams spend one or two days building working prototypes on real data. I run the event, and your teams keep what they build.',
  steps: [
    { title: 'Frame', body: 'I pick themes with your leaders and set up safe access to real data.' },
    { title: 'Build', body: 'Mixed teams build for one or two days. I unblock, coach and keep time.' },
    { title: 'Demo', body: 'Every team demos to the room, and judges score impact and feasibility.' },
    { title: 'Fund', body: 'The winning idea can become an MVP build, quoted in writing like any other.' },
  ],
  youGet: [
    'Prep with your leads: themes, data access and team mix',
    'Facilitation for the whole event',
    'Judging criteria and a demo hour',
    'Working prototypes your teams keep',
    'A ranked shortlist of what to fund next',
  ],
  pricingKey: 'hackathon',
};

// /training/ (COPY-V2 E8) and the page stub until Week 4 builds it.
export const trainingIntro = {
  headline: 'Hands-on AI training for up to 200 people.',
  subline:
    'Sessions on the tools your teams already use, half or full day, on site or remote. Hackathons where mixed teams build working prototypes on real data.',
  proof: 'Several hundred people have come through the training behind the Domo practice, across departments and inside customer organizations.',
  capacity: 200,
};
