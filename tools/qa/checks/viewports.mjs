// The 11 viewports from REDESIGN.md section 9. Phones and tablets are touch devices
// (isMobile + hasTouch) so the meta viewport, (pointer: coarse) and tap targets behave as on
// iPhone / Android / iPad. Ids double as screenshot folder names.

export const VIEWPORTS = [
  { id: '360x740', group: 'phones', width: 360, height: 740, deviceScaleFactor: 3, isMobile: true, hasTouch: true, label: 'Android phone (Galaxy S class)' },
  { id: '390x844', group: 'phones', width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true, label: 'iPhone 12-15' },
  { id: '430x932', group: 'phones', width: 430, height: 932, deviceScaleFactor: 3, isMobile: true, hasTouch: true, label: 'iPhone Pro Max / Plus' },
  { id: '768x1024', group: 'tablets', width: 768, height: 1024, deviceScaleFactor: 2, isMobile: true, hasTouch: true, label: 'iPad mini / iPad portrait' },
  { id: '820x1180', group: 'tablets', width: 820, height: 1180, deviceScaleFactor: 2, isMobile: true, hasTouch: true, label: 'iPad Air portrait' },
  { id: '1024x1366', group: 'tablets', width: 1024, height: 1366, deviceScaleFactor: 2, isMobile: true, hasTouch: true, label: 'iPad Pro 12.9 portrait' },
  { id: '1024x768', group: 'tablets', width: 1024, height: 768, deviceScaleFactor: 2, isMobile: true, hasTouch: true, label: 'iPad landscape' },
  { id: '1180x820', group: 'tablets', width: 1180, height: 820, deviceScaleFactor: 2, isMobile: true, hasTouch: true, label: 'iPad Air landscape' },
  { id: '1280x800', group: 'desktop', width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false, label: 'Small laptop' },
  { id: '1440x900', group: 'desktop', width: 1440, height: 900, deviceScaleFactor: 2, isMobile: false, hasTouch: false, label: 'MacBook' },
  { id: '1920x1080', group: 'desktop', width: 1920, height: 1080, deviceScaleFactor: 1, isMobile: false, hasTouch: false, label: 'Desktop monitor' },
];

export const GROUPS = ['phones', 'tablets', 'desktop'];

// "all" | "phones" | "tablets,desktop" | "390x844,1440x900" | "phones,1280x800"
export function resolveViewports(spec = 'all') {
  const parts = String(spec).split(',').map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    let hits;
    if (p === 'all') hits = VIEWPORTS;
    else if (p === 'mobile' || p === 'touch') hits = VIEWPORTS.filter((v) => v.hasTouch);
    else if (GROUPS.includes(p) || GROUPS.includes(p + 's')) hits = VIEWPORTS.filter((v) => v.group === p || v.group === p + 's');
    else hits = VIEWPORTS.filter((v) => v.id === p);
    if (!hits.length) {
      throw new Error(`Unknown viewport "${p}". Use all, phones, tablets, desktop, touch or one of: ${VIEWPORTS.map((v) => v.id).join(', ')}`);
    }
    for (const v of hits) if (!out.includes(v)) out.push(v);
  }
  return out;
}

// Contract (REDESIGN.md section 8): canvas pixel ratio <= 1.5, <= 1.25 on phones.
export function maxCanvasRatio(vp) {
  return vp.group === 'phones' ? 1.25 : 1.5;
}
