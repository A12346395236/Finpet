import { useEffect, useState } from 'react'
import { Check, Pencil, Trash2, CalendarDays } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate, categories } from '../data/seed'
import { metrics, medicalTypes, latestMetric, petAge } from '../data/model'
import { Modal, Field, SubmitRow, Avatar, EmptyState } from './UI'
import { Busy, useToast } from './Interactions'
import { readAvatar } from '../data/files'
import { MedicalExtrasEditor, emptyMedicalExtras } from './MedicalExtras'

export function Feedback({ message }) { return message ? <p className="success-message" role="status"><Check size={17} />{message}</p> : null }
export function RecordActions({ label, onEdit, onDelete }) {
  return <div className="record-actions"><button className="text-link" aria-label={`編輯${label}`} onClick={onEdit}><Pencil size={14} />編輯</button><button className="text-link delete-link" aria-label={`刪除${label}`} onClick={onDelete}><Trash2 size={14} />刪除</button></div>
}
export function ConfirmDelete({ label, onClose, onConfirm }) {
  const [error, setError] = useState('')
  return <Modal title="刪除這筆紀錄？" onClose={onClose}><p>即將刪除「{label}」。刪除後無法復原，相關統計也會更新。</p>{error && <p className="form-error" role="alert">{error}</p>}<div className="form-actions"><button className="button button-secondary" onClick={onClose}>保留紀錄</button><button className="button button-danger" onClick={() => { try { onConfirm() } catch (e) { setError(e.message) } }}>確認刪除<Trash2 size={15} /></button></div></Modal>
}
export function PetProfile({ pet, health = [], onEdit, onDelete }) {
  const weight = latestMetric(health, 'weight')
  return <section className="panel health-pet-profile"><Avatar pet={pet} large /><div><span className="eyebrow">MY LITTLE COMPANION</span><h2>{pet.name}<span className="tag">{pet.species}</span></h2><p>{pet.breed} · {pet.gender} · {petAge(pet.birthday)} 歲 · {weight ? weight.weight : pet.weight} kg</p><span className="muted"><CalendarDays size={14} />生日 {pet.birthday}{weight && ` · 體重紀錄 ${weight.date}`}</span></div>{onEdit && <div className="profile-actions"><button className="button button-secondary profile-edit" onClick={onEdit}><Pencil size={14} />編輯基本資料</button>{onDelete && <button className="text-link delete-link" onClick={onDelete}><Trash2 size={14} />刪除寵物</button>}</div>}</section>
}
function FormFrame({ title, onClose, children, onSubmit, error, submitText, busy = false }) {
  const notify = useToast()
  useEffect(() => { if (error) notify(error, 'error') }, [error, notify])
  return <Modal title={title} onClose={onClose}><p className="modal-description">標示 * 的欄位為必填。日期統一使用 YYYY-MM-DD。</p><form className="form-grid" aria-busy={busy} onSubmit={event => { if (busy) event.preventDefault(); else onSubmit(event) }}>{children}{error && <p className="form-error field-wide" role="alert">{error}</p>}<SubmitRow onClose={onClose} busy={busy} text={submitText || '儲存紀錄'} /></form></Modal>
}
function PetField({ value, onChange, pets }) {
  return <Field label="對應寵物 *"><select name="petId" value={value} onChange={e => onChange(e.target.value)}>{pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
}
const cleanValues = form => Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]))

export function PetForm({ record, onClose, onSaved }) {
  const { savePet } = usePets()
  const [error, setError] = useState('')
  const [photo, setPhoto] = useState(record?.photo || '')
  const [busy, setBusy] = useState(false)
  async function uploadPhoto(event) {
    const file = event.target.files[0]; event.target.value = ''
    if (!file) return
    setBusy(true); setError('')
    try { setPhoto(await readAvatar(file)) } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  function submit(event) {
    event.preventDefault()
    try { savePet({ ...record, ...cleanValues(event.currentTarget), breed: cleanValues(event.currentTarget).breed || '未填寫', photo }, record?.id); onSaved(record?.id ? '寵物基本資料已更新。' : '新的照護空間已建立。') }
    catch (e) { setError(e.message) }
  }
  return <FormFrame title={record ? `編輯${record.name}的基本資料` : '認識新的小夥伴'} onClose={onClose} onSubmit={submit} error={error} busy={busy} submitText={record ? '儲存基本資料' : '建立照護空間'}><Field label="毛孩名字 *"><input name="name" required pattern=".*\S.*" maxLength="20" defaultValue={record?.name} placeholder="例如：小豆" /></Field><Field label="寵物種類 *"><select name="species" defaultValue={record?.species || '貓咪'}><option>貓咪</option><option>狗狗</option><option>其他</option></select></Field><Field label="生日 *"><input type="date" name="birthday" required max={localDate()} min="1980-01-01" defaultValue={record?.birthday} /></Field><Field label="性別"><select name="gender" defaultValue={record?.gender || '未知'}><option>女生</option><option>男生</option><option>未知</option></select></Field><Field label="品種"><input name="breed" maxLength="30" defaultValue={record?.breed} placeholder="可以稍後再補" /></Field><Field label="基本體重（kg） *"><input name="weight" type="number" min="0.01" step="0.01" required defaultValue={record?.weight} /></Field><div className="avatar-editor field-wide"><Avatar pet={{ ...record, name: record?.name || '新寵物', photo }} large /><div><label className="field file-field"><span>上傳寵物頭像</span><input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={uploadPhoto} /></label><p className="form-help">原圖限 5 MB，會縮小後保存在本機瀏覽器。</p>{photo && <button type="button" className="text-link" onClick={() => setPhoto('')}>移除上傳頭像</button>}{busy && <Busy text="正在處理寵物頭像…" />}</div></div></FormFrame>
}
export function HealthForm({ record, defaultPetId, onClose, onSaved }) {
  const { data, save } = usePets()
  const [petId, setPetId] = useState(record?.petId || defaultPetId || data.activeId)
  const [error, setError] = useState('')
  const pet = data.pets.find(p => p.id === petId)
  function submit(event) {
    event.preventDefault()
    const values = cleanValues(event.currentTarget)
    const numbers = Object.fromEntries(Object.keys(metrics).map(k => [k, values[k] === '' ? null : Number(values[k])]))
    if (Object.values(numbers).every(value => value === null)) { setError('請至少填寫一項健康數值。沒有量測的項目請留空。'); return }
    try { save('health', { petId, date: values.date, ...numbers, source: 'manual', notes: values.notes }, record?.id); onSaved(record?.id ? '健康紀錄已更新。' : '健康紀錄已儲存。', { petId }) }
    catch (e) { setError(e.message) }
  }
  return <FormFrame title={record ? '編輯健康紀錄' : '新增健康紀錄'} onClose={onClose} onSubmit={submit} error={error}><PetField value={petId} onChange={setPetId} pets={data.pets} /><Field label="記錄日期 *"><input name="date" type="date" required defaultValue={record?.date || localDate()} min={pet.birthday} max={localDate()} /></Field>{Object.entries(metrics).map(([key, metric]) => <Field key={key} label={`${metric.label}（${metric.unit}）`}><input name={key} type="number" min={key === 'activity' ? '0' : '.01'} step="any" defaultValue={record?.[key] ?? ''} placeholder="未量測可留空" /></Field>)}<Field label="健康紀錄備註" wide><textarea name="notes" rows="3" maxLength="1000" defaultValue={record?.notes} placeholder="量測時的情況或其他補充" /></Field><p className="form-help field-wide">至少填寫一項數值。這些紀錄不會被判定為「正常」或作為診斷。</p></FormFrame>
}
export function MedicalForm({ record, defaultPetId, onClose, onSaved }) {
  const { data, save } = usePets()
  const [petId, setPetId] = useState(record?.petId || defaultPetId || data.activeId)
  const [date, setDate] = useState(record?.date || localDate())
  const [error, setError] = useState('')
  const [type, setType] = useState(record?.type || medicalTypes[0])
  const [busy, setBusy] = useState(false)
  const [extra, setExtra] = useState(() => ({ ...emptyMedicalExtras(), followUpDone: record?.followUpDone || false, attachments: record?.attachments || [], medications: record?.medications || [], vaccine: record?.vaccine || { name: '', dose: '', nextDate: '' } }))
  const pet = data.pets.find(p => p.id === petId)
  function submit(event) {
    event.preventDefault()
    const values = cleanValues(event.currentTarget)
    if (values.nextDate && values.nextDate < date) { setError('回診日期不可早於本次就醫日期。'); return }
    try { save('medical', { ...values, petId, date, ...extra }, record?.id); onSaved(record?.id ? '醫療紀錄已更新。' : '醫療紀錄已儲存。', { petId }) }
    catch (e) { setError(e.message) }
  }
  return <FormFrame title={record ? '編輯醫療紀錄' : '新增醫療紀錄'} onClose={onClose} onSubmit={submit} error={error} busy={busy}><PetField value={petId} onChange={setPetId} pets={data.pets} /><Field label="就診日期 *"><input name="date" type="date" required value={date} onChange={e => setDate(e.target.value)} max={localDate()} min={pet.birthday} /></Field><Field label="紀錄類型 *"><select name="type" value={type} onChange={e => setType(e.target.value)}>{medicalTypes.map(t => <option key={t}>{t}</option>)}</select></Field><Field label="動物醫院名稱 *"><input name="clinic" required pattern=".*\S.*" maxLength="80" defaultValue={record?.clinic} /></Field><Field label="就醫原因 *" wide><input name="reason" required pattern=".*\S.*" maxLength="80" defaultValue={record?.reason} /></Field><Field label="診療內容" wide><textarea name="treatment" maxLength="2000" rows="3" defaultValue={record?.treatment} placeholder="記錄檢查、處置等內容" /></Field><Field label="醫師備註" wide><textarea name="notes" rows="3" maxLength="2000" defaultValue={record?.notes} /></Field><Field label="用藥資訊"><input name="medicine" maxLength="300" defaultValue={record?.medicine} /></Field><Field label="下次回診日期"><input name="nextDate" type="date" min={date} defaultValue={record?.nextDate} onChange={() => setExtra(old => ({ ...old, followUpDone: false }))} /></Field><label className="check-line field-wide"><input type="checkbox" checked={extra.followUpDone} onChange={e => setExtra(old => ({ ...old, followUpDone: e.target.checked }))} />這次回診提醒已完成</label><MedicalExtrasEditor value={extra} onChange={setExtra} vaccineMode={type === '疫苗接種' || Boolean(extra.vaccine.name)} onBusyChange={setBusy} /></FormFrame>
}
export function ExpenseForm({ record, defaultPetId, onClose, onSaved }) {
  const { data, save } = usePets()
  const [petId, setPetId] = useState(record?.petId || defaultPetId || data.activeId)
  const [error, setError] = useState('')
  const pet = data.pets.find(p => p.id === petId)
  function submit(event) {
    event.preventDefault()
    const values = cleanValues(event.currentTarget)
    try { const saved = { ...values, petId, amount: Number(values.amount) }; save('expenses', saved, record?.id); onSaved(record?.id ? '支出紀錄已更新。' : '支出紀錄已儲存。', saved) }
    catch (e) { setError(e.message) }
  }
  return <FormFrame title={record?.id ? '編輯照護支出' : '記一筆照護支出'} onClose={onClose} onSubmit={submit} error={error} submitText={record?.id ? '儲存變更' : '儲存支出'}><Field label="支出日期 *"><input name="date" type="date" required defaultValue={record?.date || localDate()} min={pet.birthday} max={localDate()} /></Field><PetField value={petId} onChange={setPetId} pets={data.pets} /><Field label="支出名稱 *" wide><input name="title" required pattern=".*\S.*" maxLength="80" defaultValue={record?.title} /></Field><Field label="支出分類 *"><select name="category" defaultValue={record?.category || categories[0]}>{categories.map(c => <option key={c}>{c}</option>)}</select></Field><Field label="金額（NT$） *"><input name="amount" type="number" required min=".01" step=".01" max="10000000" defaultValue={record?.amount} /></Field><Field label="支出備註" wide><textarea name="notes" rows="3" maxLength="1000" defaultValue={record?.notes} placeholder="例如：購買品項、付款方式等補充資訊" /></Field></FormFrame>
}
export function NoteForm({ record, defaultPetId, onClose, onSaved }) {
  const { data, save } = usePets()
  const [error, setError] = useState('')
  const petId = record?.petId || defaultPetId || data.activeId
  const pet = data.pets.find(p => p.id === petId)
  function submit(event) {
    event.preventDefault()
    const values = cleanValues(event.currentTarget)
    if (!values.text) { setError('請填寫觀察內容。'); return }
    try { save('notes', { ...values, petId }, record?.id); onSaved(record?.id ? '照護筆記已更新。' : '照護筆記已儲存。') }
    catch (e) { setError(e.message) }
  }
  return <FormFrame title={`${record ? '編輯' : '新增'}${pet.name}的照護筆記`} onClose={onClose} onSubmit={submit} error={error}><Field label="觀察日期 *" wide><input name="date" type="date" required min={pet.birthday} max={localDate()} defaultValue={record?.date || localDate()} /></Field><Field label="今天觀察到什麼？ *" wide><textarea name="text" required maxLength="1000" rows="5" defaultValue={record?.text} /></Field></FormFrame>
}

export function EmptyPets() {
  const [adding, setAdding] = useState(false)
  const notify = useToast()
  return <><div className="app-heading"><div><span className="eyebrow">A NEW LITTLE BEGINNING</span><h1>目前沒有寵物資料</h1><p>新增一位小夥伴，再開始整理健康、醫療與日常支出。</p></div></div><section className="panel"><EmptyState title="從第一位毛孩開始" description="刪除後的紀錄不會自動重建。你可以建立新的照護空間。" action={<button className="button" onClick={() => setAdding(true)}><PlusIcon />新增寵物</button>} /></section>{adding && <PetForm onClose={() => setAdding(false)} onSaved={text => { setAdding(false); notify(text) }} />}</>
}
function PlusIcon() { return <span aria-hidden="true">＋</span> }
export function DeletePetDialog({ pet, onClose }) {
  const { data, removePet } = usePets()
  const [error, setError] = useState('')
  const notify = useToast()
  const medical = data.medical.filter(r => r.petId === pet.id)
  const counts = [['健康紀錄', data.health.filter(r => r.petId === pet.id).length], ['醫療紀錄', medical.length], ['支出紀錄', data.expenses.filter(r => r.petId === pet.id).length], ['觀察筆記', data.notes.filter(r => r.petId === pet.id).length], ['醫療附件', medical.reduce((sum, r) => sum + r.attachments.length, 0)]]
  function submit(event) { event.preventDefault(); try { removePet(pet.id); notify('已刪除' + pet.name + '及其關聯紀錄。'); onClose() } catch (e) { setError(e.message) } }
  return <Modal title={'刪除' + pet.name + '？'} onClose={onClose}><p>這會一併刪除目前平台中的寵物資料、上傳頭像及以下紀錄，無法復原。</p><dl className="delete-counts">{counts.map(([label,count]) => <div key={label}><dt>{label}</dt><dd>{count} 筆</dd></div>)}</dl><p className="form-help">其他寵物的資料會保留。此操作不會清除先前的版本升級備份。</p><form onSubmit={submit}><label className="check-line"><input type="checkbox" required />我了解會一併刪除上述紀錄與附件</label>{error && <p role="alert" className="form-error">{error}</p>}<div className="form-actions"><button type="button" className="button button-secondary" onClick={onClose}>保留寵物</button><button className="button button-danger" type="submit">刪除寵物與所有紀錄</button></div></form></Modal>
}
