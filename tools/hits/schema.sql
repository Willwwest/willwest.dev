-- One row per visit or tap on the laptop-lid landing page. No IP addresses or user agents.
CREATE TABLE IF NOT EXISTS hits (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  ts      INTEGER NOT NULL,   -- milliseconds since 1970, UTC
  page    TEXT    NOT NULL,   -- 'lid' (the /1 page); room for more stickers later
  event   TEXT    NOT NULL,   -- view | quote | vcard | site
  visitor TEXT    NOT NULL,   -- salted hash of IP + browser + UTC date; changes every day
  country TEXT,
  region  TEXT,
  city    TEXT,               -- Cloudflare's city-level guess
  device  TEXT                -- iPhone | iPad | Android | Mac | Windows | Other
);
CREATE INDEX IF NOT EXISTS hits_ts ON hits (ts);
CREATE INDEX IF NOT EXISTS hits_visitor ON hits (visitor, event);
