import AnimatedValue from '../components/AnimatedValue'
import { DeletePetDialog, EmptyPets } from '../components/RecordForms'
import { useFeedback } from '../components/Interactions'
import { useEffect, useState } from 'react'
import { HeartPulse, Thermometer, Activity, Plus, NotebookPen, Scale } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate } from '../data/seed'
import { byDate, dailySeries, daysBefore, metrics, isDate, weightChange } from '../data/model'
import { AppHeading, Notice, EmptyState, TextLink } from '../components/UI'
import { HealthForm, NoteForm, PetForm, Feedback, PetProfile, RecordActions, ConfirmDelete } from '../components/RecordForms'
import { LineChart } from '../components/Charts'

function HealthContent() {
  const { data, activePet, selectPet, remove } = usePets()
  const [range, setRange] = useState('7')
  const [from, setFrom] = useState(daysBefore(29))
  const [to, setTo] = useState(localDate())
  const [direction, setDirection] = useState('desc')
  const [dialog, setDialog] = useState(null)
  const [deletePet, setDeletePet] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useFeedback()
  const [page, setPage] = useState(1)
  const health = data.health.filter(h => h.petId === activePet.id)
  const start = range === 'all' ? '' : range === 'custom' ? from : daysBefore(Number(range) - 1)
  const end = range === 'custom' ? to : localDate()
  const invalidRange = range === 'custom' && (!isDate(from) || !isDate(to) || from > to)
  const records = invalidRange ? [] : byDate(health.filter(h => (!start || h.date >= start) && h.date <= end), direction)
  const series = dailySeries(records)
  const change = weightChange(records)
  const notes = byDate(data.notes.filter(n => n.petId === activePet.id))
  const pages = Math.max(1, Math.ceil(records.length / 10))
  const safePage = Math.min(page, pages)
  useEffect(() => setPage(1), [activePet.id, range, from, to, direction])
  function saved(text, record) { setDialog(null); setMessage(text); if (record?.petId) { selectPet(record.petId); setRange('all'); setPage(1) } }
  function setPreset(value) { setRange(value); if (value === 'custom') { setFrom(activePet.birthday > daysBefore(29) ? activePet.birthday : daysBefore(29)); setTo(localDate()) } }
  const iconFor = { weight: Scale, heart: HeartPulse, temp: Thermometer, activity: Activity }
  return <>
    <AppHeading eyebrow="HEALTH & EVERYDAY WELLBEING" title="看見牠，每一天的變化。" description="把數據與觀察放在一起，慢慢了解毛孩的日常。" action={<button className="button" onClick={() => setDialog({ kind: 'health' })}><Plus size={17} />新增健康紀錄</button>} />
    <Feedback message={message} />
    <PetProfile pet={activePet} health={health} onEdit={() => setDialog({ kind: 'pet' })} onDelete={() => setDeletePet(true)} />
    <Notice>示範與手動記錄僅供照護整理，不作為醫療診斷。未量測的項目會保持空白，不會自行判定「健康正常」。</Notice>
    <div className="health-toolbar"><h2>健康趨勢<span className="muted">{range === 'all' ? '全部歷史紀錄' : `${start} — ${end}`}</span></h2><label className="filter-select range-select"><span>健康日期範圍</span><select value={range} onChange={e => setPreset(e.target.value)}><option value="7">最近 7 天</option><option value="14">最近 14 天</option><option value="30">最近 30 天</option><option value="all">全部歷史</option><option value="custom">自訂日期</option></select></label></div>
    {range === 'custom' && <div className="panel date-range-fields"><label className="filter-select"><span>健康開始日期</span><input type="date" value={from} onChange={e => setFrom(e.target.value)} max={to || localDate()} /></label><label className="filter-select"><span>健康結束日期</span><input type="date" value={to} onChange={e => setTo(e.target.value)} min={from} max={localDate()} /></label>{invalidRange && <p className="form-error" role="alert">請填寫有效日期，開始日期不可晚於結束日期。</p>}</div>}
    <section className="panel weight-change"><div className="panel-heading"><div><h2>體重變化統計</h2><p>依所選日期內每天最後一筆體重計算，不判定增減是否健康。</p></div></div>{change ? <div className="weight-change-grid"><div><span>起始體重 · {change.first.date}</span><strong>{change.first.weight} kg</strong></div><div><span>最近體重 · {change.last.date}</span><strong>{change.last.weight} kg</strong></div><div><span>區間變化</span><strong>{change.delta > 0 ? '+' : ''}{change.delta} kg <small>（{change.percent > 0 ? '+' : ''}{change.percent}%）</small></strong></div></div> : <p className="form-help">尚無足夠資料，需要至少兩個日期的體重紀錄。</p>}</section>
    <section className="stats-grid health-stats">{Object.entries(metrics).map(([key, metric]) => {
      const values = records.map(r => r[key]).filter(Number.isFinite)
      const value = values.length ? (values.reduce((s, v) => s + v, 0) / values.length).toFixed(key === 'heart' || key === 'activity' ? 0 : 2).replace(/\.00$/, '') : null
      const Icon = iconFor[key]
      return <article className="stat-card" key={key}><span className="stat-icon"><Icon size={22} /></span><div><span>區間平均{metric.label}</span><strong className={value === null ? 'no-value' : ''}><AnimatedValue value={value === null ? '尚無資料' : value} /><small>{value !== null && `${metric.unit} · `}{values.length} 筆數據</small></strong></div></article>
    })}</section>
    {records.length ? <div className="health-charts">{Object.entries(metrics).map(([key, metric]) => { const Icon = iconFor[key]; return <section className="panel" key={key}><div className="panel-heading"><h2><Icon size={19} />{metric.label}趨勢</h2><span className="muted">{metric.unit}</span></div><LineChart data={series} field={key} /><p className="chart-help">滑鼠移至圓點、鍵盤聚焦或點選圓點，查看日期與數值。</p></section> })}</div> : <section className="panel"><EmptyState title="尚無資料" description={health.length ? '此日期範圍內沒有健康紀錄，試試全部歷史。' : '還沒有健康量測紀錄。量測後可新增數據，也可以先留下照護筆記。'} action={<button className="button button-secondary" onClick={() => setDialog({ kind: 'health' })}>新增健康紀錄</button>} /></section>}
    <section className="panel"><div className="panel-heading"><div><h2>健康紀錄明細</h2><p>依所選日期範圍顯示，沒有量測的欄位保留空白。</p></div><label className="filter-select compact-filter"><span>健康日期排序</span><select value={direction} onChange={e => setDirection(e.target.value)}><option value="desc">日期由新到舊</option><option value="asc">日期由舊到新</option></select></label></div>{records.length ? <><div className="health-history">{records.slice((safePage - 1) * 10, safePage * 10).map(record => <article key={record.id} className="health-history-card"><div className="history-card-top"><time>{record.date}</time><span className="tag">{record.source === 'demo' ? '示範資料' : '手動記錄'}</span></div><dl>{Object.entries(metrics).map(([key, metric]) => <div key={key}><dt>{metric.label}</dt><dd>{record[key] === null ? '尚無資料' : `${record[key]} ${metric.unit}`}</dd></div>)}</dl><p className="health-history-note">{record.notes || '沒有補充備註'}</p><RecordActions label={`${record.date}健康紀錄`} onEdit={() => setDialog({ kind: 'health', record })} onDelete={() => setDeleting({ collection: 'health', record, label: `${record.date} 健康紀錄` })} /></article>)}</div><div className="pagination"><span role="status">共 {records.length} 筆 · 第 {safePage} / {pages} 頁</span><div><button disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>上一頁</button><button disabled={safePage === pages} onClick={() => setPage(safePage + 1)}>下一頁</button></div></div></> : <p className="chart-empty">尚無資料</p>}</section>
    <section className="panel"><div className="panel-heading"><div><h2><NotebookPen size={19} />飼主觀察筆記</h2><p>{activePet.name}的全部日常觀察，共 {notes.length} 則。</p></div><button className="text-link" onClick={() => setDialog({ kind: 'note' })}><Plus size={15} />新增照護筆記</button></div>{notes.length ? <div className="notes-grid">{notes.map(note => <article className="note-card" key={note.id}><time>{note.date}</time><p>{note.text}</p><RecordActions label={`${note.date}照護筆記`} onEdit={() => setDialog({ kind: 'note', record: note })} onDelete={() => setDeleting({ collection: 'notes', record: note, label: note.text.slice(0, 35) })} /></article>)}</div> : <EmptyState title="還沒有觀察筆記" description="記下飲食、精神或玩耍的小變化。" />}</section><div className="health-bottom-link"><TextLink to="/app/medical">查看{activePet.name}的醫療紀錄</TextLink></div>
    {deletePet && <DeletePetDialog pet={activePet} onClose={() => setDeletePet(false)} />}
    {dialog?.kind === 'health' && <HealthForm record={dialog.record} defaultPetId={activePet.id} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog?.kind === 'note' && <NoteForm record={dialog.record} defaultPetId={activePet.id} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog?.kind === 'pet' && <PetForm record={activePet} onClose={() => setDialog(null)} onSaved={saved} />}
    {deleting && <ConfirmDelete label={deleting.label} onClose={() => setDeleting(null)} onConfirm={() => { remove(deleting.collection, deleting.record.id); setDeleting(null); setMessage('紀錄已刪除，統計已更新。') }} />}
  </>
}

export default function Health() { const { activePet } = usePets(); return activePet ? <HealthContent key={activePet.id} /> : <EmptyPets /> }
