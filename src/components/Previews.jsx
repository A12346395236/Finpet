import { Heart, HeartPulse, Activity, CalendarDays, Check, PawPrint, ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar } from './UI'
import { LineChart, ExpenseChart } from './Charts'
import { healthSeries, makeSeed } from '../data/seed'

export function HealthPreview({ hero = false }) {
  const seed = makeSeed()
  return <div className={`health-preview ${hero ? 'hero-dashboard' : ''}`}><div className="preview-topline"><span><span className="tiny-logo"><PawPrint size={15} /></span>Finpet <small>照護總覽</small></span><span className="preview-status">● 示範資料</span></div><div className="preview-pet"><Avatar pet={seed.pets[0]} /><div><strong>阿肥的健康日常</strong><small>一起，把每一天照顧好。</small></div><Heart className="preview-heart" size={20} /></div><div className="preview-metrics"><div><span><HeartPulse size={15} />最新心率</span><strong>79 <small>bpm</small></strong></div><div><span><Activity size={15} />最新體溫</span><strong>38.2 <small>°C</small></strong></div></div><div className="preview-chart-label"><strong>最近 7 天的心率</strong><span>模擬趨勢</span></div><LineChart data={healthSeries('afei')} compact="preview" showData={false} /><div className="preview-bottom"><span><Check size={14} />今天，也有好好記錄</span><Link to="/app/health">查看健康<ArrowUpRight size={14} /></Link></div></div>
}
export function MedicalPreview() {
  return <div className="visual-panel medical-preview"><div className="preview-section-label"><CalendarDays size={20} /><strong>照護的每一步，都有紀錄。</strong></div>{makeSeed().medical.filter(m => m.petId === 'afei').map((m, i) => <div className="mini-timeline" key={m.id}><span className="timeline-dot" /><div><small>{m.date.replaceAll('-', '.')}</small><strong>{m.reason}</strong><p>{m.clinic}</p><span className="tag">{i === 0 ? '健康檢查' : '疫苗接種'}</span></div><Check size={18} /></div>)}<Link className="text-link" to="/app/medical">翻開牠的照護歷程<ArrowUpRight size={16} /></Link></div>
}
export function ExpensesPreview() {
  return <div className="visual-panel"><div className="preview-section-label"><PawPrint size={20} /><strong>用心照顧，也安心規劃。</strong></div><ExpenseChart expenses={makeSeed().expenses} small /><Link className="text-link" to="/app/expenses">看看每一筆日常支出<ArrowUpRight size={16} /></Link></div>
}
