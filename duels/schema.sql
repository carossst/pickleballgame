CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  name TEXT NOT NULL,
  questions TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 5),
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS owner_time ON challenges(owner, created);
CREATE INDEX IF NOT EXISTS expiry ON challenges(created);
CREATE TABLE IF NOT EXISTS replies (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  challenge TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  player TEXT NOT NULL,
  name TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score BETWEEN 0 AND 5),
  played INTEGER NOT NULL,
  UNIQUE (challenge, player)
);
CREATE INDEX IF NOT EXISTS player_time ON replies(player, played);
CREATE TABLE IF NOT EXISTS duel_push (
  owner TEXT PRIMARY KEY,
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  lang TEXT NOT NULL CHECK (lang IN ('fr','en')),
  renewed INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS push_renewed ON duel_push(renewed);
