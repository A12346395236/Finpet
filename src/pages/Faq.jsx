import { useState } from 'react'
import { Search, Plus, Minus, PawPrint } from 'lucide-react'
import { PageIntro, ActionLink } from '../components/UI'

const faqs = [
  ['如何新增寵物？', '進入「照護總覽」，點選「新增寵物」，填寫名字、種類、生日等基本資訊並儲存，就能建立專屬資料。新增後會自動切換到這位毛孩。'],
  ['可以管理多隻寵物嗎？', '可以。總覽會列出所有寵物；健康與醫療頁可透過上方選單切換。支出頁另外提供「所有寵物」篩選，方便查看家庭總花費。'],
  ['如何新增醫療紀錄？', '先在「醫療紀錄」頁選擇寵物，再點選「新增紀錄」。填入日期、類型、院所、就醫原因與備註後儲存，點選列表上的「查看詳情」即可回顧。'],
  ['如何查看每月支出？', '進入「支出管理」，使用月份選擇器切換時間，也可以依寵物或類別篩選。合計、圖表與明細會一起更新，沒有紀錄的月份會顯示空白狀態。'],
  ['資料如何保存？', '第一版使用 LocalStorage，資料保存在目前使用的瀏覽器與網站網址下。重新整理仍會保留；更換裝置、瀏覽器、網址、連接埠或清除網站資料後，不會自動同步。瀏覽器限制儲存時，平台會顯示提示。'],
  ['如何保護個人資料？', '此版本沒有登入、雲端上傳或正式的病歷授權服務；新增內容只保存在目前瀏覽器。體驗時請使用示範資料，避免填入個人敏感資訊。生物辨識與資料授權機制屬未來規劃，尚未實作。'],
  ['健康數據是真實量測的嗎？', '目前的心率、體溫與活動圖表都是模擬資料，用來示範介面與趨勢切換。新建立的寵物會顯示尚無量測資料；平台目前沒有連接項圈、感測器或其他智慧裝置。'],
  ['新增的紀錄可以在其他頁面看見嗎？', '可以。新增醫療與支出紀錄後，照護總覽的近期紀錄與本月合計也會更新。健康頁的照護筆記會依寵物分別保存。'],
]
export default function Faq() {
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(0)
  const filtered = faqs.map(([q, a], i) => ({ q, a, i })).filter(({ q, a }) => `${q}${a}`.includes(search.trim()))
  return <><PageIntro eyebrow="A LITTLE HELP ALONG THE WAY" title="關於 Finpet，你可能也想知道。" description="從第一筆紀錄開始，陪你熟悉每個操作。" /><section className="container faq-section"><aside className="faq-aside"><span className="eyebrow">HERE TO HELP</span><h2>照護的小問題，<br />一起慢慢解答。</h2><p>第一次使用？<br />不用註冊，也能先逛逛。</p><ActionLink>進入體驗平台</ActionLink><PawPrint size={75} aria-hidden="true" /></aside><div className="faq-content"><label className="search-field"><Search size={20} /><span className="sr-only">搜尋常見問題</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="搜尋問題，例如：新增寵物、資料保存" type="search" /></label><p className="search-count" role="status">{search ? `找到 ${filtered.length} 個相關問題` : '常見問題與使用說明'}</p><div className="accordion">{filtered.map(({ q, a, i }) => <article key={q} className={open === i ? 'faq-item expanded' : 'faq-item'}><h3><button aria-expanded={open === i} aria-controls={`faq-answer-${i}`} id={`faq-question-${i}`} onClick={() => setOpen(open === i ? null : i)}><span><small>{String(i + 1).padStart(2, '0')}</small>{q}</span>{open === i ? <Minus size={19} /> : <Plus size={19} />}</button></h3><div id={`faq-answer-${i}`} role="region" aria-labelledby={`faq-question-${i}`} hidden={open !== i}><p>{a}</p></div></article>)}</div>{!filtered.length && <div className="empty-state"><Search /><h3>還沒有找到相關問題</h3><p>試試「寵物」「醫療」或「資料」等關鍵字。</p><button className="button button-secondary" onClick={() => setSearch('')}>顯示全部問題</button></div>}</div></section></>
}
