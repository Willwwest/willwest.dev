// A small, zero-dependency scanner for start tags and their attributes, used by the generator's
// lints (build.mjs). It follows the HTML tokenizer where it matters for those checks:
//   - attribute values in double quotes, single quotes or none, entity-decoded;
//   - comments, doctypes and end tags are skipped;
//   - the bodies of raw-text elements (script, style, textarea, title, …) are not markup, so a
//     "<a href=…>" inside a script string or a code sample is never mistaken for a tag.
// It does not build a tree: callers see each start tag once, in document order.
//
//   for (const tag of startTags(doc)) tag.name, tag.attr('src'), tag.has('style'), tag.attrs, tag.raw

const RAW_TEXT = new Set(['script', 'style', 'textarea', 'title', 'xmp', 'iframe', 'noembed', 'noframes']);
const SPACE = /[\t\n\f\r ]/;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// Character references in an attribute value: numeric ones and the few named ones that matter
// for URLs and attribute checks. Anything else is left as written.
export function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);?/gi, (whole, ref) => {
    if (ref[0] === '#') {
      const code = ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    const named = NAMED[ref.toLowerCase()];
    return named === undefined ? whole : named;
  });
}

export function* startTags(doc) {
  // ASCII case folding only, as the HTML tokenizer does: String#toLowerCase can change the
  // length of the string (for example "İ"), which would shift every offset after it
  const lower = doc.replace(/[A-Z]+/g, (m) => m.toLowerCase());
  const n = doc.length;
  let i = 0;
  while (i < n) {
    const lt = doc.indexOf('<', i);
    if (lt < 0) return;
    const next = doc[lt + 1] || '';
    if (doc.startsWith('<!--', lt)) {
      const end = doc.indexOf('-->', lt + 4);
      i = end < 0 ? n : end + 3;
      continue;
    }
    if (next === '!' || next === '?' || next === '/') {
      // doctype, bogus comment, end tag
      const end = doc.indexOf('>', lt);
      i = end < 0 ? n : end + 1;
      continue;
    }
    if (!/[a-z]/i.test(next)) {
      i = lt + 1; // a bare "<" in text
      continue;
    }
    let j = lt + 1;
    while (j < n && !SPACE.test(doc[j]) && doc[j] !== '/' && doc[j] !== '>') j++;
    const name = lower.slice(lt + 1, j);
    const attrs = [];
    for (;;) {
      while (j < n && (SPACE.test(doc[j]) || doc[j] === '/')) j++;
      if (j >= n || doc[j] === '>') break;
      let k = j + 1; // a name may start with "=" (the tokenizer allows it)
      while (k < n && !SPACE.test(doc[k]) && doc[k] !== '/' && doc[k] !== '>' && doc[k] !== '=') k++;
      const attrName = lower.slice(j, k);
      j = k;
      while (j < n && SPACE.test(doc[j])) j++;
      let value = '';
      if (doc[j] === '=') {
        j++;
        while (j < n && SPACE.test(doc[j])) j++;
        const quote = doc[j];
        if (quote === '"' || quote === "'") {
          const end = doc.indexOf(quote, j + 1);
          value = doc.slice(j + 1, end < 0 ? n : end);
          j = end < 0 ? n : end + 1;
        } else {
          let end = j;
          while (end < n && !SPACE.test(doc[end]) && doc[end] !== '>') end++;
          value = doc.slice(j, end);
          j = end;
        }
      }
      attrs.push([attrName, decodeEntities(value)]);
    }
    const end = Math.min(n, j + 1);
    // the first of duplicate attributes wins, as in the browser
    const map = new Map();
    for (const [k, v] of attrs) if (!map.has(k)) map.set(k, v);
    yield { name, attrs, raw: doc.slice(lt, end), index: lt, attr: (a) => (map.has(a) ? map.get(a) : null), has: (a) => map.has(a) };
    i = end;
    if (RAW_TEXT.has(name)) {
      const close = lower.indexOf(`</${name}`, i);
      i = close < 0 ? n : close;
    }
  }
}

// The URLs in a srcset attribute (a URL may itself contain commas, as data: URLs do).
export function srcsetUrls(value) {
  const urls = [];
  let rest = value;
  for (;;) {
    rest = rest.replace(/^[\s,]+/, '');
    if (!rest) return urls;
    let url = /^\S+/.exec(rest)[0];
    rest = rest.slice(url.length);
    if (url.endsWith(',')) url = url.replace(/,+$/, '');
    else {
      const comma = rest.indexOf(',');
      rest = comma < 0 ? '' : rest.slice(comma + 1);
    }
    urls.push(url);
  }
}
