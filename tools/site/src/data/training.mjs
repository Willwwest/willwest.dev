// Training tiers and hackathon hosting. Capacity "up to 200 people per session" is Will's stated
// capacity (REDESIGN.md section 1). "Hundreds trained across departments and customer teams" is
// from legacy-source:index.html. Everything else describes what we offer, not past outcomes.
// Prices live in pricing.mjs (pricingKey).

export const tiers = [
  {
    key: 'team',
    name: 'Team',
    size: 'Up to 25 people',
    formats: ['Half day', 'Full day', 'On site or remote'],
    outcomes: [
      'Everyone builds a working AI workflow on your tools',
      'A prompt and workflow playbook to keep',
      'Two or three tasks ready to hand to an agent',
    ],
    pricingKey: 'training-team',
  },
  {
    key: 'department',
    name: 'Department',
    size: 'Up to 75 people',
    formats: ['Full day', 'On site', 'Tracks by role'],
    outcomes: [
      'Hands-on exercises built on your workflows',
      'Separate tracks for builders and everyone else',
      'A ranked shortlist of ideas worth building',
    ],
    pricingKey: 'training-department',
  },
  {
    key: 'all-hands',
    name: 'All-hands',
    size: 'Up to 200 people',
    formats: ['Full day', 'On site', 'Keynote plus labs'],
    outcomes: [
      'One shared playbook across the company',
      'Team leads briefed to keep momentum',
      'A ranked shortlist of ideas worth building',
    ],
    pricingKey: 'training-all-hands',
  },
];

export const hackathon = {
  headline: 'Ideas in. Prototypes out.',
  subline: 'We run the room. You keep the builds.',
  steps: [
    { title: 'Frame', body: 'We pick themes with your leaders and set up safe access to real data.' },
    { title: 'Build', body: 'Mixed teams build for one or two days. We unblock, coach and keep time.' },
    { title: 'Demo', body: 'Every team demos to the room. Judges score impact and feasibility.' },
    { title: 'Ship', body: 'The winning idea can become an MVP build with a fixed quote.' },
  ],
  youGet: [
    'Prep with your leads: themes, data and teams',
    'Facilitators in the room for the whole event',
    'Judging criteria and a demo hour',
    'Working prototypes your teams keep',
    'A ranked shortlist to fund next',
  ],
  pricingKey: 'hackathon',
};

// Extras for the /training/ intro and the home band.
export const trainingIntro = {
  headline: '200 people. One day. Fluent.',
  subline: 'Hands-on training for teams of 10 to 200.',
  proof: 'Hundreds trained across departments and customer teams.',
  capacity: 200,
};
