# Lid scan counter

Counts visits to **https://willwest.dev/1**, the page the QR code on the laptop lid opens, and taps
on its buttons. It runs as a Cloudflare Worker on `hits.willwest.dev` and stores one row per event
in a D1 (SQLite) database. The DNS for willwest.dev is already on Cloudflare, so nothing else is
needed. It runs on the Workers free plan.

- `/1` (the `1.html` file at the site root, served by GitHub Pages) loads a 1x1 image from
  `https://hits.willwest.dev/v.gif?p=lid`. That counts the visit, and it works without JavaScript.
- `assets/lid/lid.js` sends `lid quote`, `lid vcard` or `lid site` when someone taps a button.
- If the counter is down, the page still works. Only the count is lost.

Each row holds the time, the event, Cloudflare's city-level location, the device family, and a
visitor tag. The tag is a salted hash of IP + browser + UTC date. It changes every day, so it can
tell a reload from a second person but cannot follow anyone. No IP address, user agent or cookie is
stored.

## Deploy (once)

```sh
cd tools/hits
npx wrangler login                                    # opens the browser; approve once
npx wrangler d1 create willwest-hits                  # copy database_id into wrangler.toml
npx wrangler d1 execute willwest-hits --remote --file=schema.sql
openssl rand -hex 24 | npx wrangler secret put STATS_KEY   # the password for the dashboard
openssl rand -hex 24 | npx wrangler secret put SALT        # for the visitor tag
npx wrangler deploy                                   # also creates the hits.willwest.dev DNS record
```

Print the STATS_KEY once with `openssl rand -hex 24` and save it in a password manager before you
pipe it in, or set a new one later with the same command.

## Read the numbers

- Dashboard: `https://hits.willwest.dev/stats?k=STATS_KEY` (bookmark it on your phone). It shows
  scans today, in the last 7 days and all time; quote taps and the share of scans that tapped; a
  30-day chart; time of day; day of week; city; device; and the latest 60 events. All times are
  in America/Phoenix.
- Every row: `https://hits.willwest.dev/stats.csv?k=STATS_KEY`.
- "A person" is one visitor tag on one day, so someone who scans on Monday and again on Friday
  counts twice.

## Optional: a phone alert on every scan

```sh
npx wrangler secret put NTFY_TOPIC    # a long random name, e.g. willwest-lid-<random>
```

Install the ntfy app (ntfy.sh) and subscribe to the same topic name. You get "Someone just scanned
your laptop (iPhone, Tempe, Arizona)" the first time each visitor opens the page that day, and
another alert when someone taps "Get a fixed quote". Anyone who knows the topic name can read those
alerts, so make it long and random. To turn alerts off, run `npx wrangler secret delete NTFY_TOPIC`.

## Test locally

```sh
npx wrangler d1 execute willwest-hits --local --file=schema.sql
npx wrangler dev --local --var STATS_KEY:test --var SALT:test --var ALLOWED_ORIGIN:http://localhost:8099
# in another shell, from the repo root: python3 -m http.server 8099, then open
# http://localhost:8099/1.html. The page calls hits.willwest.dev, so route that host to
# localhost:8787 (Playwright route or a hosts entry) to see rows arrive at /stats?k=test
```
