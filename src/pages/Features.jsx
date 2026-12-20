import { HeartPulse, ClipboardList, Wallet, Check, Radio, Sparkles, ShieldCheck } from 'lucide-react'
import { ActionLink, CTA, PageIntro, SectionHeading } from '../components/UI'
import { HealthPreview, MedicalPreview, ExpensesPreview } from '../components/Previews'

const features = [
  { n: '01', Icon: HeartPulse, label: 'HEALTH TRACKING', title: '更了解牠，從日常開始。', text: '把心率、體溫與活動趨勢放在一起，搭配飼主的觀察筆記，留下更完整的日常。', scenario: '「最近是不是比較愛睡覺？」回顧近期趨勢與筆記，讓你的觀察有紀錄可以參考。', points: ['切換不同毛孩的健康資料', '最近 7 天與 14 天趨勢切換', '新增專屬照護觀察筆記'], path: '/app/health', Visual: HealthPreview },
  { n: '02', Icon: ClipboardList, label: 'MEDICAL RECORDS', title: '每次就醫，都是照護的足跡。', text: '依日期整理就診原因、院所、用藥與醫師備註，讓下次回診前的準備更輕鬆。', scenario: '「上次是什麼時候打疫苗？」透過分類與時間軸，快速找回需要的紀錄。', points: ['就醫與疫苗紀錄分類', '新增紀錄與查看完整詳情', '記下下次回診日期'], path: '/app/medical', Visual: MedicalPreview },
  { n: '03', Icon: Wallet, label: 'EVERYDAY EXPENSES', title: '為牠付出的心意，清楚整理。', text: '從每一餐到定期檢查，分類記錄照護花費，透過圖表看懂每個月的支出分配。', scenario: '「這個月的醫療支出比較多嗎？」切換月份與寵物，就能整理各自的日常花費。', points: ['食物、醫療、用品等分類', '月份與寵物篩選', '新增、編輯與刪除支出'], path: '/app/expenses', Visual: ExpensesPreview },
]
export default function Features() {
  return <><PageIntro eyebrow="THOUGHTFULLY DESIGNED FOR EVERYDAY CARE" title="把照護的小事，整理成安心。" description="健康、醫療與日常支出，三個面向，一個專屬毛孩的生活空間。" /><div className="container feature-details">{features.map(({ n, Icon, label, title, text, scenario, points, path, Visual }) => <section key={n} className="feature-detail" data-reveal><div className="feature-detail-copy"><span className="eyebrow"><Icon size={18} />{n} / {label}</span><h2>{title}</h2><p>{text}</p><blockquote>{scenario}</blockquote><ul className="check-list">{points.map(point => <li key={point}><Check size={17} />{point}</li>)}</ul><ActionLink to={path}>體驗這個功能</ActionLink></div><div className="feature-demo"><Visual /></div></section>)}</div><section className="future-section container section"><SectionHeading eyebrow="LOOKING A LITTLE FURTHER" title="關於未來，我們還有更多想像。" description="以下為產品願景，尚未串接或提供實際服務。" center /><div className="future-grid">{[[Radio, '智慧裝置串接', '整合穿戴裝置，減少手動整理。'], [Sparkles, '日常趨勢分析', '協助飼主留意值得關心的變化。'], [ShieldCheck, '授權資料分享', '規劃具權限控管的紀錄分享流程。']].map(([Icon, title, desc]) => <article key={title}><Icon /><span className="tag">規劃中</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section><CTA /></>
}
