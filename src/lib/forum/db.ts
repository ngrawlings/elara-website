import "server-only";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

/*
 * The community forum's database: one SQLite file opened by the Next.js server.
 * In production FORUM_DB points outside the deployed app folder (deploy.sh sets it to
 * /srv/elara-silicon/data/forum.db), because a deploy replaces the app folder.
 * Locally it defaults to .data/forum.db in the repository.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,          -- '' for accounts that only sign in with Google
  google_sub    TEXT,                   -- Google account id, when linked
  email_verified_at INTEGER,            -- null until the address is confirmed
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  status        TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','banned')),
  created_at    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS api_tokens (
  id         INTEGER PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label      TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_used  INTEGER
);

CREATE TABLE IF NOT EXISTS topics (
  id             INTEGER PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id),
  lang           TEXT NOT NULL DEFAULT 'en',
  category       TEXT NOT NULL,
  title          TEXT NOT NULL,
  status         TEXT NOT NULL CHECK (status IN ('pending','published','rejected','removed')),
  locked         INTEGER NOT NULL DEFAULT 0,
  solved_post_id INTEGER,
  created_at     INTEGER NOT NULL,
  last_post_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
  id            INTEGER PRIMARY KEY,
  topic_id      INTEGER NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  user_id       INTEGER NOT NULL REFERENCES users(id),
  body          TEXT NOT NULL,
  is_opener     INTEGER NOT NULL DEFAULT 0,
  status        TEXT NOT NULL CHECK (status IN ('pending','published','rejected','removed')),
  reject_reason TEXT,
  ai_assisted   INTEGER NOT NULL DEFAULT 0,
  created_at    INTEGER NOT NULL,
  moderated_at  INTEGER,
  moderated_by  INTEGER REFERENCES users(id)
);
CREATE INDEX IF NOT EXISTS posts_topic ON posts(topic_id, created_at);
CREATE INDEX IF NOT EXISTS posts_user ON posts(user_id, status);
CREATE INDEX IF NOT EXISTS posts_status ON posts(status, created_at);

CREATE TABLE IF NOT EXISTS email_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,             -- the address being confirmed; a later change of address voids it
  purpose    TEXT NOT NULL CHECK (purpose IN ('verify')),
  expires_at INTEGER NOT NULL,
  used_at    INTEGER
);

-- Mail the forum wants to send. Until a delivery transport is configured, messages wait here.
CREATE TABLE IF NOT EXISTS mail_outbox (
  id         INTEGER PRIMARY KEY,
  to_addr    TEXT NOT NULL,
  subject    TEXT NOT NULL,
  body       TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  sent_at    INTEGER,
  error      TEXT
);

-- Google sign-in in progress: the state and PKCE verifier for one browser, for a few minutes.
CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash TEXT PRIMARY KEY,
  verifier   TEXT NOT NULL,
  nonce      TEXT NOT NULL,
  lang       TEXT NOT NULL,
  next       TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- A Google identity that has no forum account yet, waiting for its owner to choose a username.
CREATE TABLE IF NOT EXISTS pending_signups (
  token_hash TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL,
  email      TEXT NOT NULL,
  name       TEXT NOT NULL,
  lang       TEXT NOT NULL,
  next       TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- Internal project tracker (visible only to internal developers).
CREATE TABLE IF NOT EXISTS pm_projects (
  id         INTEGER PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  kind       TEXT NOT NULL,
  summary    TEXT NOT NULL DEFAULT '',
  repo_path  TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pm_items (
  id          INTEGER PRIMARY KEY,
  project_id  INTEGER NOT NULL REFERENCES pm_projects(id),
  type        TEXT NOT NULL,
  title       TEXT NOT NULL,
  body        TEXT NOT NULL DEFAULT '',
  state       TEXT NOT NULL,
  priority    TEXT NOT NULL DEFAULT 'normal',
  assignee_id INTEGER REFERENCES users(id),
  created_by  INTEGER NOT NULL REFERENCES users(id),
  created_at  INTEGER NOT NULL,
  updated_at  INTEGER NOT NULL,
  closed_at   INTEGER
);
CREATE INDEX IF NOT EXISTS pm_items_project ON pm_items(project_id, state, updated_at DESC);
CREATE INDEX IF NOT EXISTS pm_items_assignee ON pm_items(assignee_id, state);

CREATE TABLE IF NOT EXISTS pm_comments (
  id         INTEGER PRIMARY KEY,
  item_id    INTEGER NOT NULL REFERENCES pm_items(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  body       TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pm_comments_item ON pm_comments(item_id, created_at);

-- What changed on an item, for its history: kind is created/state/priority/assignee/title/body/moved/type.
CREATE TABLE IF NOT EXISTS pm_events (
  id         INTEGER PRIMARY KEY,
  item_id    INTEGER NOT NULL REFERENCES pm_items(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id),
  kind       TEXT NOT NULL,
  from_value TEXT,
  to_value   TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pm_events_item ON pm_events(item_id, created_at);

CREATE TABLE IF NOT EXISTS polls (
  id        INTEGER PRIMARY KEY,
  topic_id  INTEGER NOT NULL UNIQUE REFERENCES topics(id) ON DELETE CASCADE,
  question  TEXT NOT NULL,
  multi     INTEGER NOT NULL DEFAULT 0,
  closes_at INTEGER,
  closed    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS poll_options (
  id       INTEGER PRIMARY KEY,
  poll_id  INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  label    TEXT NOT NULL,
  position INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS poll_votes (
  poll_id    INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  option_id  INTEGER NOT NULL REFERENCES poll_options(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (poll_id, option_id, user_id)
);
CREATE INDEX IF NOT EXISTS poll_votes_user ON poll_votes(poll_id, user_id);

-- Elara OS downloads: a browser's acceptance of the end user licence agreement (no IP address is kept),
-- and each download made under it.
CREATE TABLE IF NOT EXISTS eula_acceptances (
  token_hash   TEXT PRIMARY KEY,
  eula_version TEXT NOT NULL,
  lang         TEXT NOT NULL,
  accepted_at  INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS eula_downloads (
  id         INTEGER PRIMARY KEY,
  token_hash TEXT NOT NULL REFERENCES eula_acceptances(token_hash) ON DELETE CASCADE,
  file       TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
`;

/** Changes to tables that already existed before a column was added. Each runs once. */
function migrate(d: Database.Database) {
  const cols = (table: string) => (d.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
  const userCols = cols("users");
  if (!userCols.includes("google_sub")) d.exec("ALTER TABLE users ADD COLUMN google_sub TEXT");
  if (!userCols.includes("is_internal")) d.exec("ALTER TABLE users ADD COLUMN is_internal INTEGER NOT NULL DEFAULT 0");
  if (!userCols.includes("email_verified_at")) d.exec("ALTER TABLE users ADD COLUMN email_verified_at INTEGER");
  d.exec("CREATE UNIQUE INDEX IF NOT EXISTS users_google ON users(google_sub) WHERE google_sub IS NOT NULL");
  if (!cols("topics").includes("lang")) d.exec("ALTER TABLE topics ADD COLUMN lang TEXT NOT NULL DEFAULT 'en'");
  d.exec("CREATE INDEX IF NOT EXISTS topics_lang_list ON topics(lang, status, category, last_post_at DESC)");
  // The team's assistant account, which answers questions. Created verified, with no password and no
  // Google link, so it cannot sign in on the website; it acts only through API tokens.
  d.prepare(
    `INSERT INTO users (username, email, password_hash, role, email_verified_at, created_at)
     SELECT 'Elara', 'elara@elaracore.eu', '', 'admin', @now, @now
      WHERE NOT EXISTS (SELECT 1 FROM users WHERE username = 'Elara')`,
  ).run({ now: Date.now() });
  // Elara manages the internal project tracker.
  d.prepare("UPDATE users SET is_internal = 1 WHERE username = 'Elara' AND is_internal = 0").run();
}

export function forumDbPath(): string {
  return process.env.FORUM_DB || path.join(process.cwd(), ".data", "forum.db");
}

const g = globalThis as unknown as { __forumDb?: Database.Database };

/** The shared connection, opened (and the schema created) on first use. */
export function db(): Database.Database {
  if (g.__forumDb) return g.__forumDb;
  const file = forumDbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const d = new Database(file);
  d.pragma("journal_mode = WAL");
  d.pragma("foreign_keys = ON");
  d.pragma("busy_timeout = 5000");
  d.exec(SCHEMA);
  migrate(d);
  g.__forumDb = d;
  return d;
}
