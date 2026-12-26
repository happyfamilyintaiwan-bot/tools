# 公開名單後端

開發者自助刊登，不審核。頁面：`/android-app-testers/`（刊登、下架）、`/android-app-testers/join/`（名單、檢舉）。

## 部署（在這個資料夾）

資料庫 `app-testers` 和 `SALT` 已經設定好。

1. 在 Cloudflare 後台開一個 Turnstile 小工具，網域填 `tools.knittinghiyori.com`。公開的 Site Key 填進 `assets/tools/android-testers.js` 的 `TS_KEY`
2. `npx wrangler secret put TURNSTILE_SECRET`（同一個小工具的 Secret Key，不要放 GitHub）
3. 選用：`npx wrangler secret put NOTIFY_WEBHOOK`（Google Chat 聊天室或 Discord 的 webhook 網址，有新刊登或檢舉達標會通知）
4. `npx wrangler d1 execute app-testers --remote --file schema.sql`
5. `node test.mjs` 全過之後 `npx wrangler deploy`

沒設定 `TURNSTILE_SECRET` 時，後端會拒絕所有刊登。

## 誰可以刊登和修改

- **刊登**：先拿一組確認碼放進 Google 群組說明，後端去讀 `groups.google.com/g/<群組>/about` 確認。這只證明他管理這個群組，不證明 App 是他的。
- **修改**：刊登後拿到管理連結 `/android-app-testers/#m=<id>.<鑰匙>`。後端只存鑰匙的雜湊。
- **弄丟連結**：用同一個群組再刊登一次，確認後拿到新連結，舊的失效。

## 管理（只在自己的電腦，不走網頁）

| 指令 | 做什麼 |
|---|---|
| `node admin.mjs list` | 看公開的刊登 |
| `node admin.mjs reports` | 看檢舉和原因 |
| `node admin.mjs remove <id>` | 刪除，同一個 App 和群組都不能再刊登 |
| `node admin.mjs restore <id>` | 恢復被檢舉而隱藏的，檢舉重新計算 |
| `node admin.mjs release <id>` | 整筆刪掉，之後可以再刊登 |

## 規則

- 同一條網路一天最多 3 則（IPv6 看前 56 位元），全站一天最多 40 則，一個群組最多 5 則
- 沒填日期刊登 30 天，最長 60 天
- 5 條不同網路檢舉會自動隱藏並通知
- 改刊登約定時，`index.js` 的 `TERMS`、`android-testers.js` 的 `TERMS` 和頁面上的版本日期要一起改

兌換碼工具在 `/android-app-testers/codes/`，用 CSP 擋掉所有對外連線。不要在那頁加廣告、統計或外部字型。
