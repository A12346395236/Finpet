import { useState } from 'react'
import { Plus, ClipboardList, Search, CalendarDays, ArrowUpRight, Check } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate } from '../data/seed'
import { AppHeading, Modal, Field, SubmitRow, EmptyState } from '../components/UI'

const types = ['健康檢查', '一般門診', '疫苗接種', '其他']
export default function Medical() {
  const { data, activePet, add } = usePets()
  const [adding, setAdding] = useState(false)
  const [detail, setDetail] = useState(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('全部類型')
  const [message, setMessage] = useState('')
  const records = data.medical.filter(m => m.petId === activePet.id && (type === '全部類型' || m.type === type) && `${m.reason}${m.clinic}${m.notes}`.includes(search.trim())).sort((a, b) => b.date.localeCompare(a.date))
  function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    if (values.nextDate && values.nextDate < values.date) { form.elements.nextDate.setCustomValidity('回診日期不可早於本次就醫日期。'); form.elements.nextDate.reportValidity(); return }
    add('medical', { ...values, clinic: values.clinic.trim(), reason: values.reason.trim(), petId: activePet.id })
    setAdding(false)
    setSearch('')
    setType('全部類型')
    setMessage(`${activePet.name}的醫療紀錄已儲存。`)
  }
  return <>
    <AppHeading eyebrow="EVERY VISIT, EVERY LITTLE STEP" title="把每一次照護，好好留下。" description="就醫、疫苗與用藥紀錄，依時間整理在這裡。" action={<button className="button" onClick={() => setAdding(true)}><Plus size={18} />新增紀錄</button>} />
    {message && <p role="status" className="success-message"><Check size={17} />{message}</p>}
    <section className="medical-banner"><span><ClipboardList size={32} /></span><div><h2>{activePet.name}的照護歷程</h2><p>回顧走過的每一步，讓下一次就醫準備更從容。</p></div><span className="medical-count">{data.medical.filter(m => m.petId === activePet.id).length}<small>筆紀錄</small></span></section>
    <section className="panel"><div className="filter-bar"><label className="search-field"><Search size={19} /><span className="sr-only">搜尋醫療紀錄</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜尋就醫原因、院所或備註" /></label><label className="filter-select"><span>紀錄類型</span><select value={type} onChange={e => setType(e.target.value)}><option>全部類型</option>{types.map(t => <option key={t}>{t}</option>)}</select></label></div><div className="records-heading"><h2>就醫時間軸</h2><span className="muted" role="status">共 {records.length} 筆 · 依日期由新到舊</span></div>{records.length ? <div className="medical-timeline">{records.map(record => <article key={record.id}><div className="timeline-date"><CalendarDays size={17} /><time>{record.date}</time></div><div className="medical-record"><span className="tag">{record.type}</span><h3>{record.reason}</h3><p>{record.clinic}</p><p className="record-note">{record.notes || '尚無補充備註。'}</p><div className="medical-record-bottom"><span>{record.nextDate ? `下次回診：${record.nextDate}` : '未設定回診日期'}</span><button className="text-link" onClick={() => setDetail(record)} aria-label={`查看${record.reason}詳情`}>查看詳情<ArrowUpRight size={16} /></button></div></div></article>)}</div> : <EmptyState title={search || type !== '全部類型' ? '沒有符合條件的紀錄' : '第一筆照護足跡，從這裡開始'} description={search || type !== '全部類型' ? '試試其他關鍵字或選擇全部類型。' : '記下就醫資訊，方便之後一起回顧。'} action={search || type !== '全部類型' ? <button className="button button-secondary" onClick={() => { setSearch(''); setType('全部類型') }}>清除篩選</button> : <button className="button" onClick={() => setAdding(true)}>新增第一筆紀錄</button>} />}</section>
    {adding && <Modal title={`新增${activePet.name}的醫療紀錄`} onClose={() => setAdding(false)}><form className="form-grid" onSubmit={save}><Field label="就醫日期 *"><input name="date" type="date" required defaultValue={localDate()} max={localDate()} min={activePet.birthday} /></Field><Field label="紀錄類型 *"><select name="type">{types.map(t => <option key={t}>{t}</option>)}</select></Field><Field label="就醫院所 *" wide><input name="clinic" required pattern=".*\S.*" maxLength="80" placeholder="例如：暖暖動物醫院" /></Field><Field label="就醫原因 *" wide><input name="reason" required pattern=".*\S.*" maxLength="80" placeholder="例如：年度健康檢查" /></Field><Field label="診療備註" wide><textarea name="notes" rows="3" maxLength="2000" placeholder="記錄本次就醫重點或醫師建議" /></Field><Field label="用藥資訊"><input name="medicine" maxLength="200" placeholder="請依照實際醫囑填寫" /></Field><Field label="下次回診日期"><input name="nextDate" type="date" onChange={e => e.target.setCustomValidity('')} /></Field><SubmitRow onClose={() => setAdding(false)} /></form></Modal>}
    {detail && <Modal title="醫療紀錄詳情" onClose={() => setDetail(null)}><span className="tag">{detail.type}</span><h3 className="detail-title">{detail.reason}</h3><dl className="detail-list">{[['毛孩', data.pets.find(p => p.id === detail.petId)?.name], ['就醫日期', detail.date], ['就醫院所', detail.clinic], ['診療備註', detail.notes || '未填寫'], ['用藥資訊', detail.medicine || '未填寫'], ['下次回診', detail.nextDate || '未設定']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="form-actions"><button className="button" onClick={() => setDetail(null)}>完成查看<Check size={16} /></button></div></Modal>}
  </>
}
