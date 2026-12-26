/* Android 測試員公開名單：開發者自助刊登，不審核。
   GET /list ・ POST /start（拿確認碼）・ POST /post ・ POST /mine（憑管理連結讀回自己的刊登）・ POST /remove ・ POST /report
   秘密值：SALT（算確認碼，也把網路位址變成無法直接看出原址的代號）、TURNSTILE_SECRET（真人驗證）、NOTIFY_WEBHOOK（選用，通知網址）
   站方管理不走網頁，用同資料夾的 admin.mjs */
const DAY = 864e5, TERMS = '2026-12-26', MAX_DAYS = 60, REPORT_HIDE = 5, MAX_OPEN = 300, PER_DAY = 40, PER_GROUP = 5;
const REWARDS = ['trial', 'code', 'sub', 'thanks', 'wish'], REASONS = ['illegal', 'adult', 'scam', 'fake', 'reward', 'other'];
const CATS = ['game', 'learn', 'life', 'health', 'work', 'create', 'travel', 'other'];
const PKG = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/, GRP = /^[A-Za-z0-9][A-Za-z0-9._+-]{0,62}$/, KEY = /^[0-9a-f]{24}$/;
/* 只擋最明顯的字，擋不完的靠檢舉和刪除 */
const BAD = /賭博|賭場|博弈|娛樂城|百家樂|下注|老虎機|色情|成人影片|約炮|援交|外送茶|裸聊|借貸|小額貸款|代辦貸款|保證獲利|穩賺|飆股|毒品|大麻|外掛程式|加賴|加line|casino|gambling|porn|escort|payday loan|五星(好評)?(換|送)|好評(換|送)/i;
/* 沒有 http 開頭的網址也不收：測試員只該走群組和 Google Play 的連結 */
const LINK = /[a-z0-9-]\.(com|net|org|me|io|co|cc|tw|cn|xyz|top|vip|app|link|info|shop|site|online|club|gl|ly)(?![a-z])/i;
const ORIGINS = ['https://tools.knittinghiyori.com'];

const clean = (s, n) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/https?:\/\/\S+|www\.\S+/gi, '').trim().slice(0, n);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));

class Fail extends Error { constructor(status, code) { super(code); this.status = status; } }

function normalize(o) {
  if (!o || typeof o !== 'object') throw new Fail(400, 'bad_input');
  const r = {
    name: clean(o.name, 40), tag: clean(o.tag, 80), pkg: PKG.test(o.pkg) && o.pkg.length <= 150 ? o.pkg : '', group: GRP.test(o.group) ? o.group.toLowerCase() : '',
    rewards: Array.isArray(o.rewards) ? REWARDS.filter(k => o.rewards.includes(k)) : [],
    qty: Math.min(500, Math.max(0, parseInt(o.qty, 10) || 0)), os: clean(o.os, 20), until: '',
    cat: CATS.includes(o.cat) ? o.cat : 'other', why: clean(o.why, 100), tasks: [0, 1, 2].map(i => clean(Array.isArray(o.tasks) ? o.tasks[i] : '', 50)),
    have: Number.isInteger(o.have) ? Math.min(500, Math.max(0, o.have)) : null,
  };
  if (!r.name || !r.pkg || !r.group) throw new Fail(400, 'bad_input');
  const text = [r.name, r.tag, r.why, r.os, ...r.tasks].join(' ').normalize('NFKC');
  /* 「賭 博」「娛.樂.城」這種拆開寫的也要擋 */
  if (BAD.test(text) || BAD.test(text.replace(/[^\p{L}\p{N}]/gu, ''))) throw new Fail(422, 'banned_word');
  if (LINK.test(text)) throw new Fail(422, 'has_link');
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

/* 計數和寫入放在同一句，同時送很多次也不會超過 */
async function limit(env, who, kind, max, now, code = 'too_many') {
  const r = await env.DB.prepare('INSERT INTO hits (who,kind,created) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM hits WHERE who=? AND kind=? AND created>?)<?').bind(who, kind, now, who, kind, now - DAY, max).run();
  if (!r.meta.changes) throw new Fail(429, code);
}

/* IPv6 一條網路有非常多位址，只看前 56 位元，整條網路算同一個來源 */
export function network(ip) {
  if (!ip.includes(':') || /\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip.replace(/^.*:/, '');
  const [a, b] = ip.toLowerCase().split('::').map(x => x ? x.split(':') : []);
  const g = b ? [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b] : a;
  return g.slice(0, 4).map(x => x.padStart(4, '0')).join('').slice(0, 14);
}

const proof = async (env, key, group) => 'hiyori-' + (await sha([env.SALT, 'group', key, group.toLowerCase()].join('|'))).slice(0, 12);
/* 確認刊登的人管得動這個群組：群組說明只有管理員能改。網址固定，不跟著轉址走 */
async function checkGroup(env, key, group) {
  const code = await proof(env, key, group);
  let r; try { r = await fetch(`https://groups.google.com/g/${encodeURIComponent(group)}/about`, { redirect: 'manual', headers: { 'accept-language': 'en' }, signal: AbortSignal.timeout(8000) }); } catch { throw new Fail(503, 'group_busy'); }
  if (r.status === 429 || r.status >= 500) throw new Fail(503, 'group_busy');
  if (r.status !== 200) throw new Fail(422, 'group_private');
  if (!(await r.text()).includes(code)) throw new Fail(422, 'group_code');
}
/* Cloudflare Turnstile 真人驗證 */
async function human(env, token) {
  if (typeof token !== 'string' || !token || token.length > 2048) throw new Fail(400, 'need_human');
  let j; try { j = await (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }), signal: AbortSignal.timeout(8000) })).json(); } catch { throw new Fail(503, 'group_busy'); }
  if (!j.success || (!env.DEV_ORIGIN && j.hostname !== 'tools.knittinghiyori.com')) throw new Fail(403, 'need_human');
}
/* 通知只放套件名稱和代號，不放使用者寫的文字；失敗不影響刊登 */
function notify(env, ctx, text) {
  if (!env.NOTIFY_WEBHOOK) return;
  const body = env.NOTIFY_WEBHOOK.includes('discord.com') ? { content: text } : { text };
  ctx.waitUntil(fetch(env.NOTIFY_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {}));
}

async function handle(req, env, ctx) {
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
  if (!env.SALT || !env.TURNSTILE_SECRET) throw new Fail(500, 'not_configured');
  const who = (await sha(env.SALT + '|' + network(req.headers.get('CF-Connecting-IP') || ''))).slice(0, 32);

  if (path === '/start') { /* 發一組確認碼，請對方放進 Google 群組說明。碼由鑰匙和群組算出來，不用存 */
    if (!GRP.test(b.group)) throw new Fail(400, 'bad_input');
    const key = KEY.test(b.key) ? b.key : rand(12);
    return { key, code: await proof(env, key, b.group) };
  }
  if (path === '/post') {
    if (b.website) throw new Fail(400, 'bad_input'); /* 隱藏欄位，機器人才會填 */
    if (b.agree !== TERMS) throw new Fail(400, 'need_agree');
    if (!KEY.test(b.key)) throw new Fail(400, 'bad_input');
    const o = normalize(b.app), expires = expiry(b.app.until, now), hash = await sha(b.key);
    o.upd = twDate(now); /* 人數是開發者自己填的，附上更新日 */
    await env.DB.batch([
      env.DB.prepare('DELETE FROM hits WHERE created<?').bind(now - 2 * DAY),
      env.DB.prepare("DELETE FROM posts WHERE status!='removed' AND expires<?").bind(now - 30 * DAY),
      env.DB.prepare('DELETE FROM reports WHERE post_id NOT IN (SELECT id FROM posts)'),
    ]);
    if (await env.DB.prepare("SELECT 1 FROM posts WHERE status='removed' AND (pkg=? OR grp=?)").bind(o.pkg, o.group).first()) throw new Fail(403, 'removed');
    const same = await env.DB.prepare('SELECT id,key_hash,status,expires,grp FROM posts WHERE pkg=?').bind(o.pkg).first();
    const data = JSON.stringify(o);

    if (b.id) { /* 修改：認鑰匙。換套件名稱也是改同一則，換群組要重新確認 */
      const me = await env.DB.prepare("SELECT id,key_hash,status,grp FROM posts WHERE id=? AND status!='removed'").bind(String(b.id)).first();
      if (!me) throw new Fail(404, 'not_found');
      if (hash !== me.key_hash) throw new Fail(403, 'wrong_key');
      if (same && same.id !== me.id) throw new Fail(409, 'exists');
      await limit(env, who, 'edit', 30, now);
      if (o.group !== me.grp) await checkGroup(env, b.key, o.group);
      await env.DB.prepare('UPDATE posts SET pkg=?,grp=?,data=?,terms=?,expires=? WHERE id=?').bind(o.pkg, o.group, data, TERMS, expires, me.id).run();
      return { id: me.id, key: b.key, until: twDate(expires), updated: true, hidden: me.status === 'hidden' };
    }

    await human(env, b.human);
    await limit(env, who, 'try', 20, now);
    await checkGroup(env, b.key, o.group);
    /* 同一個群組的管理員回來，就是本人（例如管理連結弄丟）：換一把新鑰匙 */
    if (same && same.grp === o.group) {
      await limit(env, who, 'edit', 30, now);
      await env.DB.prepare('UPDATE posts SET key_hash=?,data=?,terms=?,expires=? WHERE id=?').bind(hash, data, TERMS, expires, same.id).run();
      return { id: same.id, key: b.key, until: twDate(expires), updated: true, hidden: same.status === 'hidden' };
    }
    if (same && !(same.status === 'open' && same.expires < now)) throw new Fail(409, 'exists');
    const { n } = await env.DB.prepare("SELECT COUNT(*) AS n FROM posts WHERE grp=? AND expires>?").bind(o.group, now).first();
    if (n >= PER_GROUP) throw new Fail(429, 'too_many');
    await limit(env, who, 'post', 3, now);
    await limit(env, '*', 'post', PER_DAY, now, 'full');
    if (same) await env.DB.prepare('DELETE FROM posts WHERE id=?').bind(same.id).run();
    const id = rand(6);
    try {
      await env.DB.prepare('INSERT INTO posts (id,pkg,grp,data,key_hash,terms,created,expires) VALUES (?,?,?,?,?,?,?,?)').bind(id, o.pkg, o.group, data, hash, TERMS, now, expires).run();
    } catch { throw new Fail(409, 'exists'); }
    notify(env, ctx, `新刊登：${o.pkg}（id ${id}）`);
    return { id, key: b.key, until: twDate(expires) };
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
    if (k !== p.key_hash) throw new Fail(403, 'wrong_key');
    await env.DB.batch([env.DB.prepare('DELETE FROM posts WHERE id=?').bind(b.id), env.DB.prepare('DELETE FROM reports WHERE post_id=?').bind(b.id)]);
    return { ok: true };
  }
  if (path === '/report') {
    if (typeof b.id !== 'string' || !REASONS.includes(b.reason)) throw new Fail(400, 'bad_input');
    if (!await env.DB.prepare("SELECT 1 FROM posts WHERE id=? AND status='open'").bind(b.id).first()) throw new Fail(404, 'not_found');
    await limit(env, who, 'report', 10, now);
    await env.DB.prepare('INSERT OR IGNORE INTO reports (post_id,who,reason,created) VALUES (?,?,?,?)').bind(b.id, who, b.reason, now).run();
    const h = await env.DB.prepare("UPDATE posts SET status='hidden' WHERE id=? AND status='open' AND (SELECT COUNT(*) FROM reports WHERE post_id=?)>=?").bind(b.id, b.id, REPORT_HIDE).run();
    if (h.meta.changes) notify(env, ctx, `檢舉達 ${REPORT_HIDE} 個來源，已暫時隱藏：id ${b.id}。請用 admin.mjs 查看`);
    return { ok: true };
  }
  throw new Fail(404, 'not_found');
}

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('Origin') || '', ok = ORIGINS.includes(origin) || (env.DEV_ORIGIN && origin === env.DEV_ORIGIN);
    const h = { 'content-type': 'application/json; charset=utf-8', 'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex', vary: 'Origin', 'cache-control': 'no-store' };
    if (ok) h['access-control-allow-origin'] = origin;
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...h, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    try {
      if (req.method === 'POST' && !ok) throw new Fail(403, 'bad_origin');
      return new Response(JSON.stringify(await handle(req, env, ctx)), { headers: h });
    } catch (e) {
      if (!(e instanceof Fail)) console.error(e);
      return new Response(JSON.stringify({ error: e instanceof Fail ? e.message : 'server' }), { status: e instanceof Fail ? e.status : 500, headers: h });
    }
  },
};
