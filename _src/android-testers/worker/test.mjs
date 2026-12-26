// 後端自動檢查：node test.mjs（用 Node 內建 SQLite 模擬 D1，Google 群組和真人驗證都是假的，不連網路）
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import assert from 'node:assert/strict'; import w, { network } from './index.js';
let db, env, sent, waits; const groups = {};
const st = (q, a = []) => ({ bind: (...x) => st(q, x), first: async () => db.prepare(q).get(...a) ?? null, all: async () => ({ results: db.prepare(q).all(...a) }), run: async () => ({ meta: db.prepare(q).run(...a) }) });
const fresh = () => { db = new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')); sent = []; waits = []; env = { DB: { prepare: q => st(q), batch: async l => { for (const s of l) await s.run(); } }, SALT: 's', TURNSTILE_SECRET: 't', NOTIFY_WEBHOOK: 'https://chat.test/hook' }; };
globalThis.fetch = async (u, o) => {
  u = String(u);
  if (u.includes('siteverify')) { const r = JSON.parse(o.body).response; return Response.json({ success: r !== 'bot', hostname: r === 'other-site' ? 'evil.com' : 'tools.knittinghiyori.com' }); }
  if (u.startsWith('https://chat.test')) { sent.push(JSON.parse(o.body)); return new Response(); }
  const m = /^https:\/\/groups\.google\.com\/g\/([^/]+)\/about$/.exec(u); assert.ok(m, '不該連到 ' + u); assert.equal(o.redirect, 'manual');
  return groups[m[1]] === undefined ? new Response(null, { status: 302 }) : new Response('<html>' + groups[m[1]] + '</html>');
};
const O = 'https://tools.knittinghiyori.com', T = '2026-12-26';
const call = async (p, body, ip = '1.1.1.1', origin = O) => { const r = await w.fetch(new Request('https://x' + p, { method: body ? 'POST' : 'GET', headers: { Origin: origin, 'CF-Connecting-IP': ip }, body: body && JSON.stringify(body) }), env, { waitUntil: p => waits.push(p) }); return [r.status, await r.json()]; };
const app = (n, x = {}) => ({ name: 'App' + n, tag: '介紹 http://x.com', pkg: 'com.t.a' + n, group: 'g' + n, rewards: ['code', 'evil'], qty: 20, ...x });
/* 照正常流程：拿碼、放進群組說明、刊登 */
const post = async (a, ip, x = {}) => { const [, s] = await call('/start', { group: a.group, key: x.key }, ip); if (GRP(a.group)) groups[a.group.toLowerCase()] = '說明 ' + s.code; return call('/post', { agree: T, app: a, human: 'ok', key: s.key || '0'.repeat(24), ...x }, ip); };
const GRP = g => typeof g === 'string' && /^[a-z0-9-]+$/i.test(g);
const list = async () => (await call('/list'))[1].open, v6 = i => '2001:db8:1:12ab:' + i.toString(16) + '::1';
let n = 0; const t = async (name, f) => { fresh(); await f(); n++; console.log('✓', name); };

await t('沒同意約定不能刊登', async () => assert.deepEqual(await post(app(1), '1.1.1.1', { agree: '' }), [400, { error: 'need_agree' }]));
await t('刊登後馬上出現，網址和不明欄位被拿掉，並通知站方', async () => { const [s, a] = await post(app(1)); assert.equal(s, 200); const [x] = await list(); assert.equal(x.tag, '介紹'); assert.deepEqual(x.rewards, ['code']); assert.ok(!('key_hash' in x) && !JSON.stringify(x).includes(a.key)); await Promise.all(waits); assert.match(sent[0].text, /com\.t\.a1/); });
await t('冒名：管不動群組就不能刊登', async () => {
  groups.victim = '別人的群組'; const [, s] = await call('/start', { group: 'victim' });
  assert.deepEqual(await call('/post', { agree: T, app: app(1, { group: 'victim' }), human: 'ok', key: s.key }), [422, { error: 'group_code' }]);
  assert.deepEqual(await call('/post', { agree: T, app: app(1, { group: 'nope' }), human: 'ok', key: s.key }), [422, { error: 'group_private' }]); });
await t('冒名：看到別人說明裡的確認碼也沒用', async () => { const [, s] = await call('/start', { group: 'g1' }); groups.g1 = s.code; assert.deepEqual(await call('/post', { agree: T, app: app(1), human: 'ok', key: 'a'.repeat(24) }), [422, { error: 'group_code' }]); });
await t('機器人和別的網站的真人驗證都不收', async () => { for (const human of ['bot', 'other-site', undefined]) assert.equal((await post(app(1), '1.1.1.1', { human }))[1].error, 'need_human'); });
await t('洗版：同一條 IPv6 網路換 100 個位址，還是只能 3 則', async () => { let ok = 0; for (let i = 0; i < 100; i++) if ((await post(app(i), v6(i)))[0] === 200) ok++; assert.equal(ok, 3); });
await t('洗版：換很多條網路，全站一天最多 40 則；一個群組最多 5 則', async () => { let ok = 0; for (let i = 0; i < 60; i++) if ((await post(app(i), '10.1.' + i + '.1'))[0] === 200) ok++; assert.equal(ok, 40); fresh(); ok = 0; for (let i = 0; i < 8; i++) if ((await post(app(i, { group: 'one' }), '10.2.' + i + '.1'))[0] === 200) ok++; assert.equal(ok, 5); });
await t('洗版：同時送 8 則也只收 3 則', async () => { const r = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(i => post(app(i)))); assert.equal(r.filter(x => x[0] === 200).length, 3); });
await t('檢舉：同一條網路只算一次，5 條網路才隱藏並通知', async () => { const [, r] = await post(app(1)), rep = ip => call('/report', { id: r.id, reason: 'scam' }, ip); for (let i = 0; i < 9; i++) await rep(v6(i)); for (const i of [1, 2, 3]) await rep('10.0.0.' + i); assert.equal((await list()).length, 1); await rep('10.0.0.4'); assert.equal((await list()).length, 0); await Promise.all(waits); assert.match(sent.at(-1).text, /隱藏/); });
await t('修改要有鑰匙，別人改不了', async () => { const [, a] = await post(app(1)), ed = key => call('/post', { agree: T, id: a.id, key, app: app(1, { name: '新名' }) }, '2.2.2.2'); assert.deepEqual(await ed('b'.repeat(24)), [403, { error: 'wrong_key' }]); assert.equal((await ed(a.key))[1].updated, true); assert.equal((await list())[0].name, '新名'); });
await t('改套件名稱還是同一則；不能改成別人的', async () => { const [, a] = await post(app(1)); await post(app(2)); const ed = p => call('/post', { agree: T, id: a.id, key: a.key, app: app(1, { pkg: p }) }); assert.equal((await ed('com.t.renamed'))[0], 200); assert.deepEqual((await list()).map(x => x.pkg).sort(), ['com.t.a2', 'com.t.renamed']); assert.equal((await ed('com.t.a2'))[1].error, 'exists'); });
await t('修改時換群組要重新確認', async () => { const [, a] = await post(app(1)); groups.other = ''; assert.equal((await call('/post', { agree: T, id: a.id, key: a.key, app: app(1, { group: 'other' }) }))[1].error, 'group_code'); const [, s] = await call('/start', { group: 'other', key: a.key }); groups.other = s.code; assert.equal((await call('/post', { agree: T, id: a.id, key: a.key, app: app(1, { group: 'other' }) }))[0], 200); });
await t('管理連結弄丟：同一個群組的管理員可以拿回，舊鑰匙失效；別的群組不行', async () => { const [, a] = await post(app(1)); const [s, b] = await post(app(1), '3.3.3.3'); assert.equal(s, 200); assert.equal(b.id, a.id); assert.equal((await call('/mine', { id: a.id, key: a.key }))[1].error, 'wrong_key'); assert.equal((await post(app(1, { group: 'thief' }), '4.4.4.4'))[1].error, 'exists'); });
await t('到期後別人可以重新刊登同名套件', async () => { const [, a] = await post(app(1)); db.prepare('UPDATE posts SET expires=? WHERE id=?').run(Date.now() - 1000, a.id); assert.equal((await post(app(1, { group: 'newown' }), '4.4.4.4'))[0], 200); assert.equal((await list()).length, 1); });
await t('違禁字拆開寫、夾帶網址都擋下，正常介紹不誤擋', async () => { for (const x of ['線上娛樂城', '賭 博 平台', '娛.樂.城', '加 賴 投資老師', 'ｃａｓｉｎｏ']) assert.equal((await post(app(1, { tag: x })))[1].error, 'banned_word', x); for (const x of ['evil.com 點我', 't.me/abc']) assert.equal((await post(app(1, { tag: x })))[1].error, 'has_link', x); let i = 0; for (const x of ['聽一個音，說出它的名字', 'Android 7.0 以上，每天 3 分鐘', '支援 Node.js 筆記', '一次買斷,no ads']) assert.equal((await post(app(++i, { tag: x }), '9.9.9.' + i))[0], 200, x); });
await t('壞套件名稱、過期日期擋下；最長 60 天', async () => { assert.equal((await post(app(2, { pkg: 'bad"><' })))[0], 400); assert.equal((await post(app(2, { until: '2020-01-01' })))[0], 400); const [, r] = await post(app(3, { until: '2099-01-01' })); assert.ok(Date.parse(r.until) < Date.now() + 61 * 864e5); });
await t('新欄位有整理：分類、故事、任務、人數', async () => { await post(app(30, { cat: 'evil', why: '因為 https://x.com 想學', tasks: ['一', 5, '三', '四'], have: 8 })); const [x] = await list(); assert.deepEqual([x.cat, x.why, x.tasks, x.have], ['other', '因為  想學', ['一', '', '三'], 8]); });
await t('別的網站不能代發', async () => assert.equal((await call('/post', { agree: T, app: app(4) }, '4.4.4.4', 'https://evil.com'))[0], 403));
await t('鑰匙錯不能刪，對了才刪；網頁沒有總刪除碼', async () => { const [, a] = await post(app(1)); env.ADMIN_KEY = '1234'; for (const k of ['x', '1234']) assert.equal((await call('/remove', { id: a.id, key: k }))[0], 403); assert.equal((await call('/remove', { id: a.id, key: a.key }))[0], 200); assert.equal((await list()).length, 0); });
await t('站方刪除後，同套件或同群組都不能再刊登', async () => { const [, r] = await post(app(1)); db.prepare("UPDATE posts SET status='removed',data='{}' WHERE id=?").run(r.id); assert.equal((await post(app(1), '7.7.7.7'))[1].error, 'removed'); assert.equal((await post(app(9, { group: 'g1' }), '7.7.7.7'))[1].error, 'removed'); assert.equal((await call('/mine', { id: r.id, key: r.key }))[0], 404); });
await t('沒設定真人驗證就全部拒收', async () => { delete env.TURNSTILE_SECRET; assert.equal((await post(app(1)))[1].error, 'not_configured'); });
await t('資料庫沒有存網路位址或鑰匙原文', async () => { const [, a] = await post(app(1), '9.9.9.9'); const d = JSON.stringify(['posts', 'reports', 'hits'].map(x => db.prepare('SELECT * FROM ' + x).all())); assert.ok(!d.includes('9.9.9.9') && !d.includes(a.key)); });
await t('網路位址歸類正確', async () => { assert.equal(network('2001:db8:1:12ab::1'), network('2001:0db8:1:12ff:1:2:3:4')); assert.notEqual(network('2001:db8:1:1200::1'), network('2001:db8:1:1300::1')); assert.equal(network('::ffff:1.2.3.4'), '1.2.3.4'); assert.equal(network('2001:db8::1'), '20010db8000000'); });
console.log(n, '項全過');
