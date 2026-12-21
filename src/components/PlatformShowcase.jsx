import { useId, useState } from 'react'
import { HeartPulse, ClipboardList, Wallet, Plus, RotateCcw, ArrowUpRight } from 'lucide-react'
import { makeSeed, localDate, categories, money } from '../data/seed'
import { byDate, dailySeries, daysBefore, sumExpenses } from '../data/model'
import { Avatar, Field, Modal, SubmitRow, TextLink } from './UI'
import { LineChart, ExpenseChart } from './Charts'
import { useToast } from './Interactions'
import AnimatedValue from './AnimatedValue'
import Tabs from './Tabs'

const tabs = [{ value: 'health', label: '健康圖表' }, { value: 'medical', label: '醫療紀錄' }, { value: 'expenses', label: '支出統計' }]
export default function PlatformShowcase() {
  const [demo, setDemo] = useState(makeSeed)
  const [petId, setPetId] = useState('afei')
  const [tab, setTab] = useState('health')
  const [dialog, setDialog] = useState(null)
  const [error, setError] = useState('')
  const notify = useToast()
  const id = useId()
  const pet = demo.pets.find(p => p.id === petId)
  const health = byDate(demo.health.filter(h => h.petId === petId && h.date >= daysBefore(6)))
  const medical = byDate(demo.medical.filter(m => m.petId === petId))
  const expenses = demo.expenses.filter(e => e.petId === petId)
  const total = sumExpenses(expenses)
  function add(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const key = dialog.kind
    const base = { id: crypto.randomUUID(), petId, date: localDate() }
    let record
    if (key === 'health') {
      const numbers = Object.fromEntries(['weight', 'heart', 'temp', 'activity'].map(k => [k, values[k] === '' ? null : Number(values[k])]))
      if (Object.values(numbers).every(v => v === null)) { setError('至少填寫一項示範量測。'); return }
      record = { ...base, ...numbers, notes: '首頁獨立操作示範', source: 'manual' }
    } else if (key === 'medical') record = { ...base, clinic: values.clinic.trim(), reason: values.reason.trim(), notes: values.notes.trim(), type: '一般門診' }
    else record = { ...base, title: values.title.trim(), amount: Number(values.amount), category: values.category, notes: '' }
    setDemo(old => ({ ...old, [key]: [record, ...old[key]] }))
    setDialog(null)
    notify('示範紀錄已新增，沒有更動平台保存的資料。')
  }
  function open(kind) { setError(''); setDialog({ kind }) }
  return <div className="showcase"><div className="showcase-heading"><span className="tag">獨立操作示範</span><button className="text-link" onClick={() => { setDemo(makeSeed()); setPetId('afei'); setTab('health'); notify('已重設首頁示範，平台資料保持不變。') }}><RotateCcw size={15} />重設示範</button></div><p className="showcase-disclaimer">可直接試操作。本區不寫入 LocalStorage，也不改動平台中的紀錄。</p><div className="showcase-pets" aria-label="示範寵物切換">{demo.pets.map(p => <button key={p.id} aria-pressed={petId === p.id} onClick={() => setPetId(p.id)}><Avatar pet={p} /><span><strong>{p.name}</strong><small>{p.species}</small></span></button>)}</div><Tabs items={tabs} value={tab} onChange={setTab} label="首頁操作展示" controls={`showcase-${id}`} /><div id={`showcase-${id}`} className="showcase-content" role="tabpanel" aria-label={`${pet.name}的${tabs.find(t => t.value === tab).label}示範`}>
    {tab === 'health' && <><div className="showcase-content-heading"><h3><HeartPulse size={19} />{pet.name}的健康圖表</h3><button className="text-link" onClick={() => open('health')}><Plus size={15} />新增示範量測</button></div><p className="form-help">最近 7 天的示範心率；可 Hover、聚焦或展開數值表。</p><LineChart data={dailySeries(health)} compact /><TextLink to="/app/health">前往完整健康管理</TextLink></>}
    {tab === 'medical' && <><div className="showcase-content-heading"><h3><ClipboardList size={19} />{pet.name}的醫療紀錄</h3><button className="text-link" onClick={() => open('medical')}><Plus size={15} />新增示範就醫</button></div><div className="showcase-records">{medical.slice(0, 3).map(record => <article key={record.id}><div><time>{record.date}</time><strong>{record.reason}</strong><p>{record.clinic}</p></div><button className="icon-button" aria-label={`查看示範${record.reason}`} onClick={() => setDialog({ kind: 'detail', record })}><ArrowUpRight size={19} /></button></article>)}</div><TextLink to="/app/medical">前往完整醫療管理</TextLink></>}
    {tab === 'expenses' && <><div className="showcase-content-heading"><h3><Wallet size={19} />{pet.name}的支出統計</h3><button className="text-link" onClick={() => open('expenses')}><Plus size={15} />新增示範支出</button></div><div className="showcase-total">範例合計 <strong><AnimatedValue value={money(total)} /></strong></div><ExpenseChart expenses={expenses} small caption="範例合計" /><TextLink to="/app/expenses">前往完整支出管理</TextLink></>}
  </div>{dialog && dialog.kind !== 'detail' && <Modal title={dialog.kind === 'health' ? '新增示範健康量測' : dialog.kind === 'medical' ? '新增示範就醫紀錄' : '新增示範支出'} onClose={() => setDialog(null)}><p className="modal-description">對象：{pet.name}。這是首頁獨立範例，不會保存到管理平台。</p><form className="form-grid" onSubmit={add}>{dialog.kind === 'health' ? <>{[['weight','體重（kg）'],['heart','心率（bpm）'],['temp','體溫（°C）'],['activity','活動時間（分鐘）']].map(([name,label]) => <Field key={name} label={label}><input name={name} type="number" min={name === 'activity' ? '0' : '.01'} step="any" placeholder="未量測可留空" /></Field>)}</> : dialog.kind === 'medical' ? <><Field label="示範院所 *" wide><input name="clinic" required pattern=".*\S.*" maxLength="80" /></Field><Field label="示範就醫原因 *" wide><input name="reason" required pattern=".*\S.*" maxLength="80" /></Field><Field label="示範備註" wide><textarea name="notes" rows="3" maxLength="500" /></Field></> : <><Field label="示範支出名稱 *" wide><input name="title" required pattern=".*\S.*" maxLength="80" /></Field><Field label="示範金額 *"><input name="amount" type="number" min=".01" max="10000000" step=".01" required /></Field><Field label="示範分類"><select name="category">{categories.map(c => <option key={c}>{c}</option>)}</select></Field></>}{error && <p className="form-error field-wide" role="alert">{error}</p>}<SubmitRow onClose={() => setDialog(null)} text="加入獨立示範" /></form></Modal>}{dialog?.kind === 'detail' && <Modal title="示範醫療紀錄詳情" onClose={() => setDialog(null)}><dl className="detail-list">{[['示範寵物',pet.name],['日期',dialog.record.date],['院所',dialog.record.clinic],['原因',dialog.record.reason],['備註',dialog.record.notes || '沒有補充備註']].map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="form-help">這份紀錄僅用於首頁操作展示。</p><div className="form-actions"><button className="button" onClick={() => setDialog(null)}>完成查看</button></div></Modal>}</div>
}
