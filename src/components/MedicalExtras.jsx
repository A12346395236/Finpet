import { useEffect, useState } from 'react'
import { Plus, X, FileText, Image as ImageIcon, Eye, Download } from 'lucide-react'
import { Modal } from './UI'
import { Busy, useToast } from './Interactions'
import { readAttachment, demoAttachment, attachmentBlob } from '../data/files'

export const emptyMedicalExtras = () => ({ followUpDone: false, medications: [], attachments: [], vaccine: { name: '', dose: '', nextDate: '' } })
export function MedicalExtrasEditor({ value, onChange, vaccineMode, onBusyChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const notify = useToast()
  const patch = fields => onChange(previous => ({ ...previous, ...fields }))
  function updateDrug(index, field, content) { patch({ medications: value.medications.map((drug, i) => i === index ? { ...drug, [field]: content } : drug) }) }
  async function upload(event) {
    const files = [...event.target.files]; event.target.value = ''
    if (!files.length) return
    setError('')
    if (files.length + value.attachments.length > 3) { setError('每筆醫療紀錄最多保存 3 份附件。'); return }
    setBusy(true); onBusyChange(true)
    try { const attachments = await Promise.all(files.map(readAttachment)); patch({ attachments: [...value.attachments, ...attachments] }); notify('附件已加入表單，儲存紀錄後才會保存。') }
    catch (e) { setError(e.message); notify(e.message, 'error') }
    finally { setBusy(false); onBusyChange(false) }
  }
  return <>
    {vaccineMode && <fieldset className="extras-fieldset field-wide"><legend>疫苗紀錄</legend><div className="form-grid"><label className="field"><span>疫苗名稱</span><input value={value.vaccine.name} onChange={e => patch({ vaccine: { ...value.vaccine, name: e.target.value } })} maxLength="100" placeholder="請依實際紀錄填寫" /></label><label className="field"><span>劑次／批次備註</span><input value={value.vaccine.dose} onChange={e => patch({ vaccine: { ...value.vaccine, dose: e.target.value } })} maxLength="100" /></label><label className="field field-wide"><span>下次疫苗日期</span><input type="date" value={value.vaccine.nextDate} onChange={e => patch({ vaccine: { ...value.vaccine, nextDate: e.target.value } })} /></label></div></fieldset>}
    <fieldset className="extras-fieldset field-wide"><legend>用藥紀錄管理</legend><p className="form-help">填寫實際醫囑，不提供藥物或劑量建議。原有的文字用藥資訊會保留。</p>{value.medications.map((drug, i) => <div className="drug-editor" key={i}><div className="subform-title"><strong>用藥 {i + 1}</strong><button type="button" className="icon-button" aria-label={`移除用藥 ${i + 1}`} onClick={() => patch({ medications: value.medications.filter((_, index) => index !== i) })}><X size={17} /></button></div><div className="form-grid"><label className="field"><span>藥品名稱 {i + 1} *</span><input required pattern=".*\S.*" value={drug.name} onChange={e => updateDrug(i, 'name', e.target.value)} maxLength="100" /></label><label className="field"><span>劑量 {i + 1}</span><input value={drug.dosage} onChange={e => updateDrug(i, 'dosage', e.target.value)} maxLength="100" /></label><label className="field field-wide"><span>使用頻率 {i + 1}</span><input value={drug.frequency} onChange={e => updateDrug(i, 'frequency', e.target.value)} maxLength="100" /></label><label className="field"><span>開始日期 {i + 1}</span><input type="date" value={drug.startDate} onChange={e => updateDrug(i, 'startDate', e.target.value)} /></label><label className="field"><span>結束日期 {i + 1}</span><input type="date" min={drug.startDate} value={drug.endDate} onChange={e => updateDrug(i, 'endDate', e.target.value)} /></label></div></div>)}<button type="button" className="text-link" disabled={value.medications.length >= 10} onClick={() => patch({ medications: [...value.medications, { name: '', dosage: '', frequency: '', startDate: '', endDate: '' }] })}><Plus size={16} />新增一項用藥</button></fieldset>
    <fieldset className="extras-fieldset field-wide"><legend>本機示範附件</legend><p className="form-help">最多 3 份，每份上限 350 KB，支援 PNG、JPEG、WebP、PDF。只保存在目前瀏覽器，不會上傳或跨裝置同步；請使用示範檔案。</p><label className="field file-field"><span>選擇醫療附件</span><input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" multiple disabled={busy || value.attachments.length >= 3} onChange={upload} /></label>{busy && <Busy />}{error && <p className="form-error" role="alert">{error}</p>}<button type="button" className="text-link" disabled={busy || value.attachments.length >= 3} onClick={() => patch({ attachments: [...value.attachments, demoAttachment()] })}><Plus size={16} />加入示範附件</button><div className="draft-attachments">{value.attachments.map(a => <div key={a.id}><FileText size={17} /><span>{a.name}</span><button type="button" className="icon-button" aria-label={`從表單移除${a.name}`} disabled={busy} onClick={() => patch({ attachments: value.attachments.filter(item => item.id !== a.id) })}><X size={16} /></button></div>)}</div><p className="form-help">加入或移除附件後，需儲存這份表單才會生效。</p></fieldset>
  </>
}
export function AttachmentList({ attachments }) {
  const [selected, setSelected] = useState(null)
  return <section className="attachment-list"><h3>醫療附件 <small>僅本機示範</small></h3>{attachments.length ? attachments.map(a => <button className="attachment-row" key={a.id} onClick={() => setSelected(a)}>{a.mime.startsWith('image/') ? <ImageIcon size={20} /> : <FileText size={20} />}<span>{a.name}<small>{a.mime === 'application/pdf' ? 'PDF 文件' : '圖片附件'}</small></span><Eye size={18} /><span>預覽</span></button>) : <p className="form-help">尚無附件。</p>}{selected && <AttachmentViewer attachment={selected} onClose={() => setSelected(null)} />}</section>
}
function AttachmentViewer({ attachment, onClose }) {
  const [url, setUrl] = useState('')
  useEffect(() => { const objectUrl = URL.createObjectURL(attachmentBlob(attachment)); setUrl(objectUrl); return () => URL.revokeObjectURL(objectUrl) }, [attachment])
  return <Modal title="本機附件預覽" onClose={onClose}><p className="modal-description">{attachment.name} · 此附件沒有上傳到伺服器。</p>{!url ? <Busy text="正在準備本機預覽…" /> : attachment.mime.startsWith('image/') ? <img className="attachment-image" src={url} alt={attachment.name} /> : <><iframe className="attachment-pdf" src={url} title={`${attachment.name} PDF 預覽`} sandbox="allow-same-origin" /><p className="form-help">PDF 內嵌預覽依瀏覽器支援；無法顯示時可下載到本機檢視。</p></>}<div className="form-actions">{url && <a className="button button-secondary" href={url} download={attachment.name}><Download size={15} />下載附件</a>}<button className="button" onClick={onClose}>關閉預覽</button></div></Modal>
}
