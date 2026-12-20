# Finpet｜一站式寵物管理平台

已完成第一階段八頁官網與第二階段平台核心功能。沿用原有 React、React Router、Vite、Flexbox／Grid、品牌配色、共用版型與 RWD，沒有重新製作網站。Logo 保留先前移除黃色圓點的版本。

## 啟動與建置

在此資料夾雙擊 `啟動Finpet.cmd`，或執行：

```sh
npm ci
npm run dev
```

網站：http://127.0.0.1:5174/ 。啟動檔使用 Windows CRLF 換行與 ASCII 指令，會沿用已啟動的 Finpet，避免重複啟動或更換連接埠。啟動網站的視窗需要保持開啟。

```sh
npm run build
npm run preview
npm test
```

`dist/` 為正式輸出，預覽網址是 http://127.0.0.1:4174/ 。不同網址或連接埠使用不同的 LocalStorage，資料不會自動同步。`npm test` 執行九項資料模型測試。

## 八頁路由

| 網址 | 頁面 | 版型 |
| --- | --- | --- |
| `/` | 首頁 | BrandLayout |
| `/features` | 功能介紹 | BrandLayout |
| `/about` | 關於 Finpet | BrandLayout |
| `/faq` | 可搜尋的 FAQ 手風琴 | BrandLayout |
| `/app/dashboard` | 寵物照護總覽與快捷操作 | PlatformLayout |
| `/app/health` | 健康量測、趨勢、歷史與筆記 | PlatformLayout |
| `/app/medical` | 完整醫療紀錄管理 | PlatformLayout |
| `/app/expenses` | 支出紀錄、分類與每月統計 | PlatformLayout |

`/app` 導向照護總覽，未知網址顯示 404。部署時需要 SPA fallback，讓直接開啟與重新整理子頁能回到 `index.html`；已保留 Netlify 的 `public/_redirects` 與 Vercel 的 `vercel.json`。尚未部署上線。

## 第二階段功能

- **總覽**：切換寵物後，基本資料、最新健康紀錄、今日回診提醒、本月支出及近期醫療紀錄同步切換。四個快捷入口可直接開啟新增寵物、健康、醫療與支出表單；另可編輯寵物基本資料。
- **健康**：體重、心率、體溫與活動時間的新增／編輯／確認刪除；四張各自的折線圖；7／14／30 天、全部歷史、自訂起訖日；歷史排序、分頁；觀察筆記新增／編輯／確認刪除。圓點支援滑鼠 Hover、鍵盤聚焦與點選顯示日期及數值。
- **醫療**：時間軸、新增／編輯／確認刪除、完整詳情 Modal、所選寵物／所有寵物、類型、日期排序與搜尋。資料包含日期、寵物、院所、原因、診療內容、醫師備註、用藥及下次回診日期。
- **支出**：新增／編輯／確認刪除、名稱／金額／日期／分類／寵物／備註；月份、寵物與分類篩選；所選月份合計、本月合計、分類圓環圖、6／12 個月折線圖與逐月統計。桌面表格、手機卡片均可操作。
- **操作體驗**：成功提示、必填與日期驗證、負數金額防止、空狀態、Modal 的 Escape／焦點循環與關閉後返回原入口。

分類為飼料與食品、醫療費用、寵物用品、美容清潔及其他支出。金額須大於零，最多兩位小數。日期保存格式統一為 `YYYY-MM-DD`，月份為 `YYYY-MM`；瀏覽器的日期輸入外觀可能依系統語言顯示。

## 統一資料與舊資料升級

`src/data/store.jsx` 的 React Context 統一保存：

```text
version: 2
activeId: 所選寵物 ID
pets: 寵物基本資料
health: 日期、寵物、體重／心率／體溫／活動量、來源
medical: 日期、寵物、類型、院所、原因、診療、備註、用藥、回診
expenses: 日期、寵物、名稱、金額、分類、備註
notes: 日期、寵物、觀察內容
```

保留第一階段的 LocalStorage key：`finpet:experience:v1`；其中 `version` 升為 2，避免換 key 造成舊資料看似消失。首次讀到有效 v1 資料時，會保留原紀錄、補齊新版欄位、轉換舊分類名稱，並將原始內容備份到 `finpet:experience:before-phase2`。已有不同備份時會另存帶時間戳的 key。

如果舊資料損壞，會顯示警告並先保留原始內容，再載入示範資料；儲存被瀏覽器限制時會顯示未能保存的提示。請勿清除網站資料，否則使用者紀錄與備份都會消失。

阿肥與麻糬各有 45 天明確標示的示範健康紀錄，只在首次使用或 v1 升級時建立。新寵物不會自動獲得量測值。沒有資料、未填的指標、已刪除的量測紀錄，均不會被自動補成健康正常。觀察筆記與量測數據分別保存。

## 元件與原始碼

- `src/App.jsx`、`components/Layouts.jsx`：原有巢狀路由、官網與平台版型。
- `components/UI.jsx`：Logo、Avatar、共用標題、Modal、表單欄位與空狀態。
- `components/RecordForms.jsx`：共用寵物／健康／醫療／支出／筆記表單、刪除確認與成功提示。
- `components/Charts.jsx`：資料驅動 SVG 趨勢圖、數值提示與分類圓環圖。
- `data/seed.js`：示範資料與基本格式。
- `data/model.js`：結構驗證、版本升級、日期／年齡、日與月資料彙整。
- `data/store.jsx`：統一資料更新與 LocalStorage。
- `pages/`：八頁；四個平台頁共用資料與表單。
- `styles.css`：保留第一階段品牌樣式；`platform.css` 僅擴充第二階段操作介面。

原有寵物照片與綠色 Logo 來自提供的 Finpet 素材，以 CSS 呈現，沒有修改原始海報與 `images/`。字型使用 Google Fonts，沒有網路時退回系統字型。

## 驗證與限制

第二階段通過九項資料模型測試與 53 組 Chrome 檢查，包含八頁在 320、390、768、1024、1440px 的顯示，以及四頁核心操作。結果在 `verification/phase2/results.json`，390px／1440px 平台截圖也在同資料夾。第一階段的驗證結果保留於 `verification/results.json`。

瀏覽器測試使用隔離的工作階段；測試寵物與紀錄不會寫入使用者平常的瀏覽器。手機測試使用瀏覽器尺寸模擬，未使用實體手機。

`scripts/verify.mjs` 可搭配 Playwright 重跑。測試環境需提供 Playwright，或用 `PLAYWRIGHT_MODULE` 指定其路徑；`FINPET_URL` 可指定網站，`CHROME_PATH` 可指定 Chrome 執行檔。一般開啟網站不需要這些測試工具。

目前沒有後端、會員、雲端同步、智慧裝置、AI 診斷、生物辨識或病歷授權分享。回診提醒僅在平台內呈現，不會發送系統通知。完整驗收對照與尚未開發項目見 `PHASE2.md`。
