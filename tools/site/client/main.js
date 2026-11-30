// Client entry, bundled by tools/site/build.mjs (esbuild, ESM, es2020, minified) into
// /assets/site/site.<hash>.js and loaded as a module on every page.
//
// Contract for feature modules: one file per feature in tools/site/client, imported here for
// its side effects. A module looks for its own DOM hooks and does nothing when they are absent,
// so every module is safe on every page. No inline scripts and no style attributes: set styles
// through the CSSOM (el.style.transform = …, el.style.setProperty('--x', …)) or toggle classes.
// Add one import line per feature module below; keep this file otherwise unchanged.

import './nav.js';
import './tabs.js';
import './range.js';
import './fxguard.js';
import './folio.js';
import './saas.js';
import './work-filters.js';
import './room-tiers.js';
import './estimator.js';
import './book.js';

// html.js tells CSS the client bundle is running (the menu toggle only shows when it works).
// Imports are hoisted, so this runs after the feature modules; none of them depend on it.
document.documentElement.classList.add('js');
