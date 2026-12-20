import { AttachmentList } from '../components/MedicalExtras'
import { useFeedback, useToast } from '../components/Interactions'
import { useState } from 'react'
import { Plus, ClipboardList, Search, CalendarDays, ArrowUpRight } from 'lucide-react'
import { usePets } from '../data/store'
import { byDate, medicalTypes } from '../data/model'
import { AppHeading, Modal, EmptyState } from '../components/UI'
import { MedicalForm, Feedback, RecordActions, ConfirmDelete } from '../components/RecordForms'

export default function Medical() {
  const { data, activePet, selectPet, remove, save } = usePets()
  const [editing, setEditing] = useState(null)
  const [detail, setDetail] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [search, setSearch] = useState('')
  const [type, setType] = useState('all')
  const [scope, setScope] = useState('selected')
  const [mode, setMode] = useState('all')
  const notify = useToast()
  const [direction, setDirection] = useState('desc')
  const [message, setMessage] = useFeedback()
  const petName = id => data.pets.find(p => p.id === id)?.name || ''
  const scoped = data.medical.filter(m => scope === 'all' || m.petId === activePet.id)
  const hasMedicine = m => m.medications.length > 0 || Boolean(m.medicine.trim() && m.medicine.trim() !== '無')
  const modeMatch = m => mode === 'all' || (mode === 'vaccines' && (m.type === '疫苗接種' || m.vaccine.name)) || (mode === 'medications' && hasMedicine(m)) || (mode === 'reminders' && m.nextDate && !m.followUpDone)
  const records = byDate(scoped.filter(m => modeMatch(m) && (type === 'all' || m.type === type) && `${petName(m.petId)} ${m.date} ${m.clinic} ${m.reason} ${m.treatment} ${m.notes} ${m.medicine} ${m.vaccine.name} ${m.medications.map(d => d.name).join(' ')}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())), direction)
  function saved(text, record) { setEditing(null); setMessage(text); setSearch(''); setType('all'); setMode('all'); if (record?.petId) selectPet(record.petId) }
  return <>
    <AppHeading eyebrow="EVERY VISIT, EVERY LITTLE STEP" title="把每一次照護，好好留下。" description="就醫、疫苗與用藥紀錄，依時間整理在這裡。" action={<button className="button" onClick={() => setEditing({})}><Plus size={18} />新增醫療紀錄</button>} />
    <Feedback message={message} />
    <section className="medical-banner"><span><ClipboardList size={32} /></span><div><h2>{scope === 'all' ? '全部毛孩' : activePet.name}的照護歷程</h2><p>回顧走過的每一步，讓下一次就醫準備更從容。</p></div><span className="medical-count">{scoped.length}<small>筆紀錄</small></span></section>
    <div className="record-tabs" role="tablist" aria-label="醫療管理分類">{[['all','全部紀錄'],['vaccines','疫苗紀錄'],['medications','用藥紀錄'],['reminders','回診提醒']].map(([value,label]) => <button role="tab" key={value} aria-selected={mode === value} aria-controls="medical-results" onClick={() => setMode(value)}>{label}</button>)}</div>
    <section className="panel" id="medical-results" role="tabpanel" aria-label="醫療分類結果"><div className="medical-filters"><label className="search-field"><Search size={19} /><span className="sr-only">搜尋醫療紀錄</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜尋毛孩、日期、院所、診療或用藥" /></label><div className="medical-filter-selects"><label className="filter-select"><span>醫療紀錄範圍</span><select value={scope} onChange={e => setScope(e.target.value)}><option value="selected">{activePet.name}的紀錄</option><option value="all">所有寵物</option></select></label><label className="filter-select"><span>紀錄類型</span><select value={type} onChange={e => setType(e.target.value)}><option value="all">全部類型</option>{medicalTypes.map(t => <option key={t}>{t}</option>)}</select></label><label className="filter-select"><span>醫療日期排序</span><select value={direction} onChange={e => setDirection(e.target.value)}><option value="desc">日期由新到舊</option><option value="asc">日期由舊到新</option></select></label></div></div>
    <div className="records-heading"><h2>就醫時間軸</h2><span className="muted" role="status">共 {records.length} 筆 · {direction === 'desc' ? '日期由新到舊' : '日期由舊到新'}</span></div>{records.length ? <div className="medical-timeline">{records.map(record => <article key={record.id}><div className="timeline-date"><CalendarDays size={17} /><time>{record.date}</time></div><div className="medical-record"><div className="medical-record-tags"><span className="tag">{record.type}</span><span className="muted">{petName(record.petId)}</span></div><h3>{record.reason}</h3><p>{record.clinic}</p><div className="medical-extras-summary">{record.vaccine.name && <span>疫苗：{record.vaccine.name} {record.vaccine.dose}</span>}{record.medications.length > 0 && <span>用藥：{record.medications.map(d => d.name).join('、')}</span>}{record.attachments.length > 0 && <span>{record.attachments.length} 份本機附件</span>}</div><p className="record-note">{record.treatment || record.notes || '尚無診療補充內容。'}</p><div className="medical-record-bottom"><span>{record.nextDate ? `${record.followUpDone ? '回診已完成 · ' : '下次回診：'}${record.nextDate}` : '未設定回診日期'}</span><button className="text-link" onClick={() => setDetail(record)} aria-label={`查看${record.reason}詳情`}>查看詳情<ArrowUpRight size={16} /></button></div><RecordActions label={record.reason} onEdit={() => setEditing(record)} onDelete={() => setDeleting(record)} /></div></article>)}</div> : <EmptyState title={search || type !== 'all' || mode !== 'all' ? '沒有符合條件的紀錄' : '尚無醫療紀錄'} description="試試其他篩選條件，或留下第一筆就醫資訊。" action={search || type !== 'all' ? <button className="button button-secondary" onClick={() => { setSearch(''); setType('all'); setMode('all') }}>清除篩選</button> : <button className="button" onClick={() => setEditing({})}>新增第一筆紀錄</button>} />}</section>
    {editing && <MedicalForm record={editing.id ? editing : undefined} defaultPetId={activePet.id} onClose={() => setEditing(null)} onSaved={saved} />}
    {detail && <Modal title="醫療紀錄詳情" onClose={() => setDetail(null)}><span className="tag">{detail.type}</span><h3 className="detail-title">{detail.reason}</h3><dl className="detail-list">{[['寵物名稱', petName(detail.petId)], ['就診日期', detail.date], ['動物醫院', detail.clinic], ['就醫原因', detail.reason], ['診療內容', detail.treatment || '未填寫'], ['醫師備註', detail.notes || '未填寫'], ['用藥資訊', detail.medicine || '未填寫'], ['下次回診', detail.nextDate || '未設定']].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>{detail.vaccine.name && <section className="detail-extra"><h3>疫苗資訊</h3><p>{detail.vaccine.name} · {detail.vaccine.dose || '未填寫劑次'}</p><p>下次疫苗日期：{detail.vaccine.nextDate || '未設定'}</p></section>}{detail.medications.length > 0 && <section className="detail-extra"><h3>用藥紀錄</h3>{detail.medications.map((d,i) => <article className="drug-detail" key={i}><strong>{d.name}</strong><p>劑量：{d.dosage || '未填寫'} · 頻率：{d.frequency || '未填寫'}</p><p>{d.startDate || '未填寫開始日期'} — {d.endDate || '未填寫結束日期'}</p></article>)}</section>}<AttachmentList attachments={detail.attachments} />{detail.nextDate && <button className="text-link" onClick={() => { try { const next = { ...detail, followUpDone: !detail.followUpDone }; save('medical', next, detail.id); setDetail(next); setMessage(next.followUpDone ? '已完成回診提醒。' : '已重新啟用回診提醒。') } catch (e) { notify(e.message, 'error') } }}>{detail.followUpDone ? '重新啟用回診提醒' : '標記回診已完成'}</button>}<div className="form-actions"><button className="button button-secondary" onClick={() => { setDetail(null); setEditing(detail) }}>編輯紀錄</button><button className="button" onClick={() => setDetail(null)}>完成查看</button></div></Modal>}
    {deleting && <ConfirmDelete label={`${petName(deleting.petId)} · ${deleting.reason}`} onClose={() => setDeleting(null)} onConfirm={() => { remove('medical', deleting.id); setDeleting(null); setMessage('醫療紀錄已刪除，總覽提醒也已更新。') }} />}
  </>
}
