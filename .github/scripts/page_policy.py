"""Refresh the CSP hashes after reviewing edits to the site's inline CSS or JS."""
import base64
import hashlib
import re
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CHARSET = '<meta charset="utf-8">'
POLICY_META = '<meta http-equiv="Content-Security-Policy" content="'
REFERRER = '<meta name="referrer" content="no-referrer">'


def site_pages(root=ROOT):
    """Every published HTML page: each index.html plus /404.html.

    Skips dot-directories, node_modules and the top-level tools/ folder (generator sources and
    the QA harness, whose dependencies ship their own index.html files), and symlinks, so the
    policy is never written outside this checkout. tools/site/build.mjs walks the tree the same
    way, so the generator, this script and check_search.py agree.
    """
    pages = []
    for page in root.rglob('index.html'):
        parts = page.relative_to(root).parts
        if any(part.startswith('.') or part == 'node_modules' for part in parts) or parts[0] == 'tools':
            continue
        if page.is_symlink() or any(parent.is_symlink() for parent in page.parents if root in parent.parents):
            continue
        pages.append(page)
    if (root / '404.html').is_file() and not (root / '404.html').is_symlink():
        pages.append(root / '404.html')
    return sorted(pages)


# <script type> values the browser runs (anything else is a data block, such as JSON-LD, which
# no script-src applies to). An empty or missing type is classic JavaScript.
EXECUTABLE = re.compile(r'(?:text|application)/(?:x-)?(?:java|ecma)script|text/javascript1\.[0-5]|'
                        r'text/(?:jscript|livescript)|module|importmap|speculationrules|', re.IGNORECASE)


class Blocks(HTMLParser):
    """The page's <script> and <style> elements as the browser sees them: parsed, not pattern
    matched, so attributes in any quoting or spacing count, and markup inside comments does not.

    scripts: [(attrs, text)] for every <script>; styles: [text] for every inline <style>.
    """

    def __init__(self, markup):
        super().__init__(convert_charrefs=True)
        self.scripts, self.styles = [], []
        self.open = None
        self.feed(markup)
        self.close()

    def handle_starttag(self, tag, attributes):
        if tag in ('script', 'style'):
            attrs = {}
            for name, value in attributes:
                attrs.setdefault(name, value)  # the first of duplicate attributes wins, as in browsers
            self.open = (tag, attrs, [])

    def handle_data(self, data):
        if self.open:
            self.open[2].append(data)  # raw text: the parser leaves script/style bodies alone

    def handle_endtag(self, tag):
        if self.open and tag == self.open[0]:
            name, attrs, text = self.open
            self.open = None
            if name == 'script':
                self.scripts.append((attrs, ''.join(text)))
            else:
                self.styles.append(''.join(text))


def digest(text):
    return "'sha256-" + base64.b64encode(hashlib.sha256(text.encode()).digest()).decode() + "'"


def hashes(markup, tag):
    """Hashes of the inline blocks the browser would run (scripts) or apply (styles)."""
    blocks = Blocks(markup)
    if tag == 'style':
        return [digest(text) for text in blocks.styles]
    return [digest(text) for attrs, text in blocks.scripts
            if attrs.get('src') is None and EXECUTABLE.fullmatch((attrs.get('type') or '').strip())]


def policy_tags(markup):
    # 'self' only on pages that load a script file (the site bundle in /assets/site and the
    # three.js scenes in /assets/fx), so a page with no script of its own keeps script-src 'none'.
    # Inline blocks stay hash-pinned. Fonts are self-hosted in /assets/fonts.
    blocks = Blocks(markup)
    external = ["'self'"] if any(attrs.get('src') is not None for attrs, _ in blocks.scripts) else []
    scripts = ' '.join([*external, *hashes(markup, 'script')]) or "'none'"
    styles = ' '.join(["'self'", *hashes(markup, 'style')])
    policy = (f"default-src 'none'; script-src {scripts}; style-src {styles}; "
              "img-src 'self' data:; font-src 'self'; base-uri 'none'; form-action 'none'")
    return f'{CHARSET}\n{POLICY_META}{policy}">\n{REFERRER}'


if __name__ == '__main__':
    pages = site_pages()
    for page in pages:
        markup = page.read_text()
        markup = re.sub(r'\n' + re.escape(POLICY_META) + r'[^"]*">', '', markup)
        markup = markup.replace('\n' + REFERRER, '')
        if markup.count(CHARSET) != 1:
            raise ValueError(f'Expected one charset declaration in {page}')
        page.write_text(markup.replace(CHARSET, policy_tags(markup), 1))
    print(f'Content Security Policy refreshed on {len(pages)} pages.')
