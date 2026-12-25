/* Android 測試員公開名單：開發者自助刊登，不審核。
   GET /list ・ POST /post ・ POST /mine（憑管理連結讀回自己的刊登）・ POST /remove ・ POST /report
   秘密值：ADMIN_KEY（總刪除碼）、SALT（把 IP 變成無法還原的代號，只用來擋洗版） */
const DAY = 864e5, TERMS = '2026-12-25', MAX_DAYS = 60, REPORT_HIDE = 5, MAX_OPEN = 300;
const REWARDS = ['trial', 'code', 'sub', 'thanks', 'wish'], REASONS = ['illegal', 'adult', 'scam', 'fake', 'reward', 'other'];
const CATS = ['game', 'learn', 'life', 'health', 'work', 'create', 'travel', 'other'];
const PKG = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/, GRP = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,62}$/;
/* 只擋最明顯的字，擋不完的靠檢舉和刪除 */
const BAD = /賭博|賭場|博弈|娛樂城|百家樂|下注|老虎機|色情|成人影片|約炮|援交|外送茶|裸聊|借貸|小額貸款|代辦貸款|保證獲利|穩賺|飆股|毒品|大麻|外掛程式|casino|gambling|porn|escort|payday loan|五星(好評)?(換|送)|好評(換|送)/i;
const ORIGINS = ['https://tools.knittinghiyori.com'];

const clean = (s, n) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/https?:\/\/\S+|www\.\S+/gi, '').trim().slice(0, n);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));

class Fail extends Error { constructor(status, code) { super(code); this.status = status; } }

function normalize(o) {
  if (!o || typeof o !== 'object') throw new Fail(400, 'bad_input');
  const r = {
    name: clean(o.name, 40), tag: clean(o.tag, 80), pkg: PKG.test(o.pkg) && o.pkg.length <= 150 ? o.pkg : '', group: GRP.test(o.group) ? o.group : '',
    rewards: Array.isArray(o.rewards) ? REWARDS.filter(k => o.rewards.includes(k)) : [],
    qty: Math.min(500, Math.max(0, parseInt(o.qty, 10) || 0)), os: clean(o.os, 20), until: '',
    cat: CATS.includes(o.cat) ? o.cat : 'other', why: clean(o.why, 100), tasks: [0, 1, 2].map(i => clean(Array.isArray(o.tasks) ? o.tasks[i] : '', 50)),
    have: Number.isInteger(o.have) ? Math.min(500, Math.max(0, o.have)) : null,
  };
  if (!r.name || !r.pkg || !r.group) throw new Fail(400, 'bad_input');
  if (BAD.test([r.name, r.tag, r.why, ...r.tasks].join(' '))) throw new Fail(422, 'banned_word');
  return r;
}
/* 招募到哪天（台灣時間當天結束）；沒填就 30 天，最長 60 天 */
function expiry(until, now) {
  const t = /^\d{4}-\d{2}-\d{2}$/.test(until || '') ? Date.parse(until + 'T23:59:59+08:00') : NaN;
  if (Number.isNaN(t)) return now + 30 * DAY;
  if (t < now) throw new Fail(400, 'past_date');
  return Math.min(t, now + MAX_DAYS * DAY);
}
const twDate = t => new Date(t + 8 * 36e5).toISOString().slice(0, 10);

async function limit(env, who, kind, max, now) {
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM hits WHERE who=? AND kind=? AND created>?').bind(who, kind, now - DAY).first();
  if (n >= max) throw new Fail(429, 'too_many');
  await env.DB.prepare('INSERT INTO hits (who,kind,created) VALUES (?,?,?)').bind(who, kind, now).run();
}

async function handle(req, env) {
  const now = Date.now(), path = new URL(req.url).pathname;
  if (req.method === 'GET' && path === '/list') {
    const { results } = await env.DB.prepare("SELECT id,data,expires FROM posts WHERE status='open' AND expires>? ORDER BY created DESC LIMIT ?").bind(now, MAX_OPEN).all();
    return { open: results.map(r => ({ ...JSON.parse(r.data), id: r.id, until: twDate(r.expires) })) };
  }
  if (req.method !== 'POST') throw new Fail(404, 'not_found');
  const raw = await req.text();
  if (raw.length > 4000) throw new Fail(413, 'too_big');
  let b; try { b = JSON.parse(raw); } catch { throw new Fail(400, 'bad_input'); }
  if (!b || typeof b !== 'object') throw new Fail(400, 'bad_input');
  if (!env.SALT || !env.ADMIN_KEY) throw new Fail(500, 'not_configured');
  const who = (await sha(env.SALT + '|' + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 32);

  if (path === '/post') {
    if (b.website) throw new Fail(400, 'bad_input'); /* 隱藏欄位，機器人才會填 */
    if (b.agree !== TERMS) throw new Fail(400, 'need_agree');
    const o = normalize(b.app), expires = expiry(b.app.until, now);
    o.upd = twDate(now); /* 人數是開發者自己填的，附上更新日 */
    await env.DB.batch([
      env.DB.prepare('DELETE FROM hits WHERE created<?').bind(now - 2 * DAY),
      env.DB.prepare("DELETE FROM posts WHERE status!='removed' AND expires<?").bind(now - 30 * DAY),
      env.DB.prepare('DELETE FROM reports WHERE post_id NOT IN (SELECT id FROM posts)'),
    ]);
    const old = await env.DB.prepare('SELECT id,key_hash,status,expires FROM posts WHERE pkg=?').bind(o.pkg).first();
    if (old && old.status === 'removed') throw new Fail(403, 'removed');
    const own = old && typeof b.key === 'string' && await sha(b.key) === old.key_hash;
    /* 管理連結弄丟的人，等舊的到期後可以重新刊登；被檢舉隱藏的不行 */
    const lapsed = old && !own && old.status === 'open' && old.expires < now;
    if (old && !lapsed) {
      if (!own) throw new Fail(409, 'exists');
      await limit(env, who, 'edit', 30, now);
      await env.DB.prepare('UPDATE posts SET data=?,terms=?,expires=? WHERE id=?').bind(JSON.stringify(o), TERMS, expires, old.id).run();
      return { id: old.id, key: b.key, until: twDate(expires), updated: true, hidden: old.status === 'hidden' };
    }
    await limit(env, who, 'post', 3, now);
    if (lapsed) await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(old.id).run();
    const id = rand(6), key = rand(12);
    try {
      await env.DB.prepare('INSERT INTO posts (id,pkg,data,key_hash,terms,created,expires) VALUES (?,?,?,?,?,?,?)').bind(id, o.pkg, JSON.stringify(o), await sha(key), TERMS, now, expires).run();
    } catch { throw new Fail(409, 'exists'); }
    return { id, key, until: twDate(expires) };
  }
  if (path === '/mine') {
    if (typeof b.id !== 'string' || typeof b.key !== 'string') throw new Fail(400, 'bad_input');
    await limit(env, who, 'mine', 60, now);
    const p = await env.DB.prepare('SELECT data,key_hash,status,expires FROM posts WHERE id=?').bind(b.id).first();
    if (!p || p.status === 'removed') throw new Fail(404, 'not_found');
    if (await sha(b.key) !== p.key_hash) throw new Fail(403, 'wrong_key');
    return { app: { ...JSON.parse(p.data), until: twDate(p.expires) }, hidden: p.status === 'hidden', expired: p.expires < now };
  }
  if (path === '/remove') {
    if (typeof b.id !== 'string' || typeof b.key !== 'string') throw new Fail(400, 'bad_input');
    await limit(env, who, 'remove', 30, now);
    const p = await env.DB.prepare('SELECT key_hash,status FROM posts WHERE id=?').bind(b.id).first(), k = await sha(b.key);
    if (!p || p.status === 'removed') throw new Fail(404, 'not_found');
    if (k === await sha(env.ADMIN_KEY)) { /* 站方刪除：留下套件名稱，擋再次刊登；介紹內容清掉 */
      await env.DB.prepare("UPDATE posts SET status='removed',data='{}' WHERE id=?").bind(b.id).run();
      return { ok: true, by: 'site' };
    }
    if (k !== p.key_hash) throw new Fail(403, 'wrong_key');
    await env.DB.batch([env.DB.prepare('DELETE FROM posts WHERE id=?').bind(b.id), env.DB.prepare('DELETE FROM reports WHERE post_id=?').bind(b.id)]);
    return { ok: true };
  }
  if (path === '/report') {
    if (typeof b.id !== 'string' || !REASONS.includes(b.reason)) throw new Fail(400, 'bad_input');
    if (!await env.DB.prepare("SELECT 1 FROM posts WHERE id=? AND status='open'").bind(b.id).first()) throw new Fail(404, 'not_found');
    await limit(env, who, 'report', 10, now);
    await env.DB.prepare('INSERT OR IGNORE INTO reports (post_id,who,reason,created) VALUES (?,?,?,?)').bind(b.id, who, b.reason, now).run();
    await env.DB.prepare("UPDATE posts SET status='hidden' WHERE id=? AND status='open' AND (SELECT COUNT(*) FROM reports WHERE post_id=?)>=?").bind(b.id, b.id, REPORT_HIDE).run();
    return { ok: true };
  }
  throw new Fail(404, 'not_found');
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '', ok = ORIGINS.includes(origin) || (env.DEV_ORIGIN && origin === env.DEV_ORIGIN);
    const h = { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', vary: 'Origin', 'cache-control': 'no-store' };
    if (ok) h['access-control-allow-origin'] = origin;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...h, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    try {
      if (req.method === 'POST' && !ok) throw new Fail(403, 'bad_origin');
      return new Response(JSON.stringify(await handle(req, env)), { headers: h });
    } catch (e) {
      if (!(e instanceof Fail)) console.error(e);
      return new Response(JSON.stringify({ error: e instanceof Fail ? e.message : 'server' }), { status: e instanceof Fail ? e.status : 500, headers: h });
    }
  },
};
