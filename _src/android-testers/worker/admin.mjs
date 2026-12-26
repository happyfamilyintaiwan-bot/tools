// 站方管理（只在自己的電腦跑，靠 wrangler 登入的 Cloudflare 帳號，不需要另外的密碼）
//   node admin.mjs list            目前公開的刊登
//   node admin.mjs reports         被檢舉的刊登和原因
//   node admin.mjs remove <id>     刪除，同一個 App 和群組都不能再刊登
//   node admin.mjs restore <id>    恢復被檢舉而隱藏的，檢舉重新計算
//   node admin.mjs release <id>    整筆刪掉，之後可以再刊登（刪錯、讓本人重來）
import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const [cmd, id = '', ...rest] = process.argv.slice(2), local = process.env.TESTERS_LOCAL; // 測試用：本機資料庫資料夾
const need = () => { if (!/^[0-9a-f]{12}$/.test(id)) { console.error('要給 12 碼的 id，先跑 list 或 reports 看'); process.exit(1); } return id; };
const SQL = {
  list: () => "SELECT id,pkg,grp,json_extract(data,'$.name') AS name,datetime(created/1000,'unixepoch','+8 hours') AS created,datetime(expires/1000,'unixepoch','+8 hours') AS expires FROM posts WHERE status='open' ORDER BY posts.created DESC",
  reports: () => "SELECT p.id,p.pkg,p.status,json_extract(p.data,'$.name') AS name,r.reason,COUNT(*) AS n FROM reports r JOIN posts p ON p.id=r.post_id GROUP BY p.id,r.reason ORDER BY p.status,n DESC",
  remove: () => `UPDATE posts SET status='removed',data='{}' WHERE id='${need()}'`,
  restore: () => `DELETE FROM reports WHERE post_id='${need()}'; UPDATE posts SET status='open' WHERE id='${id}' AND status='hidden'`,
  release: () => `DELETE FROM reports WHERE post_id='${need()}'; DELETE FROM posts WHERE id='${id}'`,
};
if (!Object.hasOwn(SQL, cmd ?? '') || rest.length) { console.error('用法：node admin.mjs list｜reports｜remove <id>｜restore <id>｜release <id>'); process.exit(1); }
const run = q => { try { return JSON.parse(execFileSync(process.env.WRANGLER || 'npx', [...(process.env.WRANGLER ? [] : ['wrangler']), 'd1', 'execute', 'app-testers', ...(local ? ['--local', '--persist-to', local] : ['--remote']), '--json', '--yes', '--command', q], { cwd: path.dirname(fileURLToPath(import.meta.url)), encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })); } catch (e) { console.error('資料庫指令失敗：' + (e.stdout || e.message)); process.exit(1); } };
const q = SQL[cmd]();
if (cmd === 'list' || cmd === 'reports') { const r = run(q)[0].results; r.length ? console.table(r) : console.log('沒有資料'); }
else {
  const [p] = run(`SELECT id,pkg,status FROM posts WHERE id='${id}'`)[0].results;
  if (!p) { console.error('找不到這個 id'); process.exit(1); }
  run(q); console.log({ remove: '已刪除', restore: '已恢復', release: '已整筆刪掉' }[cmd] + '：' + p.pkg);
}
