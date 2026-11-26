import { writeFileSync } from 'node:fs';
import { SERVICES, scopeSvg } from './scope-geometry.mjs';
const A = '../../../../../assets/';
const arrow = '<svg class="icon" viewBox="0 0 12 12" aria-hidden="true"><path d="M1 6h9M6.5 2.5 10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
const node = (s) => `<a class="scope-node" href="#${s.slug}" data-node="${s.slug}"><span class="scope-node__no">${s.no}</span><span class="scope-node__name">${s.name}</span><span class="scope-node__meta"><span>${s.leadLabel}</span><span class="scope-node__sep"> · </span><span>from ${s.from}</span></span></a>`;
const logos = { 'Financial services': [['regions.51b1004c', 528], ['usbank.8658b7de', 316], ['fidelity.ca207bc9', 404], ['manulife.d47fb3d9', 478]],
  'Global enterprise': [['cisco.2be52e64', 167], ['ups.fdbeb43e', 74], ['omnicom.91aba5e6', 742], ['concentrix.91c2a730', 569], ['roberthalf.e3eb251c', 639]],
  'Consumer & hospitality': [['yum.19d61ec0', 106], ['sixflags.9b398d22', 409], ['fogo.2238f260', 652]],
  'Healthcare & industrial': [['capsa.9a4b92aa', 407], ['cti.614f6086', 343, 'knock'], ['fwm.685d3868', 451, 'knock']],
  'Media & education': [['seattletimes.4f52fcb6', 591], ['tamu.03e11cba', 334], ['alchemer.932acddc', 548]] };
const logoImg = ([f, w, cls]) => { const a = w / 88; const h = Math.round(Math.min(34, Math.max(18, 46 / Math.sqrt(a)))); return `<li><img src="${A}logoc-${f}.png" alt="" width="${Math.round(h * a)}" height="${h}"${cls ? ` class="${cls}"` : ''}></li>`; };
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>v2 hero sketch</title><link rel="stylesheet" href="hero-sketch.css"></head><body>
<div class="folio"><div class="container"><span>Phoenix, Arizona · <b>9:41 am</b> MST · Usually replies same day</span><span>quotes@willwest.dev</span></div></div>
<header class="mast"><div class="container"><a class="mast__brand" href="#">Will West</a>
<nav class="mast__nav" aria-label="Main"><a href="#">Services</a><a href="#">Work</a><a href="#">Replace SaaS</a><a href="#">Partners</a><a href="#">Pricing</a><a class="btn btn--sm" href="#">Set up a call</a></nav>
<span class="mast__menu">Menu <span class="mast__bars"></span></span></div></header>
<main>
<section class="cover"><div class="container cover__grid">
<p class="cover__date">Will West<span class="hide-sm"> · Applied AI and forward deployed engineering</span> · Phoenix</p>
<h1 class="cover__h">I build AI where your data already lives.</h1>
<div class="cover__offer">
<p class="cover__deck">Agents and custom apps, built inside your systems and through your security review, then handed to the team that will run them. Most scopes reach production in one to four weeks.</p>
<div class="cover__actions"><a class="btn" href="#">Set up a 20-minute call ${arrow}</a><a class="tlink" href="#">See prices ${arrow}</a></div>
<div class="signoff"><img src="${A}headshot-384.99da55ca.jpg" alt="" width="48" height="48"><p><b>You talk to the person who writes the code.</b>A written, fixed quote within 24 hours, and a Day-1 refundable checkpoint on every build.</p></div>
</div>
<figure class="cover__photo"><img src="${A}portrait-1137.fd8e7c0e.jpg" alt="Will West on the Domopalooza 2026 mainstage" width="1137" height="1365"><figcaption><b>Domopalooza 2026.</b> Five agents built live and unrehearsed, inside Domo's CEO keynote.</figcaption></figure>
<p class="cover__proof"><span class="num">200+</span> AI applications in production across <span class="num">100+</span> enterprises, from banks and insurers to universities.<small>Built at Domo and through independent consulting.</small></p>
<figure class="scope"><div class="scope__frame"><div class="scope__plate">${scopeSvg('wide')}${scopeSvg('narrow')}</div>
<nav class="scope__nodes" aria-label="Services by time to deliver the first offer">${SERVICES.map(node).join('')}</nav></div>
<figcaption>The square is your company. Distance from it is how long each service's first offer takes, from half a day to six weeks. Dashed lines join services sold together.</figcaption></figure>
</div></section>
<section class="credits"><div class="container"><div class="credits__head"><p class="credits__label">Who I've built for</p><p class="credits__note">Built at Domo and through independent consulting.</p></div>
<div class="credits__cols">${Object.entries(logos).map(([k, v]) => `<div class="credits__col"><h3>${k}</h3><ul>${v.map(logoImg).join('')}</ul></div>`).join('')}</div></div></section>
</main></body></html>`;
writeFileSync('hero-sketch.html', html);
console.log('ok');
