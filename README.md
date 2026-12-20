# Finpet｜一站式寵物管理平台

第一階段：品牌官網與寵物管理體驗平台。使用 React、React Router、Vite 與一般 CSS 的 Flexbox、Grid、RWD；圖表使用可隨資料更新的 SVG 趨勢圖與 CSS 圓環圖。

本專案獨立建立在 `finpet` 資料夾，未修改相鄰的 Code Garden 學習網站。

## 開啟網站

在本資料夾執行：

```sh
npm ci
npm run dev
```

開啟 http://127.0.0.1:5174/ 。亦可雙擊 `啟動Finpet.cmd` 啟動；首次需要 Node.js 與可下載 npm 套件的網路。關閉終端機或按 Ctrl+C 可以停止網站。

```sh
npm run build
npm run preview
```

正式輸出在 `dist/`，預覽網址是 http://127.0.0.1:4174/ 。不同連接埠是不同的 LocalStorage 儲存空間。

## 八頁路由

| 網址 | 頁面 | 版型 |
| --- | --- | --- |
| `/` | 首頁：主視覺、痛點、功能、步驟、預覽、CTA | BrandLayout |
| `/features` | 三大功能介紹、情境與產品願景 | BrandLayout |
| `/about` | 品牌發想、理念、Logo 與發展方向 | BrandLayout |
| `/faq` | 可搜尋的八題 FAQ 手風琴 | BrandLayout |
| `/app/dashboard` | 照護總覽、成員、摘要與回診提醒 | PlatformLayout |
| `/app/health` | 寵物資料、健康趨勢與照護筆記 | PlatformLayout |
| `/app/medical` | 可搜尋及分類的醫療時間軸與詳情 | PlatformLayout |
| `/app/expenses` | 月份／寵物／類別篩選、分類圖表與明細 | PlatformLayout |

`/app` 會導向照護總覽。其他未知網址顯示 404 頁面。所有頁面使用 BrowserRouter；部署時伺服器必須將不存在的實體檔案導回 `index.html`，才能直接開啟或重新整理子頁。`public/_redirects` 提供 Netlify 的 SPA fallback，`vercel.json` 提供 Vercel 的對應設定。

## 元件與資料流

- `src/App.jsx`：八頁與巢狀版型路由。
- `src/components/Layouts.jsx`：官網導覽／頁尾、平台側欄／手機底部導覽、路由標題與捲動處理。
- `src/components/UI.jsx`：Logo、Avatar、標題、按鈕連結、寵物選單、空白狀態、表單與具 Escape／Tab 焦點處理的 Modal。
- `src/components/Charts.jsx`：資料驅動的折線圖、支出圓環與分類金額。
- `src/components/Previews.jsx`：共用平台示意畫面。
- `src/data/seed.js`：示範寵物、醫療、支出與健康趨勢，支出初始合計為 NT$3,750。
- `src/data/store.jsx`：React Context、資料格式檢查與 LocalStorage 讀寫；各頁共享寵物選擇與紀錄。
- `src/pages/`：八個獨立頁面。
- `src/styles.css`：品牌變數、兩套版型、響應式與 reduced-motion 支援。

儲存 key 為 `finpet:experience:v1`。切換寵物會更新健康、醫療與總覽；支出有獨立的全寵物篩選。新增醫療與支出後，總覽也會更新。回診提醒根據已儲存的未來回診日期顯示，沒有紀錄時不顯示假提醒。

## 已可操作

- 官網與平台的所有導覽、CTA、手機選單。
- FAQ 展開收合、關鍵字搜尋與清除搜尋。
- 新增寵物、切換寵物、跨頁與重新整理後保留資料。
- 健康圖表 7／14 天切換、新增照護筆記。
- 新增醫療紀錄、查看詳情、類型與關鍵字篩選。
- 支出新增、編輯、取消刪除與確認刪除；月份、寵物及類別篩選；合計與圖表同步。
- Modal 支援鍵盤 Escape、Tab 焦點循環與關閉後返回原操作入口。
- 無資料、無搜尋結果、儲存失敗與格式損壞提示。

## 展示與尚未串接

心率、體溫與活動量為示範資料，僅阿肥與麻糬顯示；新建立的寵物會顯示尚無量測資料。官網的預覽卡片為固定示範，管理平台的紀錄會隨操作變更。

沒有後端、會員登入、雲端同步、裝置串接、AI 診斷、生物辨識、區塊鏈／IPFS 或真正的病歷授權分享。這些僅在產品願景中介紹。回診提醒是平台內的日期列表，不會發送系統通知或電子郵件。

資料只在本瀏覽器保存，清除網站資料會失去紀錄。此版本適合用模擬資訊體驗。寵物照片及綠色 Logo 來自使用者提供的 Finpet 素材，以 CSS 裁切原圖片呈現；沒有修改原始素材資料夾。字型使用 Google Fonts，無網路時退回系統字型，不影響功能。

## 驗證

`verification/results.json` 記錄本次 Chrome 自動化檢查；`verification/` 另有 390px 與 1440px 的八頁截圖。響應式檢查包含 320、390、768、1024、1440px。所有測試使用獨立瀏覽器工作階段，沒有修改使用者實際儲存資料；手機為瀏覽器尺寸模擬，未使用實體手機。

`scripts/verify.mjs` 可透過 Playwright 重跑。需先啟動網站；測試環境安裝 Playwright，或透過 `PLAYWRIGHT_MODULE` 指定既有套件路徑。Windows 預設使用本機 Chrome，其他環境可用 `CHROME_PATH` 指定瀏覽器執行檔。`FINPET_URL` 可指定測試網址。

## 下一階段建議

先加入寵物與醫療紀錄的編輯、筆記管理、JSON／CSV 匯出入與更完整的日期／空白狀態驗證；再評估會員、雲端資料與正式授權流程。本次僅完成第一階段，未部署到網路。
