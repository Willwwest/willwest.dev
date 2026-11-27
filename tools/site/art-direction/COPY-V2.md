# willwest.dev: Copy Voice v2 and copy deck (final)

Status: **binding** from Week 3. Replaces REDESIGN.md section 3 (including its "Service lines" table
and home hero) and the CTA wording in section 6. It is the word-level companion to
`ART-DIRECTION.md` (Art Direction v2, "Field Notes"): that file says where each block sits and how it
looks, this one says what it says. Prices are copied from `tools/site/src/data/pricing.mjs` as of
25 Nov 2026. At build time, read them from the data, never from this file.

How to read the deck: each block gives the copy, then a **Sources** line. Source keys are listed in
section G. `(offer)` marks a line that describes what a service includes. It comes from
`pricing.mjs`/`services.mjs` and is confirmed when Will confirms that service's proposed price, so it
is an offer, not a claim about past results. Anything that can't be sourced is listed in section F
and does not appear in the copy as fact.

What changed from the draft deck (judges' notes and the Field Notes voice): the home section C is
rewritten for the v2 page order; every in-page and shell CTA says "Set up" until a calendar exists
(F-15, F-24); the agentic and SaaS H1s are first person; captions follow one format with no figure
numbers; editorial props (coordinates, scale bars, colophons, drop caps, pull-quote marks) are banned;
other pages get their headings in E8; flags F-21 to F-24 are new.

---

## A. Voice rules v2

### A1. Who is speaking

- **I.** Will is one person (L-pricing: "I'm one person, based in Phoenix… You talk to the person who
  writes the code"). Use "I" for everything Will does himself: building, writing, teaching, reading
  email and quoting. The facts don't support a team, and a corporate "we" claims an agency Will
  doesn't have, which is also the thing he sells against.
- **You.** The reader, addressed directly.
- **We** only for you and Will working together, as in "During discovery we name who will own the
  workflow" or "How we pick the first workflow". Never use "we" for work Will does alone.
- **Partners by name.** Partner work names the partner and adds nothing to the REDESIGN §1 sentence
  ("…offered through Blue Finch"). Partner lines carry no pronoun at all (see flag F-16).
- **Domo** was Will's employer, not a client. Every Domo-era item says so: "Built at Domo and through
  independent consulting." Never use "client" for Domo.

### A2. The rules

1. **Say the actual thing.** Use concrete nouns (security review, permissions, dataflow, renewal
   date, seat, menu board), real numbers from the data, and named people, places and events where
   the facts allow (Domopalooza 2026, Josh James, Mark Boothe, Tokyo, Glendale, Phoenix). Every block
   should hold at least one thing only Will could write.
2. **Headings are labels or sentences, never slogans.** A heading is either a plain label with no full
   stop that says what the section answers ("What it costs", "Who I've built for", "Where an agent
   helps"), or a complete sentence with a subject and a verb that states a fact, an offer or an
   opinion from Will's record ("The build-versus-buy line moved."). Section headings default to
   labels, and the lede carries the specifics. Don't give a page the same heading as another
   service page unless it's a shared label (What it costs, Questions, Related services).
3. **Card headings are names.** A service card's heading is the service name. The line under it says
   what Will does, in one plain sentence. No card gets its own slogan.
4. **Executive length, human shape.** Keep it scannable, but vary the sentences. One block can pair a
   6-word sentence with a 24-word one. Colons and semicolons are fine (Will uses both). Don't write
   rows of 12-word sentences.
5. **Plain verbs.** Build, write, connect, fix, teach, run, hand over, migrate, quote, refund, cancel.
6. **Opinions come from the record.** Will's site had a point of view ("The job is finished when the
   team doesn't need you." "Hackathons work better than documentation."). Use those lines, word for
   word or close to it. Don't write new aphorisms.
7. **Fun means a specific, odd detail.** For example: the misspelled "Prinicial residence" filter that
   dropped every matching record while "both dataflows still ran", "Building from the back seat
   between customer meetings in Tokyo", or "in front of the company's largest audience of the year".
   Keep it dry. No puns, wordplay or winks.
8. **Honesty is a feature.** Say what isn't there ("No replacement case study is published yet"),
   when to keep the SaaS, and when the answer is "none of these yet".
9. **Promise only the three guarantees,** worded as in B2 and scoped as in `guaranteesFor()`. No
   promises about per-person outcomes ("fluent"), savings, results, revenue, rankings, uptime figures
   or test matrices ("tested at 11 screen sizes"). Don't imply that a call produces a price: the
   24-hour quote follows a written line about the project.
10. **Jargon only when the reader needs it.** "Role-level security" becomes "access rules by role"
    unless the page is aimed at IT. "Governed enterprise data" appears only in Domo captions, where
    it is the legacy wording.
11. **No fake telemetry.** A number that moves or glows must be real data from `src/data`, or plainly
    a reading-progress bar. "Ops health 42%", "7 services online" and live-dot labels on static
    content are out (flag F-18).
12. **Numbers.** Use digits for prices, headcounts and every figure in panels, tables and stats.
    Write ranges with an en dash and no spaces: `$15,000–$30,000`, `2–3 weeks`, `$300–$900/mo`. In
    running sentences, durations are words ("two to four weeks") and prices stay in digits. Write
    "a month" in prose and "/mo" in panels.
13. **Mechanics.** Sentence case, no emoji, no exclamation marks, no em dashes in copy (use a colon,
    comma or full stop). Use straight quotes in data, which the generator escapes. The Oxford comma
    is off, as in the legacy site.
14. **CTAs name what happens.** Write a verb and an object. "Book" appears only where a visitor can
    pick a time (see B1). Each block has one primary action.
15. **Captions have one shape.** First phrase: place and date, ending in a full stop ("Domopalooza
    2026."). Then one plain sentence saying what is in the frame. No "Fig. N" numbering, no
    interpretation ("an energised room"). Captions come from `proof.mjs`/`work.mjs` and B3.
16. **Headline punctuation.** A heading that is a sentence ends with a full stop. A label has none.
    No italic emphasis inside a headline. Italic is only for titles of works (the podcast episode, the
    keynote), the letter's salutation, the signature and the credits label.
17. **Numbers 01 to 07 mean services.** Never number sections, steps or callouts with "01"-style
    labels. Steps use plain numerals in a list; callouts inside a figure use letters A, B, C.
18. **Mono is for meta.** Running-head labels and notes, captions, times, units and lead times. Never
    a sentence over 20 words, a price or a heading.

### A3. Lengths

| Element | Limit |
| --- | --- |
| H1 | ≤ 10 words, aim for 5–8. Fits 3 lines at 360px |
| H2 | ≤ 8 words |
| Subline / lede | ≤ 2 sentences, ≤ 32 words |
| Card line | 1 sentence, ≤ 16 words |
| List item (who it's for, deliverables) | ≤ 12 words, no full stop |
| Step body | ≤ 2 sentences, ≤ 28 words |
| FAQ answer | ≤ 2 sentences (3 if a price is quoted) |
| Button | Verb and object, ≤ 5 words |
| Meta description | 1 sentence, ≤ 155 characters |

### A4. Banned patterns, with the current build's examples

| # | Pattern | From the Week 2 build | Fix |
| --- | --- | --- | --- |
| 1 | Verbless slogan fragments with full stops | "Fire the busywork." "Ideas in. Prototypes out." "200 people. One day. Fluent." "Numbers, not adjectives." "Your business, running itself." "Know your next move." "Prices on the page." "Work you can check." "Same rules, every time." "Questions, answered." "Often paired with." "Work that shipped." "Four steps. No surprises." | Make it a plain label (no full stop) or a full sentence with a verb |
| 2 | "X, not Y" / "X. No Y." contrasts | "cut cost in weeks, not quarters" · "Teams that want leads, not a brochure" · "Execs who want production, not another demo" · "Owners who want hours back, not more headcount" · "Departments that need playbooks, not a pep talk" · "Real work, not mockups." · "One custom app. No per-seat tax." · "No placeholder text." · "On site in Tokyo, not a runbook" · "No hourly meter." | Delete the negative half. If what's left says nothing, the line had nothing to say. Exception in A6 |
| 3 | Rhetorical-question headings | "What do you need?" · "Sound familiar?" · "Not sure where to start?" · "Need inference kept private?" · "Need a bigger team?" | Use a label. Questions belong only in FAQs, written as a buyer would type them |
| 4 | Triplets and mirrored two-beats for rhythm | "Agents take the repeat tasks. Your people take the wins." · "We run the room. You keep the builds." · "Your code / Your data / No per-seat tax" · "Card payments, AI models run privately, and BI work" · "We host it, update it and watch it" | A list is as long as the facts. No mirrored clause pairs |
| 5 | A pun or metaphor on every card | "Your site sells while you sleep." · "An engineer inside your walls." · "Stop renting your software." · "Bring in the bench." · "Take card payments too." | Card heading is the service name. Line says what Will does |
| 6 | Corporate "we" for one person's work | "We build where your data lives." · "We design, write and build…" · "We run the room." | "I" (A1) |
| 7 | Transformation promises without a source | "running itself" · "cut cost in weeks" · "Fluent." · "The second costs less than the first." | State the deliverable and the timeline. Reuse is described as what carries over: patterns, playbooks, checklists |
| 8 | Fake live data | "OPS HEALTH 42%" · "7 SERVICES ONLINE" · "Agents at a glance" with a pulsing dot | Real numbers or nothing |
| 9 | Template section headings reused on every page | "Sound familiar?" · "What you walk away with." · "Four steps. No surprises." · "Priced before we start." | Service-specific labels (section E) |
| 10 | Implied promises in CTAs and ledes | "Book a 20-min call" (the route is email) · "Bring one problem to a 20-minute call. Leave with a clear next step." · "Your fixed quote, in 24 hours." over a call button | B1 CTA rules. The quote follows a written line |
| 11 | "Label: tagline" headings | "Beyond the build: three partners." · "Payments, private AI and BI." | A label or a sentence |
| 12 | Mind-reading the visitor | "Sound familiar?" · "Still unsure?" · "the workflow everyone complains about" | Describe who it's for in the third person |
| 13 | Editorial props that pretend to precision | "Fig. 2", "33.45° N 112.07° W", a "one week" scale bar on a graph with no time axis, "Set in Newsreader, Libre Franklin and IBM Plex Mono.", "The red line is the one running now." | Cut. Captions say what is true about the image or figure |
| 14 | UI explaining itself | "Every label is a link." · "Select a number to open it" | Cut. If the interface needs a caption to work, fix the interface |
| 15 | Slogan remixes of the old hero | "The busywork can run itself now." · "AI that gets past the demo" · "AI that runs inside your company" · "200+ AI apps in production. Yours is next." | A plain first-person sentence with a verb (C1) |

### A5. Banned words and phrases (grep these)

unlock, supercharge, elevate, empower, seamless(ly), leverage (as a verb), streamline, game-changing,
game changer, cutting-edge, bleeding-edge, revolutionize, next-level, take it to the next level,
harness, transform(ative) (as a promise), reimagine, unleash, skyrocket, turbocharge, robust,
best-in-class, world-class, state-of-the-art, innovative, turnkey, end-to-end (unless literal),
synergy, journey, solutions (as a noun for services), actionable insights, drive results, move the
needle, at scale (as filler), in today's fast-paced world, in the age of AI, the future of work,
imagine a world, look no further, we've got you covered, it's not just X, it's Y, delve,
navigate the landscape, fluent (as a training outcome), effortless(ly), simply, truly, incredibly,
magic/magical, busywork, wins (as a noun for outcomes), "running itself", "sells while you sleep",
"per-seat tax", "inside your walls", "no surprises".

### A6. Allowed exceptions (Will's own lines)

These contrasts come from the legacy site, and both sides are concrete. Use at most one per page:

- "Hackathons work better than documentation." (Hackathons H1)
- "Sitting with a customer's team in Japan beats shipping them a runbook." (home training band)
- "I hit the connectors, sign-in, pipelines and access rules early instead of at the end." (FDE FAQ)

### A7. Self-test for any line

1. **Could a competitor paste it on their site unchanged?** If so, add a number, a name, a place or a
   detail from the record, or cut the line.
2. **Does it have a subject and a verb?** If it ends with a full stop and has no verb, rewrite it or
   make it a label with no full stop.
3. **Is a "not", "no" or "instead of" doing the work?** Delete the negative half. Keep the line only
   if A6 allows it.
4. **Count the beats.** If you find three parallel items or two mirrored clauses, check that the
   list is the real list.
5. **Who does the work?** If the line says "we", check that the client or a named partner is in it.
   Otherwise write "I".
6. **Can you name the source?** You should be able to point to a legacy file and phrase or a data
   module. If you can't, it's a fact flag, not copy.
7. **Would Will say it across a table to a CFO?** If it sounds like an ad voice-over, rewrite it.
8. **Is the heading a question the reader didn't ask?** Make it a label.
9. **Does a CTA promise a step that doesn't exist?** Booking needs a calendar. A price needs a
   written scope.
10. **Run the A5 word list.**

### A8. Before and after (the lines a visitor sees first)

| Week 2 | v2 |
| --- | --- |
| Your business, running itself. | I build AI where your data already lives. |
| Agents, apps and training that cut cost in weeks, not quarters. | Agents and custom apps, built inside your systems and through your security review, then handed to the team that will run them. Most scopes reach production in one to four weeks. |
| What do you need? | Services and starting prices |
| Numbers, not adjectives. | Track record |
| Work you can check. | Recent work |
| Stop renting your software. (home teaser) | The build-versus-buy line moved. |
| 200 people. One day. Fluent. | Training and hackathons |
| Beyond the build: three partners. | Offered through partners |
| Prices on the page. | What it costs to start |
| Your fixed quote, in 24 hours. | Tell me what you're trying to build. |
| Fire the busywork. | I put agents on the work nobody documented. |
| An engineer inside your walls. | I build inside your systems, through your security review. |
| Ideas in. Prototypes out. | Hackathons work better than documentation. |
| Know your next move. | You talk to the person who writes the code. |
| Your site sells while you sleep. | I build your website and keep it running. |
| The busywork can run itself *now*. (Field Notes prototype) | I build AI where your data already lives. |
| What I build, and what it costs. (prototype) | Every service starts with a published price. |
| The record so far. (prototype) | I came to engineering through sales. (with a sourced ledger) |
| Published prices. (prototype) | The ranges are public. |
| Fair questions. (prototype) | Questions |
| When a job needs more than me. (prototype) | Offered through partners |
| Stop renting software you could own. (prototype) | I replace rented software with an app you own. |
| Book a 20-minute call (while the route is email) | Set up a 20-minute call |

---

## B. Site-wide copy

### B1. Header, menus, bottom bar, folio, footer, CTA labels

- **Wordmark:** Will West
- **Nav (REDESIGN §6 order):** Services · Work · Replace SaaS · Partners · Pricing · **Set up a call**
- **Mobile menu:** titled "Contents"; the five items, then About; then **Set up a call** and
  `quotes@willwest.dev` with "Usually replies same day". The toggle reads "Menu", and "Close" when open.
- **Phone bottom bar:** **Set up a call** · Pricing. On service pages: **Set up a call** · See prices
  (to `#cost`).
- **Folio strip:** see C0.
- **Skip link:** Skip to content

**CTA label rules.** Every label goes through `callLabel()` in `site.mjs`, so the switch to "Book"
happens in one place when `site.bookingUrl` is set (F-15, F-24).

| Situation | Label while `bookingUrl` is null | Label once a calendar exists |
| --- | --- | --- |
| Header, menu, bottom bar, footer | Set up a call | Book a call |
| In-page primary (home, hub, pricing, letters) | Set up a 20-minute call | Book a 20-minute call |
| Engineering page | Set up a scoping call | Book a scoping call |
| Agentic workflows page | Set up a workflow call | Book a workflow call |
| AI training page | Set up a training call | Book a training call |
| Hackathons page | Set up a hackathon call | Book a hackathon call |
| Websites page | Start your site | Start your site |
| SaaS replacement page | Run your numbers | Run your numbers |
| Consulting page | Start a strategy sprint | Start a strategy sprint |
| Partner pages | Set up a payments call · Set up an inference call · Set up a scoping call | Book a … call |
| `/book/` form | Email this to Will | Pick a time (the form becomes secondary) |
| Price link | See prices (home `#prices` until Week 5, `#all` on the hub, `#cost` on a service page) | same |
| Email | Email quotes@willwest.dev, or "or write to quotes@willwest.dev" beside a letter's button | same |
| Work links | Watch the keynote · Source on GitHub · Read the audit · Listen to the episode · See website builds | same |
| Partner links | About Blue Finch · About Go.AI · About ClearSquare | same |
| Lists | All services · See all work · See all prices · Run your numbers · See training and hackathons · Read my background | same |
| FAQ | Ask on a call | same |

Avoid: Learn more, Get started, Discover, Let's talk, Explore, Find out how.

**Footer**

- **Tagline:** Applied AI and forward deployed engineering. Remote from Phoenix, on site when the work
  earns the trip.
- **Column heads:** Services · Company · Start
- **Services column:** the seven names, each prefixed with its number (01 Website build & management …
  07 Business consulting)
- **Start column:** Set up a call · quotes@willwest.dev · Usually replies same day
- **Legal line:** © 2026 Will West · Phoenix, Arizona
- **Social:** LinkedIn · GitHub · Keynote video · Podcast episode
- No colophon.

**Sources:** R§6 (nav order, bottom bar); site.mjs (`bookingUrl: null`, email, social); L-home ("Remote
from Phoenix, on site when the work earns the trip", "Usually replies same day", "© 2026 Will West",
"Phoenix, Arizona"); the 20-minute length is from R§3; `book/index.html` (email route, which is why it
is "Set up"); codex and buyer judges (honest CTA).

### B2. Guarantees (canonical wording; read through `guaranteesFor(slug)`)

| Key | Title | Body | Scope label |
| --- | --- | --- | --- |
| day-one, shared (site-wide blocks: home rate card, `/services/` hub, `/book/`) | Day-1 refundable checkpoint | If the first day isn't the direction you want, you stop there and the first payment is refunded. | Every build (websites, engineering, agents, SaaS replacement) |
| day-one, engineering, agents, SaaS replacement | Day-1 refundable checkpoint | At the end of the first day you see working software on your own data. If it isn't the direction you want, you stop there and the first payment is refunded. | Engineering, agents, SaaS replacement |
| day-one, websites only (**pending Will**, F-3) | Day-1 refundable checkpoint | After day one you see real pages with your own copy. If it isn't the direction you want, you stop there and the first payment is refunded. | Websites |
| quote-24h | A written, fixed quote within 24 hours | Send a line about the project and you get a written, fixed quote within 24 hours. I read every message myself. | Every service |
| fixed-price | Price fixed before work starts | Scope and price are agreed in writing before either of us commits. | Every service |

Site-wide blocks with no single service say "Day-1 refundable checkpoint on every build" with the
shared body: the refund condition only. What a buyer sees at the end of day one differs by build, so
that deliverable appears only on the service's own page, in the wording `guaranteesFor(slug)` returns
(Week 4 residual fix: the home rate card marks "Launch site" with this note, so a body promising
"working software on your own data" contradicted the websites page, F-3). Training, hackathons and
consulting never show the checkpoint.

**Sources:** L-pricing ("Every build starts with a Day-1 checkpoint. At the end of the first day you
see working software on your own data. If it isn't the direction you want, you stop there and the
first payment is refunded." · "Send a line about the project and you get a written, fixed quote within
24 hours. I read every message myself."); L-home ("If it fits, I scope it in writing before either of
us commits."); L-pricing ("the price is fixed before work starts"); R§6 (scope to builds; websites
wording pending); pricing.mjs `BUILD_SERVICES`.

### B3. Photo captions and alt text (bring Will forward)

Format (A2 rule 15): the first phrase, set in `--ink-1`, is the place and date with a full stop; the
rest is one sentence. Where the table gives a short caption, it is the whole caption.

| File | Caption | Alt | Note |
| --- | --- | --- | --- |
| portrait-1137 / -640 | Domopalooza 2026. Five agents built live and unrehearsed, inside Domo's CEO keynote. | Will West on the Domopalooza 2026 mainstage | Home hero. Setting from the photo brief; legacy alt is only "Will West" (F-6) |
| podium-720/1400 | Domopalooza 2026, the CEO keynote. Josh James watching from the right. | Will West presenting at the Domopalooza 2026 keynote, Josh James watching | Legacy alt, verbatim. "From the right" describes the frame |
| keynote-1000 | Domopalooza 2026 · CEO keynote | Will West building live at the Domo podium during the Domopalooza 2026 keynote, Josh James on stage | Drop "seated" (facts audit) |
| domo-stc-720/1200 | Domo · Claude Code enablement session | Presenting a Claude Code session at Domo, the welcome screen projected behind | Legacy |
| field-training-880 | Claude Code, taught live | Leading a hands-on Claude Code session, splash screen projected behind | Location not stated, so don't caption it Tokyo (F-9) |
| field-workshop-880 | Customer session · Tokyo | Working session with a customer team around a conference table in Tokyo | Legacy |
| field-logisteed-880 | Logisteed · Tokyo | With the Logisteed team, Tokyo | Biographical photo on /about/ (F-8) |
| field-transit-880 | Between meetings · Tokyo. Building from the back seat between customer meetings in Tokyo. | Building from the back seat between customer meetings in Tokyo | Legacy. FDE page |
| field-mainstage-1000 | Domopalooza mainstage. A mainstage hall filling before a session. | A Domopalooza mainstage hall filling before a session | Legacy alt; full caption from ART-DIRECTION 9.3, shared by `/training/` and the hackathon page. Never captioned as a hackathon |
| evidence-532 | The fix log, as it appeared to the room | On-screen output: 25 fixes applied across all 5 ETLs, zero errors applying the changes | Legacy |
| third-strand-1024 | Third Strand Coffee Co. · Glendale, Arizona | Third Strand Coffee Co. home page: the headline "Poured with heart." beside an iced latte, with Order ahead and See the menu buttons | Never "launched" or "live" (R§2) |
| milwaukee-720/1400 | Milwaukee Tool · demo day | Will West with a customer and a cart stacked with Milwaukee tools at a demo day | About page only, with "I came to engineering through sales." |
| headshot-384 | none | "" next to the name (sign-off, signature); "Will West" where it stands alone | |
| scope figure (home hero) | The square is your company. Distance from it is how long each service's first offer takes, from half a day to six weeks. Dashed lines join services sold together. | n/a (the links are the text equivalent) | C1 |
| seat chart | One session seats up to 200. Row one is a team of 25; rows one to three, a department of 75. | n/a (tier rows are the text equivalent) | C7, E5 |
| fix log printout | The fix log shown on stage after the five dataflows were saved. | n/a (it is an HTML table) | L-audit caption |

**Sources:** L-home alt texts and figcaptions (listed above); proof.mjs; work.mjs; codex facts audit
item 2 ("seated" unsupported); R§2 (Third Strand never called shipped).

### B4. Meta descriptions (one sentence each, ≤ 155 characters, checked)

| Path | Description | Chars |
| --- | --- | --- |
| / | Will West builds AI agents and custom apps inside your systems and hands them to your team: 200+ AI applications in production across 100+ enterprises. | 151 |
| /services/ | Websites, forward deployed engineering, AI agents, SaaS replacement, AI training, hackathons and consulting from Will West, each with a published price. | 152 |
| /services/websites/ | A custom website from $4,000, live on your domain in two to three weeks, then hosted, updated and edited on a monthly plan from $300 a month. | 141 |
| /services/forward-deployed-engineering/ | Will West builds AI inside your systems and through your security review: a one-week Idea Sprint from $2,000, production in one to four weeks. | 142 |
| /services/agentic-workflows/ | AI agents for the handoffs, approvals and copy-paste nobody documented: a workflow audit plus one agent in production, from $5,000 in two to three weeks. | 153 |
| /services/saas-replacement/ | Replace a per-seat SaaS tool with a custom app you own, from $10,000 in three to six weeks, or learn from your own numbers that it is worth keeping. | 148 |
| /services/ai-training/ | Hands-on AI training on your own tools for up to 200 people. Team sessions start at $3,500 for a team of up to 25. | 114 |
| /services/hackathons/ | AI hackathons where your teams build working prototypes on real data in one or two days, hosted by Will West, from $15,000 including prep. | 138 |
| /consulting/ | AI consulting from the person who writes the code: a two-week strategy sprint from $5,000, with ranked opportunities, costs and a written 90-day plan. | 150 |
| /work/ | Work by Will West: five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a Glendale coffee shop. | 151 |
| /work/domo-ai-pipeline-audit/ | At Domopalooza 2026, Will West audited mortgage dataflows with Claude Code and the Domo API: 25 fixes across 5 ETLs, zero errors applying the changes. | 150 |
| /replace/ | Which SaaS tools to replace with an app you own and which to keep: six replacement playbooks and a calculator that runs on your own numbers. | 140 |
| /partners/ | Card processing through Blue Finch, local or private model inference through Go.AI, and BI and team builds with ClearSquare, offered by Will West. | 146 |
| /partners/blue-finch/ | Credit card transaction processing, offered by Will West through Blue Finch and quoted on request. | 98 |
| /partners/go-ai/ | Local or private model inference, sold by Will West through Go.AI and quoted on request. | 88 |
| /partners/clearsquare/ | ClearSquare is Will West's partner for BI work and heavier builds that need a team on a shorter timeline. | 105 |
| /pricing/ | Published prices for every Will West service, from a $2,000 Idea Sprint to a $15,000 to $30,000 MVP build, with a written, fixed quote within 24 hours. | 151 |
| /training/ | Hands-on AI training for teams of up to 25, 75 or 200 people, plus hosted hackathons, with published prices and exercises built on your own tools. | 146 |
| /about/ | Will West came to engineering through sales, at Milwaukee Tool and Turo, then built a 67-person AI delivery practice from zero at Domo. | 135 |
| /book/ | Set up a 20-minute call with Will West, or email quotes@willwest.dev for a written, fixed quote within 24 hours. | 114 |

Page titles (the generator appends " — Will West"): keep the Week 2 titles, with separate training titles. The service page uses
"AI training for teams of up to 200" and the `/training/` hub uses "AI training and hackathons".

**Sources:** pricing.mjs (every price and timeline); L-home (200+ / 100+; "first conversation to
production"; career; keynote; audit); L-audit (25 fixes, 5 ETLs, zero errors); L-consult ("AI
consulting"); R§1 (partner sentences, training capacity); pricing.mjs `saasPlaybooks` (six
categories); work.mjs (Third Strand, Glendale).

---

## C. Home

Order and layout per ART-DIRECTION.md section 13.1. Mono labels and notes are part of the opener
(ART-DIRECTION 7.3); they never repeat the heading and are never numbered.

### C0. Folio strip and dateline

- **Folio (from 48em, every page), left:** Phoenix, Arizona · {h:mm am} MST · Usually replies same day.
  Without JavaScript: Phoenix, Arizona · MST · Usually replies same day. **Right:** quotes@willwest.dev
- **Dateline (above the H1):** Will West · Applied AI and forward deployed engineering · Phoenix.
  Below 40em: Will West · Phoenix

**Sources:** L-home ("Usually replies same day", Phoenix, email); site.mjs (role). The time is computed
in the browser for `America/Phoenix` (MST, UTC−7, no daylight saving), never typed.

### C1. Hero

- **H1:** I build AI where your data already lives.
- **Deck:** Agents and custom apps, built inside your systems and through your security review, then
  handed to the team that will run them. Most scopes reach production in one to four weeks.
- **Primary:** Set up a 20-minute call (becomes "Book a 20-minute call" once `site.bookingUrl` is set)
- **Secondary link:** See prices (to `/pricing/` once the generated pricing page is public; until
  then it jumps to the home rate card, `#prices`)
- **Sign-off (beside the headshot):** **You talk to the person who writes the code.** A written, fixed
  quote within 24 hours, and a Day-1 refundable checkpoint on every build.
- **Proof line:** 200+ AI applications in production across 100+ enterprises, from banks and insurers
  to universities. **Note under it (mono):** Built at Domo and through independent consulting.
- **Portrait:** alt "Will West on the Domopalooza 2026 mainstage"; caption "**Domopalooza 2026.** Five
  agents built live and unrehearsed, inside Domo's CEO keynote." (F-6)
- **Scope graph.** Nav label (visually hidden): Services by time to deliver the first offer. Each label
  is generated from the data: number, short name, entry lead time, entry price.

| No. | Label | Lead (entry offer) | Price |
| --- | --- | --- | --- |
| 01 | Websites | 2–3 wk | from $4,000 |
| 02 | Engineering | 1 wk | from $2,000 |
| 03 | Agents | 2–3 wk | from $5,000 |
| 04 | Replace SaaS | 3–6 wk | from $10,000 |
| 05 | Training | ½–1 day | from $3,500 |
| 06 | Hackathons | 1–2 days | from $15,000 |
| 07 | Consulting | 2 wk | from $5,000 |

- **Ring labels:** 1 day · 1 week · 2 weeks · 4 weeks · 6 weeks
- **Caption:** The square is your company. Distance from it is how long each service's first offer
  takes, from half a day to six weeks. Dashed lines join services sold together. (F-22, F-23)

**Sources:** L-home ("200+ AI applications in production, across 100+ enterprises. Inside banks,
insurers and universities…"; "The work is building where the data already lives, getting it through
security review, and handing it to the team that will run it."; "production in one to four weeks for
most scopes"); L-consult ("I build AI agents and custom applications where your data already lives,
then hand the system to the team that will run it"); L-pricing ("You talk to the person who writes the
code"); B2; pricing.mjs (entry offers, `timeline`, `bundles`); L-home keynote card (five agents, live,
unrehearsed, CEO keynote).

### C2. Credits

- **Label (italic serif):** Who I've built for
- **Note:** Built at Domo and through independent consulting.
- **Column heads:** the `proof.mjs` industry names, in data order: Financial services · Global
  enterprise · Consumer & hospitality · Healthcare & industrial · Media & education
- **Logo alt text:** the company name from `proof.mjs`

**Sources:** L-home ("Who I've built for"; "Built at Domo and through independent consulting.");
proof.mjs `logos`, `industries`, `logosNote`.

### C3. Services and prices

- **Label:** Services and prices · **Note:** Published, in US dollars
- **H2:** Every service starts with a published price.
- **Lede:** You talk to the person who writes the code.
- **Margin notes:** Put the three scoped B2 terms once below this introduction. Use the build-only qualifier and B2's shared body (the refund condition only, no deliverable) on the Day-1 checkpoint, because the note covers the websites row too (F-3). For the quote note, use the canonical title and “I read every message myself.”
- **Link:** All services
- **Rate card:** The seven C9 rows, in service order, with service numbers 01–07 and each service’s `data-node` on its link. Use `#services` on the section and `#prices` on the rate card.

**Sources:** B2, pricing.mjs, services.mjs and L-pricing. The one-line service descriptions for the hub and related services are in D2.

### C4. The record (poster numeral, background, ledger, ruler)

- **Poster numeral:** 67
- **Its label:** people in the delivery practice I built from zero at Domo inside a year: an
  engineering team of twenty and a forty-seven-person Center of Excellence.
- **Its source line (mono):** Domo. Those sixty-seven people now run the work.
- **H2:** I came to engineering through sales.
- **Body:** Discovery, executive rooms and carrying a number are where I started, and why I'm useful in
  the room before anyone opens an editor. Teams in regulated industries have been burned by something
  that demoed well and then could not be deployed, so I spend the first sessions with their data and
  security people.
- **Link:** Read my background (to /about/)

**Ledger** (figure · what it counts · source):

| Figure | What it counts | Source |
| --- | --- | --- |
| 200+ | AI applications in production, across 100+ enterprises from banks and insurers to universities | Built at Domo and through independent consulting |
| 12 | industries, from banking to higher education | Built at Domo and through independent consulting |
| 100s | people trained across departments and inside customer organizations, through the training beneath the Domo practice | Domo |
| 5 | agents built live and unrehearsed inside Domo's CEO keynote at Domopalooza 2026 | Watch the keynote (link) |
| 25 | fixes across 5 ETLs in a live mortgage pipeline audit, with zero errors applying the changes | Read the audit (link) |

- **Ruler row, label:** How fast a build moves
- **Marks:** 5–10 min · an agent on your live data / An afternoon · a usable prototype / 1–4 weeks ·
  production, for most scopes
- **Ruler caption:** Drawn to a log scale, minutes to weeks.

**Sources:** L-home ("I came to engineering through sales." · "Discovery, executive rooms and carrying
a number…" · "Teams in regulated industries have been burned by something that demoed well and then
could not be deployed." · "I spend the first sessions on the environment with their data and security
people" · "At Domo that meant building the practice… Inside a year: … an engineering team of twenty, a
forty-seven-person Center of Excellence… Those sixty-seven people now run the work; several hundred
more have come through the training beneath them, across every department and inside customer
organizations." · stat bar · "five minutes, sometimes ten; a usable prototype takes an afternoon, and
production runs one to four weeks"); L-audit (25 fixes, five ETLs, zero errors); proof.mjs `process`.
Never "I built 200+" (F-10), never "I trained hundreds" (F-11).

### C5. Recent work

- **H2 (label on the rule):** Recent work · **Note:** Built at Domo and through independent consulting.

**Lead story**
- **Meta:** Domo · Domopalooza 2026 · 31 March 2026
- **Headline:** Five agents, built live inside a CEO keynote
- **Body:** Domo put a live, unrehearsed build inside its CEO keynote. I wired five agents to governed
  enterprise data with Claude Code, on stage with Josh James, in front of the company's largest audience
  of the year.
- **Links:** Watch the keynote · Source on GitHub
- **Photo caption:** **Domopalooza 2026, the CEO keynote.** Josh James watching from the right.

**Side story**
- **Meta:** Domo · Pipeline audit · 31 March 2026
- **Figures:** 25 fixes · 5 ETLs · 0 errors applying fixes (the zero counts errors applying the fixes,
  as the case study says; the printout head below keeps the stage tally verbatim)
- **Headline:** A misspelled filter, found live on stage
- **Body:** Two mortgage dataflows ran without an error and still produced wrong numbers. Eleven
  branches of one rule tested the same value, and a filter written as "Prinicial residence" dropped
  every matching record.
- **Printout head:** Fix log, as shown on stage · 25 fixes · 5 ETLs · 0 errors
- **Printout prompt line (verbatim, F-21):** how many of these can you fix for me right now my job deends on it
- **Printout rows (verbatim from evidence-532):**

| Dataflow | ID | Fixes applied |
| --- | --- | --- |
| 2018-2020 HMDA LAR - CMS | 3564 | purchaser_type codes corrected (0-9, 71, 72), "Princial" typo fixed, 6 ELSE clauses added |
| 2018-2020 HMDA LAR - CMS | 4029 | Same fixes as 3564 (identical duplicate) |
| A&E Data Flow | 3229 | Join keys fixed: Employee Name->Employee Name, Project->Project |
| Activity Log - Updating & LMS | 4513 | Join key fixed: Module Code -> Module Name |
| Ad Flock Customers & Metrics | 3857 | ROAS parentheses fixed, NULLIF zero-guards on 3 divisions, 3 ELSE clauses added |

- **Printout caption:** The fix log shown on stage after the five dataflows were saved.
- **Link:** Read the audit

**Row 2, Third Strand**
- **Meta:** Website build · Glendale, Arizona
- **Headline:** Third Strand Coffee Co.
- **Body:** Signature drinks, the full menu board, order-ahead and directions on one page. The holiday
  theme switches on by date.
- **Caption:** **Third Strand Coffee Co.** Glendale, Arizona.
- **Link:** See website builds (to /services/websites/; never to the preview)

**Row 2, podcast**
- **Meta:** Podcast · Governed Data for Agentic AI · 28 July 2026 · 39 min
- **Title (italic, a title of a work):** From Dashboards to Digital Operators
- **Body:** Building a human-resources agentic app live with Domo CMO Mark Boothe: human-in-the-loop
  workflows, access rules by role and pro-code App Studio builds.
- **Tape labels:** 00:00 · 39:00
- **Link:** Listen to the episode

**Sources:** L-home (keynote card, podcast card, audit card wording); L-audit ("Another rule used
Prinicial residence where the data used Principal residence"; "eleven branches of a purchaser_type
rule checked the same value"; "The fix log shown on stage after the five dataflows were saved.");
`assets/evidence-532` (printout rows and prompt, transcribed character for character); work.mjs;
proof.mjs `media`; L-ts; R§2.

### C6. Replace SaaS (night band)

- **H2:** The build-versus-buy line moved.
- **Lede:** Most core SaaS functions a company pays for every month can now be rebuilt, fitted to how
  your team works and owned outright. Some tools are still worth keeping.
- **Price line:** Replacing one tool costs $10,000–$40,000 and takes three to six weeks. (The row
  covers one replacement app; the six outlines are examples to assess.)
- **CTA:** Run your numbers → `/replace/`.
- **Note (mono):** No savings figures here. The calculator uses
  your numbers.
- **Figure labels:** CRM · Tasks · Forms · Dashboards · Help desk · Booking → Your app · your data ·
  your workflow · your code. Under the pile: 6 renewals · per seat. Under the block: 1 build · owned.
- **Figure caption:** Six examples of tools to assess. The quote covers one replacement app.
- **List heading:** Keep the SaaS when
- **List:** `keepSaasWhen` as written (four items).

**Sources:** L-home Point of view ("Most core SaaS functions a company pays for every month can now be
rebuilt in-house, fitted to how that team works, and owned outright. The build-versus-buy line moved,
and most companies have not caught up."); R§2 (calculator, no savings figure); pricing.mjs
`saasPlaybooks`, `keepSaasWhen`; pricing.mjs `saas-replacement-app` ("Code and data you own", F-4).

### C7. Training and hackathons

- **Label:** Training and hackathons · **Note:** Up to 200 people a session
- **H2 (legacy, verbatim):** The job is finished when the team doesn't need you.
- **Deck:** Hands-on sessions on your own tools, up to 200 people at a time. Hackathons where mixed
  teams build working prototypes on real data in one or two days.
- **Tier rows (links to /services/ai-training/#cost):** Team · up to 25 · from $3,500 / Department ·
  up to 75 · from $7,500 / All-hands · up to 200 · from $12,000
- **Seat chart caption:** One session seats up to 200. Row one is a team of 25; rows one to three, a
  department of 75.
- **Photo captions:** **Customer session.** Tokyo. / **Claude Code, taught live.** Use the B3 alt text for `field-workshop-880` and `field-training-880`. The second photo has no verified location (F-9).
- **Will's line (once, in the workshop figcaption):** Sitting with a
  customer's team in Japan beats shipping them a runbook.
- **Link:** See training and hackathons

**Sources:** L-home Enablement ("The job is finished when the team doesn't need you." · "Hackathons
work better than documentation. Sitting with a customer's team in Japan beats shipping them a
runbook."; figcaptions); R§1 (up to 200 per session); pricing.mjs training rows and `hackathon`.

### C8. Partners

- **H2 (label on the rule):** Offered through partners · **Note:** Each quoted on request

| Category | Name | Line (never repeats the name) | Link |
| --- | --- | --- | --- |
| Payments | Blue Finch | Credit card transaction processing. | About Blue Finch |
| Private inference | Go.AI | Local or private model inference. | About Go.AI |
| BI and team builds | ClearSquare | BI work, and heavier builds that need a team on a shorter timeline. | About ClearSquare |

No logos, rates, URLs or fit claims. Partner pages use the detail sentences in E8.

**Sources:** R§1 partner table (pronouns removed, F-16); pricing.mjs referral rows; partners.mjs.

### C9. Rate card in the C3 sidebar

Use these rows in the “Services and prices” section. Show the service number and link each service
to its own `#cost`. “See prices” lands on this table. “See all prices” returns when the generated
pricing page is public. The introduction, scoped notes and “All services” link are in C3.

| Service | Starting offer | Time | Price |
| --- | --- | --- | --- |
| Websites | Launch site¹ | 2–3 weeks | $4,000–$8,000 |
| Engineering | Idea Sprint¹ | 1 week | $2,000–$3,000 |
| Agents | Workflow audit + 1 agent¹ | 2–3 weeks | $5,000–$12,000 |
| Replace SaaS | Custom SaaS replacement app¹ | 3–6 weeks | $10,000–$40,000 |
| Training | Team training, up to 25 | Half or full day | $3,500–$6,000 |
| Hackathons | Hosted hackathon | 1–2 days plus prep | $15,000–$40,000 |
| Consulting | AI strategy sprint | 2 weeks | $5,000–$10,000 |

¹ Covered by the Day-1 refundable checkpoint (`guaranteesFor()`).

**Sources:** pricing.mjs (rows, offers, `priceLabel`, `timeline`, `BUILD_SERVICES`); L-pricing ("You talk
to the person who writes the code, and the price is fixed before work starts."); B2.

### C10. Closing letter

- **Salutation (italic):** To whoever owns the problem,
- **H2 (legacy, verbatim; exempt from the 8-word limit):** If this is the shape of the problem you
  have, I'd like to hear about it.
- **Deck:** A short call about what you are trying to build and what has blocked it so far. If it
  fits, I scope it in writing before either of us commits.
- **Primary:** Set up a 20-minute call · **Beside it (mono):** or write to quotes@willwest.dev
- **Signature:** Will West / Phoenix, Arizona · Usually replies same day · It's {h:mm am} here.
- **Home letter:** The C3 notes already state the guarantees. Omit the promise rows here (R2).

**Sources:** L-consult ("If this is the shape of the problem you have, I'd like to hear about it.");
L-home Working together ("A short call about what you are trying to build and what has blocked it so
far. If it fits, I scope it in writing before either of us commits."; "Usually replies same day");
B2.

---

## D. Services hub (/services/)

### D1. Hero

- **Label:** Services
- **H1:** Seven services, each with a published price
- **Lede:** Every service starts with a fixed offer you can read before calling.
- **Primary:** Set up a 20-minute call
- **Secondary:** See prices (jumps to the seven offers, `#all`)
- **Terms (D5):** heading "Service terms" with no lede. Then the two universal B2 guarantees, each
  scoped "Every service", and the Day-1 checkpoint scoped "Every build". The quote row follows its
  canonical title with "Email me a line about the project. I read every message myself." On phones
  the seven service sheets come first and the terms follow them; from the wide grid the terms sit
  beside the title (R2, Week 4 fix).

### D2. Service sheets (number, name, one line, three deliverables, entry offer)

| Heading | Line | Three deliverables | Foot |
| --- | --- | --- | --- |
| Website build and management | A custom site in two to three weeks, then hosted and edited on a monthly plan. | Custom design and copy · Tested on phone, tablet and desktop · Hosting, updates and edits after launch | Launch site $4,000–$8,000 · 2–3 weeks |
| Forward deployed engineering | I build AI inside your systems, through your security review, and hand it to your team. | A working prototype on your real data · Connectors, pipelines and permissions underneath · Handoff to the team that will run it | Idea Sprint $2,000–$3,000 · 1 week |
| Agentic workflow optimization | I map one team's repeat work and put the best target on an agent. | A map of one team's repeat work · Ranked targets, with the hours at stake · One agent in production, with human checkpoints | Workflow audit + 1 agent $5,000–$12,000 · 2–3 weeks |
| SaaS replacement | Rebuild a per-seat tool as an app you own, or find out it's worth keeping. | A keep-or-replace decision on one tool · One custom app on your data · Your data migrated from the old tool | Replacement app $10,000–$40,000 · 3–6 weeks |
| AI training | Hands-on sessions on your own tools, for teams of up to 25, 75 or 200. | Exercises built on your workflows · Tracks by role on the Department day · A prompt and workflow playbook to keep | Team training $3,500–$6,000 · half or full day |
| Hackathon hosting | Mixed teams build working prototypes on real data in one or two days. | Prep with your leads: themes, data, teams · Judging and a demo hour · Prototypes your teams keep | Hosted hackathon $15,000–$40,000 · 1–2 days plus prep |
| Business consulting | Two weeks to find where AI pays back, ending in a written 90-day plan. | Interviews with leaders and the people doing the work · Ranked opportunities, with costs · Fixed quotes for the first builds | AI strategy sprint $5,000–$10,000 · 2 weeks |

### D3. Where to start (replaces "Not sure where to start?")

- **H2:** Where to start if you're not sure
- **Body:** If the question is whether an idea works on your data, start with a one-week Idea Sprint
  ($2,000–$3,000): a working prototype, the risks in writing and a fixed quote for the build. If the
  question is where AI fits at all, start with the two-week strategy sprint ($5,000–$10,000).
- **Steps:**
  1. Tell me the workflow, where its data lives and who will own it.
  2. I'll say which service fits, or that none does yet.
  3. If one fits, I write down what the first piece of work covers.
- **Primary:** Set up a 20-minute call · **Link:** Read about consulting

### D4. Credits

- **Proof line:** 200+ AI applications in production across 100+ enterprises, from banks and insurers
  to universities.
- **Credits label:** Who I've built for · **Note:** Built at Domo and through independent consulting.

### D5. Terms (replaces "Same rules, every time.")

One terms block on the hub (D1): **heading** Service terms (no lede) · **items** the two universal B2
guarantees first, then the build-only checkpoint, with their scope labels. The hub states these terms
nowhere else (R2).

### D6. Partner bench

- **H2:** Offered through partners
- **Lede:** Card processing, private model inference and a team for BI and heavier builds.
- **Nameplates:** as in C8, with "About …" links.

### D7. Closing letter

- **Salutation:** To whoever owns the problem,
- **H2:** Tell me about the workflow.
- **Lede:** Start with the handoff that takes the most time.
- **Primary:** Set up a 20-minute call · **Beside it:** the shared letter's linked
  quotes@willwest.dev line (no second price link, no repeated address)
- **Promises:** none (the terms block above states all three once, R2)

**Sources (D):** pricing.mjs (all prices, offers, timelines, includes); L-pricing ("A week to test
whether the idea holds up on your real data: a working prototype, the risks, and a fixed quote for the
build" · "If the main question is whether the idea works on your data, the one-week Idea Sprint gives
you a prototype before you commit to a build" · "tell me which workflow you want to change, where its
data lives… and who will own the application" · "I read every message myself"); services.mjs
deliverables (offer); training.mjs (tracks, playbook); proof.mjs; R§1, R§6.

---

## E. Service pages

### E0. Shared template labels

| Anchor | Shared label | Notes |
| --- | --- | --- |
| Hero label | the service's full name | Consulting: "AI and business consulting" |
| Hero spec block (before the CTA) | none (three labelled cells) | Start with · Price (full range, not "From") · Timeline. The quote term moved to #cost (R2). Websites adds "Then: $300–$900/mo" in the Timeline cell's second line |
| Breadcrumb | Services / NN | Then the full service name; two lines on phones by design |
| #who | per page (below) | No "Sound familiar?" |
| #get | per page | Lede = the page's "What you get" intro |
| #how | per page | Step titles are single plain verbs, set as run-in titles in a numbered list (no tracker) |
| #proof | per page | Domo items carry "Built at Domo and through independent consulting." |
| #cost | What it costs | The page's service cost *Line* (below) sits under the heading, then the offer columns, then the scoped guarantees from `guaranteesFor(slug)` beside them, each once per page. The quote note keeps its B2 title with the written trigger and the short body "Email me a line about the project. I read every message myself." Only the four build services show the Day-1 checkpoint |
| #faq | Questions | No lede and no contact copy (R2: the direct address appears once, in the signed letter) |
| #related | Related services | Tile line = the service line from D2 |
| #partners | per page | Lines from C8 only |
| Hero figure caption | per page (below) | One sentence; examples are labelled as examples |
| Closing letter | per page (below) | Salutation "To whoever owns the problem," unless the page gives another; no promises (the terms sit beside the prices, R2). The direct address appears once, in the letter |

**Week 4 fix: final service-page strings.** Where an E1–E7 entry below still repeats the quote term in
a step, lede or FAQ, these rendered strings from `src/data/services.mjs` replace it (R2):

| Page | Place | Final string |
| --- | --- | --- |
| Websites | Scope step | Tell me about the business and what the site has to do. |
| Websites | Letter lede | What should a visitor be able to do on your site? |
| FDE | Letter lede | An analyst checking dataflows for errors, for example, or an ops team routing records. |
| FDE | FAQ (replaces the Day-1 question) | Can we test an idea first? Yes. The one-week Idea Sprint gives you a prototype on your data and the risks in writing before you decide whether to build. |
| Agentic workflows | Letter lede | Which part can an agent handle, and where does a person need to decide? |
| SaaS replacement | Subline | I audit the tool you want to replace and check which features your team uses. Sometimes the subscription is worth keeping. |
| SaaS replacement | Audit step | Bring the seat count and renewal date for the tool. I check which features your team uses. |
| SaaS replacement | Decide step, savings FAQ | The word "calculator" (and "calculator on the Replace SaaS page") links to `/replace/#calculator` |
| SaaS replacement | Cost line | The build price covers one replacement app. Product Partner covers ongoing work after launch. |
| SaaS replacement | Letter lede | Which features does your team use often enough to keep paying for? |
| AI training | How lede | Team sessions take a half or full day. Department and All-hands sessions take a full day. |
| AI training | Scope, Teach, Follow through steps | Tell me who will be there and which tools they use. · On the Department day, builders and their colleagues work in separate tracks. On the All-hands day, labs follow the keynote. · Everyone keeps the playbook. Department and All-hands leads also get a shortlist of ideas worth building. |
| AI training | Cost line | The group size determines the tier. |
| AI training | On site or remote? | Team sessions can run on site or remotely. Department and All-hands sessions run on site. (Read from the tier formats.) |
| AI training | Letter lede | Which workflow would you like people to practice? |
| Hackathons | Letter lede | Send the headcount and the themes. |
| Consulting | Letter lede | Bring one workflow and the name of the person who owns it. |

---

### E1. Websites (`websites`)

- **Hero H1:** I build your website and keep it running.
- **Subline:** A custom site, written to turn visitors into booked calls and live on your domain in two
  to three weeks. After launch, hosting, updates and edits are billed monthly.
- **CTAs:** Start your site · See prices
- **Spec block:** Start with: Launch site · Price: $4,000–$8,000 · Timeline: 2–3 weeks, then $300–$900/mo
- **Hero figure (a page, marked up), callouts:** A Menu link · B Order ahead (red) · C Directions · D
  String lights. **Caption:** **Third Strand Coffee Co.** Glendale, Arizona. The order-ahead button
  sits beside the menu link.
- **Closing-letter salutation:** To whoever owns the website,

**#who · Who I build sites for**
- Owners whose site no longer matches the business
- Shops and practices that need booking, quotes or order-ahead
- Anyone who has to chase a developer to change a phone number

**#get · What the launch includes**
- *Intro:* I design it, write it and build it, then keep it current after launch.
- Custom design, and copy written for your customers
- Tested on phone, tablet and desktop
- Search basics: titles, sitemap, speed
- Booking, quote or order-ahead flows
- Launch on your domain
- Monthly plan: hosting, security updates, monitoring and edits on request

**#how · How a site gets built** (*lede:* Two to three weeks from the quote to launch.)
1. **Scope.** Send a line about the business and what the site has to do. A written, fixed quote
   comes back within 24 hours.
2. **Draft.** You review real pages with your own copy on them, early.
3. **Launch.** I build it, test it on phone, tablet and desktop, then launch it on your domain.
4. **Run.** After launch I host it, keep it updated and make your edits, on the monthly plan.

**#proof · A recent build**
- *Caption:* I built the Third Strand Coffee Co. preview for a Glendale coffee shop. From November 20
  through January 6, holiday bulbs replace the warm globe lights. (F-13: a private preview; the
  Arizona-date selection and both light themes are in it.)

**#cost · What it costs**
- *Line:* Your written quote states the launch price and monthly management separately.
- *Guarantees:* Day-1 checkpoint (websites wording, pending, F-3) · Price fixed before work starts

**#faq · Questions**
1. **What does a website cost?** A launch site is $4,000–$8,000, paid once. Hosting, updates and edits
   after launch are $300–$900 a month, and your written quote states both.
2. **Can you rebuild the site I already have?** Yes. I keep what works, move the content over and
   redirect old links so search engines can follow the move.
3. **What does the monthly plan cover?** Hosting, security updates, uptime monitoring and content edits
   when you ask for them. One person handles all of it.

**#partners · Card payments through Blue Finch** (*line:* Credit card transaction processing, offered
through Blue Finch.)

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Describe the business in one line.
- **Lede:** A written, fixed quote comes back within 24 hours.
- **Primary:** Start your site · **Secondary:** Email quotes@willwest.dev

**Sources:** pricing.mjs `launch-site`, `managed-site` (prices, timelines, blurbs "written and built to
turn visitors into booked calls", "We host it, update it and watch it", includes); services.mjs
`websites` (deliverables, steps, FAQ: rebuild and redirect, plan contents) (offer); work.mjs
`third-strand-coffee`; L-ts; R§2, R§6 (one-off launch plus monthly management; checkpoint wording
pending; ownership FAQ removed); B2.

---

### E2. Forward deployed engineering (`forward-deployed-engineering`)

- **Hero H1:** I build inside your systems, through your security review.
- **Subline:** You see something running against your real data in the first week. Most scopes reach
  production in one to four weeks, and your team runs it from there.
- **CTAs:** Set up a scoping call · See prices
- **Spec block:** Start with: Idea Sprint · Price: $2,000–$3,000 · Timeline: 1 week · Quote: Written
  and fixed, within 24 hours
- **Hero figure (where the work sits), bands bottom to top:** Your data: warehouse, CRM, files ·
  Connectors · Sign-in and access rules by role · Pipelines · Model · The app your team uses. **Tag:**
  Built in your systems. **Red bracket:** I hit these early. **Caption:** Most of a deployment is
  everything around the model, inside your environment.

**#who · When to bring me in**
- Your AI pilot demoed well and then couldn't be deployed
- You're in banking, insurance, health or education, with a security review ahead
- Someone on your team owns a workflow that's ready to change

**#get · What the build delivers**
- *Intro:* When a deployment has to clear a bank's security review, the work is everything around the
  model. That's the part I build.
- A working prototype on your real data, with the risks in writing
- Agents wired to your data, custom applications and the pipelines and permissions underneath
- A build that goes through your security review
- Handoff to the team that will run it
- Pattern libraries, playbooks and readiness checklists for the next build

**#how · How a build runs** (*lede:* People get specific about what they want once they can see their
own data moving.)
1. **Discover.** The first sessions are with your data and security people: the permissions model,
   where the data sits and what stalled any earlier attempt.
2. **Prototype.** I can connect an agent to your live data in five to ten minutes. A usable prototype
   takes an afternoon.
3. **Build.** The build happens in your systems. Most scopes reach production in one to four weeks.
4. **Hand over.** Your team runs it and keeps the patterns and checklists, so the next build starts
   from them.

**#proof · Work on governed enterprise data**
- *Caption:* At Domopalooza 2026 I wired five agents to governed enterprise data with Claude Code, live
  and unrehearsed inside Domo's CEO keynote. The same keynote's pipeline audit logged 25 fixes across
  5 ETLs, with zero errors applying the changes. Built at Domo and through independent consulting.
- *Third item:* A 67-person delivery practice, built from zero at Domo inside a year.

**#cost · What it costs**
- *Line:* The Idea Sprint tests the idea on your data before you commit to a build.
- *Guarantees:* all three (B2).

**#faq · Questions**
1. **Do you work inside our environment?** Yes, the build happens in your systems, so your reviewers
   judge working software in your own environment. I hit the connectors, sign-in, pipelines and
   access rules early instead of at the end.
2. **What if the first day isn't the direction we want?** You stop, and the first payment is refunded.
   At the end of day one you see working software on your own data, so you're judging something real.
3. **Who runs it after launch?** Your team. During discovery we name who will own the workflow, and
   the handoff centers on what they need to operate it. For ongoing help, Product Partner is
   $6,000–$10,000 a month.

**#partners · Partners for bigger builds**
- ClearSquare: BI work, and heavier builds that need a team on a shorter timeline.
- Go.AI: Local or private model inference.

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Bring one workflow someone on your team owns.
- **Lede:** An analyst checking dataflows for errors, or an ops team routing records. Send a line about
  it and get a written, fixed quote within 24 hours.
- **Primary:** Set up a scoping call · **Secondary:** Email quotes@willwest.dev

**Sources:** pricing.mjs `idea-sprint`, `mvp-build`, `product-partner` (published); L-pricing (offer
descriptions); L-home How I work ("I spend the first sessions on the environment with their data and
security people: the permissions model, where the data sits, and what stalled any previous attempt."
· "Teams in regulated industries have been burned by something that demoed well and then could not be
deployed." · "When a deployment has to clear a bank's security review, the work is everything around
the model." · "I hit the connectors, authentication, pipelines and RBAC constraints early instead of at
the end." · "five minutes, sometimes ten" · "a usable prototype takes an afternoon" · "They get
specific about what they want once they can see their own data moving" · "pattern libraries,
implementation playbooks and readiness checklists" · Working together: "something running against
real data inside the first week, and production in one to four weeks for most scopes"); L-pricing
estimator ("Regulated. Banking, insurance, health or education"); L-consult ("Start with a workflow
someone on your team owns… an analyst checking dataflows for errors or an operations team classifying
and routing records" · "During discovery we identify who will own the workflow after launch");
L-home keynote card; L-audit; work.mjs; R§1 (ClearSquare, Go.AI).

---

### E3. Agentic workflow optimization (`agentic-workflows`)

- **Hero H1:** I put agents on the work nobody documented.
- **Subline:** I map one team's handoffs, approvals and copy-paste between systems, then put the best
  target on an agent.
- **CTAs:** Set up a workflow call · See prices
- **Spec block:** Start with: Workflow audit + 1 agent · Price: $5,000–$12,000 · Timeline: 2–3 weeks ·
  Quote: Written and fixed, within 24 hours
- **Hero figure (an example workflow, marked up):** 1 Request arrives by email · 2 Retyped into the CRM
  · 3 Checked against the policy sheet · 4 Approve? · 5 Filed, customer notified (on the branch labelled
  "If approved" after the decision). **Red bracket:**
  Agent takes these. **Diamond label:** A person decides. **Caption:** An example, not a client
  workflow. The agent takes the repeat steps; a person keeps the approval.

**#who · Where an agent helps**
- A team retypes records from one system into another
- People classify, route or check the same kind of record every week
- A manager signs off the same request type every day

**#get · What the workflow audit delivers**
- *Intro:* I estimate the hours at stake and the risk for each task. You choose which one I build
  first.
- A map of one team's repeat work
- Ranked automation targets, with the hours at stake
- One agent in production on your systems
- Human checkpoints wherever a person has to decide
- Access rules by role, on your own data

**#how · How we pick the first workflow** (*lede:* Two to three weeks from the first sit-down to one
agent in production.)
1. **Sit in.** I sit with the team and log the repeat work: handoffs, approvals, copy-paste between
   systems.
2. **Rank.** Each task gets an hours-at-stake estimate and a risk call. You pick the first target.
3. **Build.** I build the agent for the workflow you chose and put it into production on your systems.
4. **Reuse.** The patterns and checklists from the first agent carry over to the next one.

**#proof · Agents built in public**
- *Caption:* At Domopalooza 2026 I built five agents live in the CEO keynote. In a 39-minute podcast
  episode with Domo CMO Mark Boothe, I built a human-resources app live. (39 minutes is the episode
  runtime in the legacy source; the March keynote preceded the July episode.) Built at Domo and
  through independent consulting.

**#cost · What it costs**
- *Line:* Larger workflows are scoped as an MVP build.
- *Guarantees:* all three (B2).

**#faq · Questions**
1. **Which work suits an agent?** Classification, extraction, routing and retrieval make up most of
   the volume. They run below frontier capability, which is why local models keep taking more of
   them.
2. **Does the agent make the judgment calls?** No. Agents take the mechanical parts, and human
   checkpoints sit wherever a person has to decide.
3. **Do running costs keep growing?** As the reusable parts improve, a task can use fewer tokens or
   run on a smaller model.

**#partners · Private inference through Go.AI** (*line:* Local or private model inference, sold through
Go.AI.)

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Name the task your team repeats every week.
- **Lede:** Send a line about it. A written, fixed quote comes back within 24 hours.
- **Primary:** Set up a workflow call · **Secondary:** Email quotes@willwest.dev

**Sources:** L-home Point of view ("The wins are in the workflows nobody documented: the handoffs, the
approvals, the copy-paste between systems. Agents with human-in-the-loop checkpoints take the
mechanical parts and give people back the judgement calls.") and How I work ("Classification,
extraction, routing and retrieval make up most of the volume. They run below frontier capability,
which is why local models keep taking more of them." · "as the reusable components get tighter, token
consumption falls and the model tier each task requires comes down with it"); L-home podcast
("Building a human-resources agentic application live with Domo CMO Mark Boothe: human-in-the-loop
workflows, role-level security, and pro-code App Studio builds", "39 min"); L-pricing estimator ("Take
over a workflow people repeat every week"); L-consult ("classifying and routing records");
pricing.mjs `workflow-audit` (proposed), `mvp-build`; services.mjs `agentic-workflows` (offer); R§1
(Go.AI).

---

### E4. SaaS replacement (`saas-replacement`)

- **Hero H1:** I replace rented software with an app you own.
- **Subline:** Most core SaaS functions can now be rebuilt in-house, fitted to how your team works.
  The audit also tells you which tools to keep.
- **CTAs:** Run your numbers · See prices
- **Calculator destination:** `/replace/` (R6).
- **Spec block:** Start with: Custom replacement app · Price: $10,000–$40,000 · Timeline: 3–6 weeks ·
  Quote: Written and fixed, within 24 hours
- **Hero figure:** the bricks (C6 labels and caption).

**#who · When replacing makes sense**
- You pay per seat for the few features your team uses
- Your team stitches three tools together to run one process
- A renewal date is coming and nobody has checked usage

**#get · What the replacement includes**
- *Intro:* One custom app that does the job you rent a tool for today, with the code and data in your
  hands.
- An audit of one tool, with a recommendation to keep or replace it
- One custom app on your data, fitted to how the team works
- Your data migrated from the old tool
- Code and data you own
- Old and new running side by side until you cancel

**#how · How a replacement runs** (*lede:* Three to six weeks from audit to switch-over.)
1. **Audit.** List the tools, seats and renewal dates. I flag what your team actually uses.
2. **Decide.** Run your own numbers in the calculator. Keep the SaaS wherever it still does the job better.
3. **Build.** One custom app, fitted to how your team works.
4. **Switch.** I migrate the data and run both side by side. Cancel the subscription when you trust
   the new app.

**#proof · What I'd replace first** (this page has no case study)
- *Caption:* No replacement case study is published yet. Below are the six categories I'd look at
  first, the signs to look for and the cases where a tool is worth keeping.
- *Playbook heading:* What I'd replace first · *Keep list heading:* When to keep the SaaS ·
  *Keep-list lede:* The audit says so plainly. Run your own numbers before you decide.
- Playbook and keep-list rows: pricing.mjs `saasPlaybooks`, `keepSaasWhen` as written. Two
  playbook rows need a v2 touch-up: reporting "Viewer seats cost more than the questions they
  answer." → "You pay for viewer seats to read a few reports."; help desk "Most tickets are the same
  ten questions, answered by hand." → "Many tickets ask the same questions, answered by hand."
  ("same ten" is an unsourced number).

**#cost · What it costs**
- *Line:* What you save depends on your seats and renewals, so the calculator runs on your numbers.
- *Guarantees:* all three (B2).

**#faq · Questions**
1. **How much will we save?** It depends on your seats, prices and renewal dates, so I don't quote a
   savings figure. The calculator on the Replace SaaS page runs on your numbers.
2. **When should we keep the SaaS?** When it's cheap per seat and does the job, when other systems
   depend on it, or when it carries compliance you'd have to rebuild.
3. **Who maintains the app?** Your team, with the code and data in your hands. Or keep me on as a
   Product Partner at $6,000–$10,000 a month.

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Start with the tool you'd cancel first.
- **Lede:** Run your own numbers first, or send a line about it for a written, fixed quote within 24
  hours.
- **Primary:** Run your numbers · **Secondary:** Set up a 20-minute call

**Sources:** L-home Point of view (SaaS replacement passage, see C6); R§2 (no case studies, playbooks
and calculator, no savings figure); pricing.mjs `saas-replacement-app` (proposed: blurb "One custom
app that does the job you rent a tool for today", includes "Audit of the tool you replace", "Data
migrated from the old tool", "Code and data you own"), `product-partner`; services.mjs
`saas-replacement` (steps: side-by-side, cancel when you trust it) (offer), `keepSaasWhen`,
`saasPlaybooks`; R§5 (SaaS keeps "Run your numbers").

---

### E5. AI training (`ai-training`)

- **Hero H1:** The job is finished when your team doesn't need me.
- **Subline:** Hands-on sessions on the tools your teams already use, for up to 200 people at a time.
  Each session comes with a prompt and workflow playbook to keep.
- **CTAs:** Set up a training call · See prices
- **Spec block:** Start with: Team training, up to 25 · Price: $3,500–$6,000 · Timeline: Half or full
  day · Quote: Written and fixed, within 24 hours
- **Hero figure:** the 200 seats with the three tier rows (C7 caption).

**#who · Who the training is for**
- Leaders rolling out an AI tool to the whole company
- Teams that tried AI once and went back to the old way
- Engineers and analysts who want a hands-on Claude Code track

**#get · What each session includes**
- *Intro:* If a tool only works while its trainer is in the room, the team still depends on one
  person. So the exercises run on your work.
- A session scoped to your headcount and roles
- Live instruction on the tools your team uses
- Hands-on exercises built around your workflows
- A prompt and workflow playbook to keep

  (Common inclusions only. Tracks by role belong to Department, the keynote and labs to All-hands, half
  days and remote delivery to Team, and the shortlist of ideas to Department and All-hands: see the
  tiers table and the how steps.)

**Tiers (if the page shows them)**

| Tier | Size | Format | Price |
| --- | --- | --- | --- |
| Team | Up to 25 people | Half or full day, on site or remote | $3,500–$6,000 |
| Department | Up to 75 people | Full day, on site, tracks by role | $7,500–$12,000 |
| All-hands | Up to 200 people | Full day, on site, keynote plus labs | $12,000–$25,000 |

**#how · How a session comes together** (*lede:* From the quote to a half or full day in the room.)
1. **Scope.** Send the headcount, the tools and the roles. A written, fixed quote comes back within 24
   hours.
2. **Build the exercises.** I build them on your workflows, so people practice on work they'll do next
   week.
3. **Teach.** Half or full day, hands-on, up to 200 people per session, on site or remote.
4. **Follow through.** Everyone keeps the playbook. Your leads get the shortlist of ideas worth
   building.

**#proof · Sessions I've run**
- *Photo captions:* Claude Code, taught live · Customer session · Tokyo · Domopalooza mainstage. A mainstage
  hall filling before a session.
- *Detail link (in the "Claude Code, taught live" caption):* Detail from the Domo session (links
  `domo-stc-720`, a crop of the same photograph; never a separate captioned photo).
- *Caption:* At Domo I built a 67-person delivery practice from zero, and several hundred more people
  have come through the training beneath it, across departments and inside customer organizations.

**#cost · What it costs**
- *Line:* I can run the session on site or remotely.
- *Guarantees:* A written, fixed quote within 24 hours · Price fixed before work starts (no Day-1
  checkpoint).

**#faq · Questions**
1. **How many people per session?** Up to 200. Team sessions take up to 25 people and department
   sessions up to 75.
2. **Is it hands-on?** Yes. The exercises are built on your own tools and workflows, and the all-hands
   day pairs a keynote with hands-on labs.
3. **On site or remote?** Either. I work from Phoenix and travel when the work earns the trip, and
   customer sessions have taken me as far as Tokyo.

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Send your headcount and the tools you use.
- **Lede:** A written, fixed quote comes back within 24 hours.
- **Primary:** Set up a training call · **Secondary:** Email quotes@willwest.dev
- **Promises:** A written, fixed quote within 24 hours · Price fixed before work starts

**Sources:** L-home Enablement ("The job is finished when the team doesn't need you." · "If a
deployment only works while its builder is in the room, the team still depends on one person." ·
"Those sixty-seven people now run the work; several hundred more have come through the training
beneath them, across every department and inside customer organizations."; figcaptions); L-home
("Remote from Phoenix, on site when the work earns the trip"; Tokyo customer-session photos); R§1
(up to 200 per session); pricing.mjs `training-team`/`-department`/`-all-hands` (proposed; includes
"Keynote plus hands-on labs", playbook, shortlist); training.mjs tiers (formats, tracks) (offer);
services.mjs FAQ (Claude Code for builders) (offer); L-home skills (Claude Code).

---

### E6. Hackathon hosting (`hackathons`)

- **Hero H1:** Hackathons work better than documentation.
- **Subline:** Your teams spend one or two days building working prototypes on real data. I run the
  event, and your teams keep what they build.
- **CTAs:** Set up a hackathon call · See prices
- **Spec block:** Start with: Hosted hackathon · Price: $15,000–$40,000 · Timeline: 1–2 days plus prep
  · Quote: Written and fixed, within 24 hours
- **Hero figure (an example judging sheet):** head "Hosted hackathon · 1–2 days"; columns Team ·
  Impact · Feasibility · Fund next; four empty rows "Team 1" to "Team 4". **Caption:** An example
  judging sheet. Judges score impact and feasibility, and the shortlist ranks what to fund next.

**#who · Who a hackathon suits**
- Leaders who want AI ideas from the people closest to the work
- Companies that want proof on real data before funding a build
- Teams that have read the AI memo and haven't built anything yet

**#get · What the event includes**
- *Intro:* The capability stays with the people closest to the problem, and so do the prototypes.
- Prep with your leads: themes, data access and team mix
- Facilitation for the whole event (who staffs it: F-5)
- Judging criteria and a demo hour
- Working prototypes your teams keep
- A ranked shortlist of what to fund next

**#how · How the event runs** (*lede:* Prep with your leads, then one or two days of building.)
1. **Frame.** I pick themes with your leaders and set up safe access to real data.
2. **Build.** Mixed teams build for one or two days. I unblock, coach and keep time.
3. **Demo.** Every team demos to the room, and judges score impact and feasibility.
4. **Fund.** The winning idea can become an MVP build, quoted in writing like any other.

**#proof · The record behind it** (no hackathon case study yet)
- *Caption:* No hackathon case study is published yet. The record behind it: a 67-person delivery
  practice built from zero at Domo, and hundreds trained across departments and customer teams.

**#cost · What it costs**
- *Line:* Prep with your leads is included in the event price.
- *Guarantees:* A written, fixed quote within 24 hours · Price fixed before work starts.

**#faq · Questions**
1. **Do people need to code?** No. Mixed teams pair builders with the people closest to the problem.
2. **What do we keep?** The working prototypes your teams build, and a ranked shortlist of what to fund
   next.
3. **What happens to the winning idea?** It can become an MVP build, quoted in writing like any other:
   $15,000–$30,000 over two to four weeks.

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Pick the problems worth a day of building.
- **Lede:** Send the headcount and the themes. A written, fixed quote comes back within 24 hours.
- **Primary:** Set up a hackathon call · **Secondary:** Email quotes@willwest.dev

**Sources:** L-home Enablement ("Hackathons work better than documentation." · "Build the capability
with the people closest to the problem."); pricing.mjs `hackathon` (proposed: "1–2 days plus prep",
includes "Prep with your leads", "We run the room, the judging and the demos", "Working prototypes
your teams keep", "A ranked shortlist to fund next"), `mvp-build`; services.mjs and training.mjs
`hackathon` (steps, "Mixed teams", "Judges score impact and feasibility") (offer); L-home stats.

---

### E7. Business consulting (`consulting`, at /consulting/)

- **Hero label:** AI and business consulting
- **Hero H1:** You talk to the person who writes the code.
- **Subline:** A two-week AI strategy sprint: interviews with your leaders and the people doing the
  work, ranked opportunities with costs and a written 90-day plan.
- **CTAs:** Start a strategy sprint · See prices
- **Spec block:** Start with: AI strategy sprint · Price: $5,000–$10,000 · Timeline: 2 weeks · Quote:
  Written and fixed, within 24 hours
- **Hero figure (two weeks, drawn as a plan):** phases Listen · Map · Rank · Plan; final cell "Written
  90-day plan" and "Fixed quotes for the first builds". **Caption:** The order of the two weeks is
  fixed; how long each phase takes depends on how many people we interview.

**#who · Who the sprint is for**
- Executives asked for an AI plan with a deadline
- Owners who can't yet say where AI fits in the business
- Leaders deciding whether to build, buy or wait

**#get · What the two weeks produce**
- *Intro:* Two weeks to find where AI pays back in your business. Build with me or without me.
- Interviews with leaders and the people doing the work
- Ranked AI opportunities, each with a cost
- A build-versus-buy call for each
- A written 90-day plan your team can run
- Fixed quotes for the first builds

**#how · How the two weeks run**
1. **Listen.** Short interviews with leaders, data owners and the people doing the work.
2. **Map.** We trace where the data sits, who owns each workflow and what blocked earlier attempts.
3. **Rank.** Each opportunity gets a cost and a risk call.
4. **Plan.** You get the written plan and fixed quotes for the first builds.

**#inside · Data access, security review and handoff** (legacy consulting answers)
- **Bring one workflow.** Start with a workflow someone on your team owns: an analyst checking
  dataflows for errors, or an operations team classifying and routing records. *Link:* Read the
  pipeline audit
- **Data and security people in the first session** (a label, no full stop). We trace where the records sit, which permissions
  the workflow needs and what blocked earlier attempts.
- **Reviewers see working software.** Building against those constraints gives your reviewers working
  software to evaluate in your own environment.
- **Your team takes it over.** During discovery we identify who will own the workflow after launch.
  The build and handoff center on what those people need to run it.

**#proof · A pipeline audit, live**
- *Caption:* Two mortgage dataflows ran without an error and still produced wrong numbers. I found
  why, live, with Claude Code and the Domo API: 25 fixes across 5 ETLs, with zero errors applying the
  changes. In another
  pipeline I'd look first for repeated conditions, filters that match no records and missing fallback
  values. Built at Domo and through independent consulting.

**#cost · What it costs**
- *Line:* If you want to test an idea from the plan, the one-week Idea Sprint is the smallest first
  build.
- *Guarantees:* A written, fixed quote within 24 hours · Price fixed before work starts.

**#faq · Questions**
1. **What should we bring?** A workflow someone on your team owns, such as an analyst checking
   dataflows for errors or an ops team classifying and routing records.
2. **Who joins the first session?** The workflow owner and the people responsible for your data and
   security. They know what blocked earlier attempts.
3. **Do we have to build with you?** No, the plan is yours. If you do build with me, the first builds
   in it come with fixed quotes.
- *Extra FAQ kept from Week 2 (legacy facts):* **What does it cost to start a build?** A one-week Idea
  Sprint is $2,000–$3,000. An MVP build is $15,000–$30,000 over two to four weeks, scoped in writing
  before work starts.

**#partners · A team through ClearSquare** (*line:* ClearSquare is my partner for BI work and heavier
builds that need a team on a shorter timeline.)

**Closing letter** (salutation "To whoever owns the problem," unless given)
- **H2:** Tell me what has blocked AI so far.
- **Lede:** Start with a short call. If it fits, I scope the sprint in writing before either of us
  commits.
- **Primary:** Start a strategy sprint · **Secondary:** Email quotes@willwest.dev
- **Promises:** A written, fixed quote within 24 hours · Price fixed before work starts

**Sources:** L-pricing ("You talk to the person who writes the code"); L-consult (every #inside block,
nearly word for word; "What does it cost to start?" prices); L-audit ("audit mortgage dataflows that
still ran successfully" · "25 fixes across five ETLs and zero errors" · "Repeated conditions, filters
that match no records, and missing fallback values all deserve inspection even when the job finishes
successfully"); L-home ("If it fits, I scope it in writing before either of us commits."); pricing.mjs
`strategy-sprint` (proposed: blurb "Two weeks to find where AI pays back in your business", includes),
`idea-sprint`, `mvp-build`; services.mjs `consulting` (offer); R§1 (ClearSquare).

---

### E8. Other pages: headings and first lines (Weeks 4 and 5)

Use these headings and ledes verbatim. The 34-word legacy case-study standfirst is the E8
exception to A3. R2 applies to page content: state the quote policy, applicable checkpoint and
contact route once, in the block where the buyer needs each. Place scoped notes next to prices
and omit repeated promises from the letter.

| Page | Opener / label | H1 | First line (lede) | Primary |
| --- | --- | --- | --- | --- |
| `/work/` | Work | Recent work | Five agents built live in the Domopalooza 2026 CEO keynote, a live mortgage pipeline audit and a website for a coffee shop in Glendale. | Set up a 20-minute call (letter) |
| `/work/domo-ai-pipeline-audit/` | Will West · Domopalooza keynote · 31 March 2026 | How I audited Domo mortgage dataflows with Claude Code (legacy) | the legacy first paragraph, unchanged | Set up a 20-minute call (letter) |
| `/replace/` | Replace SaaS | The build-versus-buy line moved. | Most core SaaS functions a company pays for every month can now be rebuilt and owned outright. Compare your annual subscription bill with the cost of replacing one tool. | Run your numbers |
| `/partners/` | Partners | Offered through partners | Three offerings that come through partners, each quoted on request. | About Blue Finch (per row) |
| `/partners/blue-finch/` | Payments | Blue Finch | Credit card transaction processing, offered through Blue Finch. Quoted on request. | Set up a payments call |
| `/partners/go-ai/` | Private inference | Go.AI | Local or private model inference, sold through Go.AI. Quoted on request. | Set up an inference call |
| `/partners/clearsquare/` | BI and team builds | ClearSquare | ClearSquare is my partner for BI work and heavier builds that need a team on a shorter timeline. Quoted on request. | Set up a scoping call |
| `/pricing/` | Pricing | Every price on one page | Your scope gets one fixed price in writing within 24 hours of your note. The price is fixed before work starts. | Set up a 20-minute call |
| `/training/` | Training and hackathons | Hands-on AI training for up to 200 people | I teach on the tools your team uses. Choose a Team session, a full day on site for a larger group or a hackathon on real data. | Set up a training call |
| `/about/` | About | I came to engineering through sales. | Discovery, executive rooms and carrying a number are where I started, and why I'm useful in the room before anyone opens an editor. | Set up a 20-minute call (letter) |
| `/book/` | To whoever owns the problem, | Tell me what you're trying to build. | Send a line about the project and what has blocked it so far. A written, fixed quote comes back within 24 hours, and I read every message myself. | Email this to Will |
| `/404.html` | Not found | This page isn't on the map. | The address may be old or mistyped. These are the places people usually mean. | Home · Services · Pricing · Set up a call |

Week 4 fix notes for the table above:

- `/work/`: the lede ends after "Glendale." The service and background destinations do not all hold a
  video, source or write-up. The website row links to `/services/websites/#proof` and the practice
  row to `/#record`. With a category filter on, the opener's count note reads "N of 6 entries".
- `/replace/`: the second sentence describes the arithmetic the two fields support; the playbooks
  supply the criteria for what to investigate. Worksheet strings: heading "Your subscription spend";
  instruction "Add up the monthly bills for the tools you're considering replacing."; result label
  "Annual cost at your current rate"; empty formula "Monthly total × 12"; action "Email Will this
  estimate" (a draft addressed to Will); after an incomplete edit the retained drawing's caption starts
  "Last valid entry." Letter lede (the /replace/ variant of the E4 letter): "Tell me which features your
  team uses and when the subscription renews." The terms sit beside the price, so the letter repeats none.
- `/training/`: the H1 is a label, so it has no full stop (A2 rules 2 and 16). The lede names the Team
  session so half-day and remote delivery are never read as formats for 200 people; the rate table
  below carries the exact formats, capacities and prices.

**Sources:** L-home, L-audit, L-pricing (as cited above); R§1 (partner sentences, pronouns removed per
F-16); pricing.mjs; training.mjs; work.mjs.

---

## F. Fact flags (not written as fact anywhere above; Will or the lead must clear them)

- **F-1. Proposed prices.** Every websites, agents, SaaS, training, hackathon and consulting price is
  `status: 'proposed'` in pricing.mjs, and so are the offer details tied to them (deliverables,
  steps, tracks, facilitation, judging). Only Idea Sprint, MVP build and Product Partner are
  published. Will must confirm all of them before launch (R§2).
- **F-2. Managed-site billing.** It is a one-off launch plus $300–$900/mo, never "one monthly fee". If
  Will bills differently, change the data and this copy together.
- **F-3. Day-1 checkpoint for websites.** The legacy body ("working software on your own data")
  doesn't fit a website. B2's websites wording is the R§6 proposal and is pending Will. Site-wide
  blocks that sit beside the websites offer (the home rate card, the hub, `/book/`) use B2's shared
  body, which states only the refund condition, so they never promise a deliverable the websites
  page does not.
- **F-4. Ownership.** It is unconfirmed whether a website's site, content and code stay with the
  client (R§6), and whether hackathon prototype code is the client's IP. The deck says only "your
  teams keep the prototypes" (pricing.mjs) and, for SaaS, "Code and data you own" (pricing.mjs,
  proposed).
- **F-5. Who staffs large events.** Hackathon data says "Facilitators in the room" (plural), while
  the voice is "I". If others facilitate hackathons or 200-person training days, Will should say who,
  and the copy will name them or say "facilitators".
- **F-6. Portrait setting.** "Domopalooza 2026" as the portrait-1137 caption comes from the photo
  brief, and the v2 caption ties the photo to the keynote build ("Five agents built live and
  unrehearsed, inside Domo's CEO keynote"). The legacy alt is only "Will West". Confirm the photo is
  from that keynote before launch; if not, the caption becomes "Domopalooza 2026, the mainstage."
- **F-7. Current employment.** The legacy timeline lists Domo, Director of AI Ecosystems, "2026 –
  Present". Until Will says how to present it, the copy says neither "independent" or "full-time"
  nor "currently at Domo".
- **F-8. Logisteed.** Legacy shows only "With the LOGISTEED team, Tokyo". Client status and what was
  delivered are unverified, so the copy never says "trained Logisteed" or "client".
- **F-9. Claude Code in Tokyo.** The brief says Will taught Claude Code live to customer teams in
  Tokyo. Legacy keeps "Claude Code, taught live" and "Customer session · Tokyo" as separate captions,
  and the facts audit marks the Claude Code audience as unverified. The deck keeps them separate.
- **F-10. Attribution of 200+.** Legacy states "200+ AI applications in production, across 100+
  enterprises" under Will's name without saying he built them personally. The deck never writes "I
  built 200+". It's a record line, kept near "Built at Domo and through independent consulting."
- **F-11. "Hundreds trained."** Legacy says hundreds "came through the training beneath" the Domo
  practice. The deck never says "I trained hundreds".
- **F-12. Josh James.** Legacy says "on stage with Josh James" and "Josh James watching". "Seated" is
  unsupported, and his title isn't stated, so the deck writes "Domo's CEO keynote… on stage with Josh
  James".
- **F-13. Third Strand.** It's a private client preview (R§2): never "launched", "live" or
  "shipped", never linked, and no year stated.
- **F-14. Testimonials.** None exist. No direction may add a client quote. The only pull quotes
  allowed are Will's own legacy lines (A6).
- **F-15. Booking route.** `bookingUrl` is null, so "Book" would lead to an email page. Every label
  says "Set up …" until a calendar link exists (B1, F-24); `callLabel()` switches them all at once.
- **F-16. Partner pronouns.** R§1's partner sentences use "we"/"our". The deck makes them pronoun-free
  ("offered through Blue Finch") or "my partner" (ClearSquare) and adds nothing. Will to confirm.
- **F-17. "Most companies have not caught up."** This is Will's opinion from the legacy Point of view,
  not a statistic. Keep it as opinion. Never add a percentage.
- **F-18. Fake telemetry.** "Ops health 42% → 98%" and "7 services online" present numbers and status
  that measure nothing. They are unsourced data, so remove them or relabel them as reading progress.
- **F-19. Training size floor.** "Teams of 10 to 200" (R§3, Week 2 title) has no source for the
  10-person minimum in pricing.mjs, which says "Up to 25". The deck uses "up to 200" only, and the
  Training page title changes accordingly.
- **F-20. SaaS playbook numbers.** "The same ten questions" (help desk playbook) is an unsourced
  figure. E4 gives the rewrite.

- **F-21. The on-stage prompt and the two spellings.** The printout reproduces the prompt visible in
  `evidence-532` verbatim ("how many of these can you fix for me right now my job deends on it",
  typo included) and the on-screen fix summary's `"Princial"`, while the legacy article spells the
  filter value `Prinicial residence`. Each is kept verbatim in its own context. Will should confirm he
  is happy to show the prompt; if not, drop the prompt line and keep the rows.
- **F-22. Bundles in the hero graph.** The dashed lines come from `pricing.mjs` `bundles` (Launch Pack,
  AI-Ready Team), which are proposed. If Will drops a bundle, its line goes with it. No bundle discount
  is stated anywhere.
- **F-23. What the graph plots.** Each node is the entry offer's timeline (first `pricingKeys` row):
  Engineering plots the one-week Idea Sprint (production is "one to four weeks"), training plots "half
  or full day" as 0.5–1 day, and hackathon prep is not plotted. The caption says "first offer" for this
  reason.
- **F-24. "Set up" instead of "Book".** REDESIGN §6 named the shell button "Book a call". The judges
  ruled that dishonest while the route is email, so every label says "Set up …" until
  `site.bookingUrl` is set (ART-DIRECTION 16.2 C6). Will may prefer "Email me"; change `callLabel()`.

---

## G. Source keys

| Key | Where |
| --- | --- |
| L-home | `git show legacy-source:index.html` |
| L-pricing | `git show legacy-source:pricing/index.html` |
| L-consult | `git show legacy-source:consulting/index.html` |
| L-audit | `git show legacy-source:work/domo-ai-pipeline-audit/index.html` |
| L-ts | `git show legacy-source:third-strand/preview.html` |
| R§n | `tools/site/REDESIGN.md`, section n |
| pricing.mjs, services.mjs, proof.mjs, work.mjs, training.mjs, partners.mjs, site.mjs | `tools/site/src/data/` |
| (offer) | A description of what a service includes, from pricing.mjs/services.mjs; confirmed with F-1 |
| facts audit | Week 2 Codex facts audit (Domo is the employer, not a client; "seated" unsupported; Logisteed unverified; Third Strand private) |
