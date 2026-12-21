# Finpet｜一站式寵物管理平台

已完成第一至第四階段。延續原有 React、React Router、Vite、Flexbox／Grid、品牌配色、白色卡片與 RWD；沒有重建專案。Logo 維持移除黃色圓點的版本。

## 啟動

雙擊 `啟動Finpet.cmd`，或在本資料夾執行：

```sh
npm ci
npm run dev
```

網站：http://127.0.0.1:5174/ 。啟動視窗需保持開啟；再次執行啟動檔會沿用既有 Finpet，不會自行切換連接埠。啟動檔保留 Windows CRLF 與 ASCII 指令。

```sh
npm run build
npm run preview
npm test
```

`dist/` 為正式輸出；預覽位址是 http://127.0.0.1:4174/ 。不同網址或連接埠的 LocalStorage 不共用，資料不會自動同步。

## 路由

原有八頁及第三階段的安全概念展示頁皆保留：

| 網址 | 頁面 | 版型 |
| --- | --- | --- |
| `/` | 首頁 | BrandLayout |
| `/features` | 功能介紹 | BrandLayout |
| `/about` | 關於 Finpet | BrandLayout |
| `/faq` | 常見問題 | BrandLayout |
| `/security` | 指紋驗證概念展示 | BrandLayout |
| `/app/dashboard` | 照護總覽 | PlatformLayout |
| `/app/health` | 健康管理 | PlatformLayout |
| `/app/medical` | 醫療、疫苗與用藥管理 | PlatformLayout |
| `/app/expenses` | 支出與年度統計 | PlatformLayout |

`/app` 導向照護總覽。未知路由顯示 404；部署時需 SPA fallback，已保留 Netlify `_redirects` 與 Vercel `vercel.json`。本次未部署上線。

## 現有功能

- **寵物**：新增、編輯、上傳／移除頭像、多寵切換、刪除寵物。刪除前列出健康、醫療、支出、筆記及附件數量，需勾選確認才會刪除。其他寵物資料保留；刪除最後一隻後顯示可重新新增的空狀態，重新整理不會還原示範寵物。
- **總覽**：依所選寵物顯示基本資料、最新健康、回診提醒、本月花費與近期醫療；四個快捷新增入口。完成回診後提醒同步移除，也可重新啟用。
- **健康**：體重、心率、體溫、活動時間的 CRUD、量測備註、日期篩選、四張折線圖、歷史排序與分頁、獨立飼主筆記。體重變化使用區間內每天最後一筆體重，至少需兩個日期；不判定增減是否健康。
- **醫療**：完整紀錄 CRUD、搜尋、寵物／類型篩選、就診日期排序、詳情；疫苗、用藥及回診分類頁籤。疫苗可記名稱、劑次及下次日期；用藥可記多項名稱、劑量文字、頻率與期間。所有內容依使用者紀錄填寫，不提供用藥建議。
- **附件**：本機圖片／PDF 附件，可加入純示範附件、預覽與下載。附件隨醫療紀錄與寵物關聯刪除。PDF 內嵌顯示依瀏覽器支援，不支援時可下載到本機檢視。
- **支出**：名稱、日期、寵物、金額、分類與備註 CRUD；月／寵物／類別篩選；關鍵字搜尋；日期或金額正反排序；本月、所選月份、年度合計與每月趨勢；各類別比例及各寵物年度比較。年度統計不受月份限制，沿用類別與搜尋條件；比較圖顯示所有寵物以利比較。
- **互動**：Toast、成功與錯誤提示、Modal、刪除確認、必填／數值／日期驗證、檔案處理 Loading、真實非同步路由載入的 Skeleton、空狀態與 reduced-motion。

## 指紋頁的限制

`/security` 只是預先設定的動畫與成功／失敗狀態。可停止或重設展示；不會讀取、掃描或驗證指紋，不呼叫生物辨識 API，不建立登入權限，也不改變資料保護狀態。前往平台按鈕不需通過展示。

## 本機資料與檔案

- 使用 LocalStorage，沒有完整加密、正式資料庫、雲端備份或跨裝置同步。請使用示範資料，不要輸入真實個人醫療資訊。
- 頭像支援 PNG／JPEG／WebP，原圖上限 5 MB；在瀏覽器縮小後保存，不會傳送到伺服器。
- 每筆醫療紀錄最多 3 份附件，每份上限 350 KB，支援 PNG／JPEG／WebP／PDF。可用「加入示範附件」產生不含真實醫療資訊的測試圖片。
- 瀏覽器與應用程式都有容量限制。儲存失敗時會提示，保留舊資料，不會顯示成功並覆蓋原紀錄。檔案處理期間禁止送出表單。
- 刪除寵物會清除目前資料中的關聯紀錄與附件；先前版本升級的備份會保留，確認視窗有明確說明。清除網站資料會一併移除目前紀錄與本機備份。

## 統一資料結構與升級

沿用原 key `finpet:experience:v1`，內部 `version` 已升為 **3**。有效 v1／v2 資料自動升級，保留原紀錄並補齊新欄位；原始內容備份至 `finpet:experience:before-phase3`，如已有不同備份會另存時間戳版本。舊的第二階段備份不會被覆蓋。

```text
pets: 基本資料、avatar、photo（本機圖片 Data URL）
health: 寵物、日期、四項可空數值、來源、notes
medical: 就診、診療、用藥文字、回診與完成狀態、vaccine、medications[]、attachments[]
expenses: 寵物、日期、名稱、金額、分類、備註
notes: 獨立的飼主觀察筆記
activeId: 所選寵物；無寵物時為 null
```

阿肥與麻糬的健康資料明確標示為示範；首次使用或 v1 升級才建立。新寵物、空的 v3 資料與已刪除紀錄不會自動補出健康正常狀態。缺少的量測值保持 null。

## 檔案與元件

- `App.jsx`、`Layouts.jsx`：既有巢狀版型與導覽，加上 `/security`、寵物空狀態與非同步頁面載入。
- `RecordForms.jsx`：共用表單、頭像、基本資料、寵物刪除及關聯數量確認。
- `MedicalExtras.jsx`：疫苗、用藥、附件編輯與本機預覽。
- `Interactions.jsx`：Toast、Loading、Skeleton。
- `ExpenseInsights.jsx`：年度每月統計及各寵物比較。
- `Charts.jsx`：依資料更新的折線圖、圓環及 Hover／聚焦／點選提示。
- `data/model.js`、`store.jsx`：版本升級、驗證、統一資料操作、連帶刪除與失敗回復。
- `data/files.js`：本機檔案讀取、格式／大小限制、頭像縮小及示範附件。
- `styles.css`、`platform.css`：保留第一、二階段樣式；`advanced.css` 擴充進階功能與第四階段的共用視覺規範。

原海報與 `images/` 保留不變。字型使用 Google Fonts，無網路時退回系統字型。

## 測試

- 正式建置通過。
- `npm test`：14 項資料模型測試。
- 既有 53 組瀏覽器回歸檢查，涵蓋原八頁的五種寬度及核心操作。
- 新增 13 組進階互動檢查，涵蓋頭像、健康備註、附件、用藥／疫苗、回診、年度支出、容量失敗、驗證動畫、連帶刪除、最後一隻寵物與真實 Skeleton 狀態。
- 測試使用隔離的 Chrome，不會將測試紀錄寫入使用者日常瀏覽器。手機採瀏覽器尺寸模擬，未使用實體手機。

結果與截圖位於 `verification/phase3/`；回歸結果在其 `regression/` 子目錄。前階段報告保留於 `PHASE2.md`，第三階段驗收見 `PHASE3.md`。

瀏覽器腳本：`scripts/verify.mjs`、`scripts/verify-phase3.mjs`。需要提供 Playwright 或以 `PLAYWRIGHT_MODULE` 指定既有套件；可設定 `FINPET_URL`、`CHROME_PATH`。一般開啟網站不需這些測試工具。

## 尚未串接

後端、會員、多裝置同步、智慧裝置、真正生物辨識、正式病歷授權、系統推播及正式部署均未串接。完整技術、結構、限制與擴充方向見 [第四階段報告](PHASE4.md)。

## 第四階段作品集優化

保留品牌與既有資料管理功能，統一圓角、控制項、輔助文字及焦點樣式，移除重複覆寫宣告。手機表單單欄、按鈕至少 44px、平台底部導覽、圖表依容器寬度排列，並提供可展開數值表。加入頁面、數字、圖表與彈窗動畫及 reduced-motion 支援。

首頁新增 [獨立操作展示](http://127.0.0.1:5174/#platform-demo)：切換寵物、新增示範健康／醫療／支出、查看詳情與更新統計。它只使用元件 State，重設範例不影響平台 LocalStorage。

新增 `AnimatedValue`、`Tabs`、`PlatformShowcase`；共用 Modal 使用 Portal、背景 inert、焦點循環與返回。九頁在 1440／1200／1024／768／480／390／375px 完成檢查，並重測核心與進階功能。驗收結果、截圖和回歸報告見 `verification/phase4/`，測試腳本為 `scripts/verify-phase4.mjs`。

作品集介紹、完整資料夾結構、展示步驟、功能清單與測試限制見 [PHASE4.md](PHASE4.md)。
