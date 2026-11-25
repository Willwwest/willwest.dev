"""Check the local search pages, or the deployed site with --live."""
import argparse
import re
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from mimetypes import guess_type
from pathlib import Path
from urllib.parse import unquote, urldefrag, urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
from xml.etree import ElementTree

from page_policy import policy_tags, site_pages

# the deployment source: the checkout, or with --root the tree that is actually published (the
# Pages artifact, which leaves out tools/, .github/ and README.md)
ROOT = Path(__file__).resolve().parents[2]
ORIGIN = 'https://willwest.dev'
# Published on purpose but kept out of search: noindex, absent from the sitemap, and not required
# to be linked from home. Every other page must be indexable. (tools/site: page.noindex)
UNLISTED = {'/styleguide/'}
# tools/site build stubs (<meta name="build-status" content="stub">): noindex placeholders for pages a
# later sprint builds. Treated like UNLISTED while the redesign is in progress; --live and --release
# fail while any stub remains, so one can never ship to production unnoticed.
STUB_META = 'build-status'
# relative module specifiers in a built script: static imports and dynamic import() chunks
IMPORTS = re.compile(r'(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)["\'](\.{1,2}/[^"\']+\.js)["\']')
# url() references in a built stylesheet (fonts, images); data: URIs are skipped
CSS_URLS = re.compile(r'url\(\s*(?:"([^"]*)"|\'([^\']*)\'|([^)\s]*))\s*\)')
SCRIPT_TYPES = ('text/javascript', 'application/javascript')
FONT_TYPES = ('font/woff2', 'application/font-woff2')


def srcset_urls(value):
    # URLs can contain commas (notably inline data images). Descriptors end at the next comma.
    while value.strip(' ,\t\r\n\f'):
        url, *rest = value.lstrip(' ,\t\r\n\f').split(None, 1)
        yield url.rstrip(',')
        value = rest[0] if rest else ''
        if not url.endswith(','):
            value = value.partition(',')[2]


class Page(HTMLParser):
    def __init__(self, markup):
        super().__init__()
        self.canonicals = []
        self.description = ''
        self.robots = []
        self.stub = False
        self.links = []
        self.ids = set()
        self.assets = []
        self.headings = 0
        self.title = ''
        self.in_title = False
        self.feed(markup)
        self.close()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        # fragment targets: any id, and the legacy <a name>
        if attrs.get('id'):
            self.ids.add(attrs['id'])
        if tag == 'a' and attrs.get('name'):
            self.ids.add(attrs['name'])
        if tag == 'title':
            self.in_title = True
        if tag == 'h1':
            self.headings += 1
        if tag == 'link' and 'canonical' in attrs.get('rel', '').lower().split():
            self.canonicals.append(attrs.get('href'))
        if tag == 'meta':
            name = attrs.get('name', '').lower()
            if name == 'description':
                self.description = attrs.get('content', '').strip()
            if name in ('robots', 'googlebot'):
                self.robots.append(attrs.get('content', ''))
            if name == STUB_META and attrs.get('content', '').strip().lower() == 'stub':
                self.stub = True
        if tag == 'a' and attrs.get('href'):
            self.links.append(attrs['href'])

        if tag == 'img' and attrs.get('src'):
            self.assets.append((attrs['src'], 'image'))
        if tag in ('img', 'source') and attrs.get('srcset'):
            self.assets.extend((src, 'image') for src in srcset_urls(attrs['srcset']))
        if tag == 'script' and attrs.get('src'):
            self.assets.append((attrs['src'], 'script'))
        if tag == 'link' and 'stylesheet' in attrs.get('rel', '').lower().split() and attrs.get('href'):
            self.assets.append((attrs['href'], 'stylesheet'))
        if (tag == 'link' and 'preload' in attrs.get('rel', '').lower().split()
                and attrs.get('as') == 'font' and attrs.get('href')):
            self.assets.append((attrs['href'], 'font'))
        if tag == 'a' and attrs.get('href'):
            mime = guess_type(urlsplit(attrs['href']).path)[0] or ''
            if mime.startswith('image/'):
                self.assets.append((attrs['href'], 'image'))

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data


def read(path, live):
    if live:
        url = ORIGIN + path
        with urlopen(Request(url, headers={'User-Agent': 'WillWest-Site-Check/1.0'}), timeout=15) as response:
            if response.status != 200 or response.url != url:
                raise ValueError(f'{url} returned {response.status} at {response.url}')
            directives = response.headers.get_all('X-Robots-Tag', [])
            return response.read().decode(), directives
    file = ROOT / path.lstrip('/')
    if file.is_dir():
        file = file / 'index.html'
    return file.read_text(), []


def check_asset(url, kind, live, seen=None):
    path = (ROOT / unquote(urlsplit(url).path).lstrip('/')).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file() or not path.stat().st_size:
        raise ValueError(f'{url} missing or empty in the deployment source')
    if live:
        request = Request(url, headers={'User-Agent': 'WillWest-Site-Check/1.0'})
        with urlopen(request, timeout=15) as response:
            mime = response.headers.get_content_type()
            if response.status != 200 or response.url != url:
                raise ValueError(f'HTTP {response.status} at {response.url}')
            expected = {'image': mime.startswith('image/'), 'stylesheet': mime == 'text/css',
                        'script': mime in SCRIPT_TYPES, 'font': mime in FONT_TYPES}[kind]
            if not expected:
                raise ValueError(f'{url} unexpected content type {mime}')
            if response.read() != path.read_bytes():
                raise ValueError(f'{url} served bytes differ from the deployment source')
    # a module pulls in its chunks itself, so they never appear in the HTML: follow them here
    if kind == 'script':
        seen = seen if seen is not None else set()
        seen.add(url)
        for spec in IMPORTS.findall(path.read_text()):
            target = urljoin(url, spec)
            if target not in seen:
                check_asset(target, 'script', live, seen)
    # a stylesheet pulls in its fonts and images itself: follow its url() references too
    if kind == 'stylesheet':
        for groups in CSS_URLS.findall(path.read_text()):
            reference = next((g for g in groups if g), '')
            if not reference or reference.startswith(('data:', '#')):
                continue
            target, _ = urldefrag(urljoin(url, reference))
            if target.startswith(ORIGIN + '/'):
                mime = guess_type(urlsplit(target).path)[0] or ''
                sub = 'font' if mime.startswith('font/') or target.endswith('.woff2') else 'image'
                check_asset(target, sub, live)


def check_privacy(path, markup, page, errors):
    source, _ = read(path, False)
    if policy_tags(source) not in markup or policy_tags(markup) != policy_tags(source):
        errors.append(f'{path} content security policy differs from the reviewed source')
    if re.search(r'@(?:gmail|googlemail)\.com\b', markup, re.IGNORECASE):
        errors.append(f'{path} contains a personal email domain')
    for link in page.links:
        target = urlsplit(link)
        if target.scheme == 'tel' or (target.scheme == 'mailto' and target.path != 'quotes@willwest.dev'):
            errors.append(f'{path} publishes an unexpected contact link')


def check(live, release=False):
    paths = set()
    for file in site_pages(ROOT):
        relative = file.relative_to(ROOT).as_posix()
        if relative.endswith('index.html'):
            paths.add('/' + relative.removesuffix('index.html'))
    stubs = {path for path in paths if Page(read(path, False)[0]).stub}
    unlisted = paths & (UNLISTED | stubs)
    sitemap, _ = read('/sitemap.xml', live)
    root = ElementTree.fromstring(sitemap)
    namespace = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
    urls = [node.text for node in root.findall(f'{namespace}url/{namespace}loc')]
    expected = {ORIGIN + path for path in paths - unlisted}
    errors = []
    gate_stubs = live or release
    stub_error = ('{} is a build stub (tools/site/src/pages/stubs.mjs): build the real page before '
                  'release')
    if Counter(urls) != Counter(expected):
        errors.append(f'Sitemap differs from the published pages. Expected {sorted(expected)}, got {urls}')

    robots, _ = read('/robots.txt', live)
    rules = RobotFileParser()
    rules.parse(robots.splitlines())
    if ORIGIN + '/sitemap.xml' not in (rules.site_maps() or []):
        errors.append('robots.txt must advertise the canonical sitemap')

    missing_page, _ = read('/404.html', live)
    missing = Page(missing_page)
    ids = {'/404.html': missing.ids}
    check_privacy('/404.html', missing_page, missing, errors)
    if gate_stubs and missing.stub:
        errors.append(stub_error.format('/404.html'))

    assets = {}
    for reference, kind in missing.assets:
        target, _ = urldefrag(urljoin(ORIGIN + '/404.html', reference))
        if target.startswith(ORIGIN + '/'):
            assets.setdefault((target, kind), '/404.html')
    links = {}
    fragments = []  # (from page, link as written, target page, fragment)
    titles = Counter()
    for path in sorted(paths):
        url = ORIGIN + path
        markup, headers = read(path, live)
        page = Page(markup)
        check_privacy(path, markup, page, errors)
        # the marker is read from what is actually served (--live), so a stub left in production
        # fails even when the checkout already holds the finished page
        if gate_stubs and (page.stub or path in stubs):
            errors.append(stub_error.format(path))
        if page.canonicals != [url]:
            errors.append(f'{path} canonical: {page.canonicals}')
        if not page.title.strip() or (path not in unlisted and (page.headings != 1 or not page.description)):
            errors.append(f'{path} needs one H1, a title and a description')
        directives = ','.join(page.robots + headers).lower()
        if path in unlisted:
            if 'noindex' not in directives:
                errors.append(f'{path} is unlisted, so it must carry a noindex robots meta')
        elif any(token in directives for token in ('noindex', 'nosnippet', 'none', 'max-snippet:0')):
            errors.append(f'{path} restricts indexing or snippets: {directives}')
        for crawler in ('Googlebot', 'OAI-SearchBot', 'Bingbot'):
            if path not in unlisted and not rules.can_fetch(crawler, url):
                errors.append(f'{path} blocked for {crawler} by robots.txt')
        for reference, kind in page.assets:
            target, _ = urldefrag(urljoin(url, reference))
            if target.startswith(ORIGIN + '/'):
                assets.setdefault((target, kind), path)
        if path not in unlisted:
            titles[page.title.strip()] += 1
        ids[path] = page.ids
        links[path] = set()
        for link in page.links:
            target = urlsplit(urljoin(url, link))
            if target.netloc != urlsplit(ORIGIN).netloc:
                continue
            # /dir/index.html is the page /dir/ (GitHub Pages serves both)
            page_path = target.path.removesuffix('index.html') if target.path.endswith('/index.html') else target.path
            if page_path in paths:
                links[path].add(page_path)
            elif not (ROOT / target.path.lstrip('/')).is_file():
                errors.append(f'{path} broken internal link: {link}')
                continue
            # '#' alone and '#top' scroll to the top of any page (HTML spec)
            if (page_path in paths or page_path == '/404.html') and target.fragment and target.fragment.lower() != 'top':
                fragments.append((path, link, page_path, target.fragment))

    # a link to a spot on a page must land on that spot: the target page needs the id
    for path, link, target, fragment in fragments:
        if fragment not in ids[target] and unquote(fragment) not in ids[target]:
            errors.append(f'{path} links to {link}, but {target} has no element with id="{unquote(fragment)}"')

    with ThreadPoolExecutor(max_workers=6) as pool:
        checks = {key: pool.submit(check_asset, *key, live) for key in assets}
        for (url, kind), result in checks.items():
            try:
                result.result()
            except (OSError, ValueError) as error:
                errors.append(f'{assets[url, kind]} {kind} {url}: {error}')

    seen = set()
    queue = ['/']
    while queue:
        path = queue.pop()
        if path not in seen:
            seen.add(path)
            queue.extend(links[path] - seen)
    for path in sorted(paths - seen - unlisted):
        errors.append(f'{path} unreachable via links from home')
    for title, count in titles.items():
        if count > 1:
            errors.append(f'Repeated page title: {title}')
    if errors:
        raise ValueError('\n'.join(errors))
    counts = Counter(kind for _, kind in assets)
    if stubs:
        print(f'Note: {len(stubs)} build stubs still stand in for unbuilt pages (fails with --release): '
              + ' '.join(sorted(stubs)))
    print(f'Passed: {len(paths)} pages ({len(unlisted)} unlisted), {counts["image"]} images, '
          f'{counts["stylesheet"]} stylesheets, {counts["script"]} scripts, {counts["font"]} fonts, '
          'robots.txt and sitemap.xml.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true', help='fetch the canonical HTTPS URLs')
    parser.add_argument('--release', action='store_true',
                        help='also fail while any build stub remains (implied by --live)')
    parser.add_argument('--root', type=Path,
                        help='check this tree instead of the checkout (e.g. the Pages artifact)')
    try:
        arguments = parser.parse_args()
        if arguments.root:
            ROOT = arguments.root.resolve()
        check(arguments.live, arguments.release)
    except (OSError, ValueError, ElementTree.ParseError) as error:
        raise SystemExit(f'Search check failed: {error}')
