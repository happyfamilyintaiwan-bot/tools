CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, pkg TEXT NOT NULL UNIQUE, grp TEXT NOT NULL, data TEXT NOT NULL, key_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',        -- open 公開／hidden 檢舉過多暫時隱藏／removed 站方刪除，不能再刊登
  terms TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS posts_open ON posts (status, expires);
CREATE INDEX IF NOT EXISTS posts_grp ON posts (grp);
CREATE TABLE IF NOT EXISTS reports (post_id TEXT NOT NULL, who TEXT NOT NULL, reason TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY (post_id, who));
CREATE TABLE IF NOT EXISTS hits (who TEXT NOT NULL, kind TEXT NOT NULL, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS hits_who ON hits (who, kind, created);
