import { useState } from 'react'
import { HeartPulse, Thermometer, Activity, Plus, CalendarDays, NotebookPen, Check } from 'lucide-react'
import { usePets } from '../data/store'
import { healthSeries, localDate } from '../data/seed'
import { AppHeading, Avatar, Notice, Modal, Field, SubmitRow, EmptyState, TextLink } from '../components/UI'
import { LineChart } from '../components/Charts'

export default function Health() {
  const { data, activePet, add } = usePets()
  const [range, setRange] = useState(7)
  const [adding, setAdding] = useState(false)
  const [saved, setSaved] = useState(false)
  const demo = ['afei', 'mochi'].includes(activePet.id)
  const series = healthSeries(activePet.id, range)
  const avg = field => series.reduce((s, d) => s + d[field], 0) / series.length
  const notes = data.notes.filter(n => n.petId === activePet.id).sort((a, b) => b.date.localeCompare(a.date))
  const age = Math.max(0, Math.floor((new Date() - new Date(`${activePet.birthday}T00:00:00`)) / (365.2425 * 86400000)))
  function saveNote(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.currentTarget))
    if (!values.text.trim()) return
    add('notes', { ...values, text: values.text.trim(), petId: activePet.id })
    setAdding(false)
    setSaved(true)
  }
  return <>
    <AppHeading eyebrow="HEALTH & EVERYDAY WELLBEING" title="看見牠，每一天的變化。" description="把數據與觀察放在一起，慢慢了解毛孩的日常。" action={<button className="button" onClick={() => setAdding(true)}><Plus size={17} />新增照護筆記</button>} />
    {saved && <p className="success-message" role="status"><Check size={17} />照護筆記已儲存。</p>}
    <section className="panel health-pet-profile"><Avatar pet={activePet} large /><div><span className="eyebrow">MY LITTLE COMPANION</span><h2>{activePet.name}<span className="tag">{activePet.species}</span></h2><p>{activePet.breed} · {activePet.gender} · {age} 歲 · {activePet.weight} kg</p><span className="muted"><CalendarDays size={14} />生日 {activePet.birthday}</span></div><span className={`profile-status ${demo ? '' : 'neutral'}`}>{demo ? '● 模擬數據展示' : '○ 尚無量測資料'}</span></section>
    <Notice>圖表使用模擬資料，尚未連接智慧裝置；健康資訊供介面展示，不提供診斷。</Notice>
    <div className="health-toolbar"><h2>健康趨勢<span className="muted">{series[0].date} — {series.at(-1).date}</span></h2><div className="segmented" aria-label="趨勢日期範圍">{[7, 14].map(days => <button key={days} aria-pressed={range === days} className={range === days ? 'active' : ''} onClick={() => setRange(days)}>最近 {days} 天</button>)}</div></div>
    <section className="stats-grid">{[[HeartPulse, '平均心率', demo ? avg('heart').toFixed(0) : '—', 'bpm'], [Thermometer, '平均體溫', demo ? avg('temp').toFixed(1) : '—', '°C'], [Activity, '每日活動', demo ? avg('activity').toFixed(0) : '—', '分鐘']].map(([Icon, title, value, unit]) => <article key={title} className="stat-card"><span className="stat-icon"><Icon size={23} /></span><div><span>{title}</span><strong>{value}<small>{unit} · {demo ? '模擬平均' : '尚無資料'}</small></strong></div></article>)}</section>
    {demo ? <><div className="health-charts"><section className="panel"><div className="panel-heading"><h2><HeartPulse size={19} />心率趨勢</h2><span className="muted">bpm</span></div><LineChart data={series} /></section><section className="panel"><div className="panel-heading"><h2><Thermometer size={19} />體溫趨勢</h2><span className="muted">°C</span></div><LineChart data={series} field="temp" color="#c09a36" unit="°C" /></section></div><section className="panel activity-panel"><div className="panel-heading"><div><h2><Activity size={19} />每天動一動</h2><p>每日模擬活動時間（分鐘）</p></div></div><div className="activity-bars" role="img" aria-label={`模擬活動紀錄：${series.map(d => `${d.label} ${d.activity} 分鐘`).join('，')}`}>{series.map(day => <div key={day.date}><span>{day.activity}</span><i style={{ height: `${day.activity / 45 * 100}px` }} /><small>{day.label}</small></div>)}</div></section></> : <section className="panel"><EmptyState title="還沒有健康量測資料" description="目前尚未提供裝置串接。你可以先用照護筆記，記錄食慾、精神與活動觀察。" action={<button className="button button-secondary" onClick={() => setAdding(true)}>留下第一則觀察</button>} /></section>}
    <section className="panel"><div className="panel-heading"><div><h2><NotebookPen size={19} />照護筆記</h2><p>數字之外，也留下你觀察到的小事。</p></div><span className="muted">{notes.length} 則紀錄</span></div>{notes.length ? <div className="notes-grid">{notes.map(note => <article className="note-card" key={note.id}><time>{note.date}</time><p>{note.text}</p></article>)}</div> : <EmptyState title="今天的牠，過得怎麼樣？" description="記下飲食、精神或玩耍的小變化。" />}</section><div className="health-bottom-link"><TextLink to="/app/medical">查看{activePet.name}的醫療紀錄</TextLink></div>
    {adding && <Modal title={`留下${activePet.name}的照護筆記`} onClose={() => setAdding(false)}><form className="form-grid" onSubmit={saveNote}><Field label="觀察日期 *" wide><input name="date" type="date" required defaultValue={localDate()} max={localDate()} min={activePet.birthday} /></Field><Field label="今天觀察到什麼？ *" wide><textarea name="text" onInput={e => e.target.setCustomValidity(e.target.value.trim() ? "" : "請填寫觀察內容。")} required maxLength="1000" rows="5" placeholder="例如：今天食慾不錯，下午一起玩了十分鐘。" /></Field><SubmitRow onClose={() => setAdding(false)} /></form></Modal>}
  </>
}
