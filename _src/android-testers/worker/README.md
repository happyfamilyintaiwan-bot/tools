# 公開名單後端

開發者自助刊登，不審核。頁面：`/android-app-testers/`（刊登、下架）、`/android-app-testers/join/`（名單、檢舉）。

## 第一次部署（在這個資料夾）

1. `npx wrangler d1 create app-testers`，把 `database_id` 填進 `wrangler.toml`
2. `npx wrangler d1 execute app-testers --remote --file schema.sql`
3. `npx wrangler secret put SALT`（隨機長字串）
4. `npx wrangler secret put ADMIN_KEY`（總刪除碼，至少 24 個隨機字元，存進密碼管理器，不要放 GitHub）
5. `npx wrangler deploy`

## 誰可以修改

刊登成功會拿到專屬管理連結 `/android-app-testers/#m=<id>.<鑰匙>`，拿著連結的人才能改或下架。後端只存鑰匙的雜湊，沒辦法幫人找回連結。
弄丟的人：等舊的到期後重新刊登；急的話先確認是本人（例如請他改 Google 群組的說明文字），再 `DELETE FROM posts WHERE id='<id>'`，讓他重新刊登。

## 管理

- **刪掉任何一則**：測試員頁 → 卡片下方「檢舉或刪除」→ 填總刪除碼。刪掉後同一個套件名稱不能再刊登。
- **看檢舉**：`npx wrangler d1 execute app-testers --remote --command "SELECT p.pkg,p.status,r.reason,COUNT(*) n FROM reports r JOIN posts p ON p.id=r.post_id GROUP BY p.id,r.reason"`
- **恢復被誤檢舉而隱藏的**：先 `DELETE FROM reports WHERE post_id='<id>'`，再 `UPDATE posts SET status='open' WHERE id='<id>'`

規則：一個 App 一則；同一個網路一天最多刊登 3 則；沒填日期刊登 30 天，最長 60 天；5 個不同來源檢舉會自動隱藏。
改刊登約定時，`index.js` 的 `TERMS`、`android-testers.js` 的 `TERMS` 和頁面上的版本日期要一起改。
