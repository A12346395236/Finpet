import { useState } from 'react'
import { Plus, Wallet, ReceiptText, Pencil, Trash2, Check, CalendarDays } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate, money, categories } from '../data/seed'
import { AppHeading, Modal, Field, SubmitRow, EmptyState } from '../components/UI'
import { ExpenseChart } from '../components/Charts'

export default function Expenses() {
  const { data, activePet, add, remove, update } = usePets()
  const [month, setMonth] = useState(localDate().slice(0, 7))
  const [pet, setPet] = useState('all')
  const [category, setCategory] = useState('all')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState('')
  const expenses = data.expenses.filter(e => e.date.startsWith(month) && (pet === 'all' || e.petId === pet) && (category === 'all' || e.category === category)).sort((a, b) => b.date.localeCompare(a.date))
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  const top = categories.map(c => ({ name: c, amount: expenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0) })).sort((a, b) => b.amount - a.amount)[0]
  function save(event) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    const record = { ...values, title: values.title.trim(), amount: Number(values.amount) }
    if (editing.id) update('expenses', editing.id, record)
    else add('expenses', record)
    setMonth(record.date.slice(0, 7))
    setPet('all')
    setCategory('all')
    setEditing(null)
    setMessage(editing.id ? '支出紀錄已更新。' : '支出紀錄已儲存。')
  }
  const freshExpense = () => ({ petId: pet === 'all' ? activePet.id : pet, date: month >= localDate().slice(0, 7) ? localDate() : `${month}-01`, category: category === 'all' ? '食物' : category, title: '', amount: '' })
  return <>
    <AppHeading showPet={false} eyebrow="SMALL EXPENSES, THOUGHTFUL CARE" title="每一筆，都是為牠的用心。" description="整理照護花費，讓生活更有餘裕。" action={<button className="button" onClick={() => setEditing(freshExpense())}><Plus size={18} />記一筆支出</button>} />
    {message && <p className="success-message" role="status"><Check size={17} />{message}</p>}
    <section className="panel expense-filters"><label className="filter-select"><span>查看月份</span><input type="month" value={month} required onChange={e => { if (e.target.value) setMonth(e.target.value) }} /></label><label className="filter-select"><span>支出所屬寵物</span><select value={pet} onChange={e => setPet(e.target.value)}><option value="all">所有寵物</option>{data.pets.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label className="filter-select"><span>支出類別</span><select value={category} onChange={e => setCategory(e.target.value)}><option value="all">全部類別</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label><span className="expense-filter-note"><CalendarDays size={17} />依目前篩選條件統計</span></section>
    <section className="stats-grid" aria-label="篩選後支出統計">{[[Wallet, '本月支出', money(total), `${month.replace('-', ' 年 ')} 月`], [ReceiptText, '支出筆數', `${expenses.length}`, '筆用心的紀錄'], [Wallet, '主要支出類別', total ? top.name : '—', total ? money(top.amount) : '尚無支出']].map(([Icon, title, value, caption]) => <article className="stat-card" key={title}><span className="stat-icon"><Icon size={22} /></span><div><span>{title}</span><strong>{value}<small>{caption}</small></strong></div></article>)}</section>
    <section className="panel expense-summary"><div className="panel-heading"><div><h2>照護支出分配</h2><p>每一筆小事，拼成照護的日常。</p></div><span className="tag">{month}</span></div><ExpenseChart expenses={expenses} /></section>
    <section className="panel expense-records"><div className="panel-heading"><div><h2>支出明細</h2><p>依日期由新到舊排列</p></div><span className="muted" role="status">共 {expenses.length} 筆</span></div>{expenses.length ? <div className="table-scroll"><table><thead><tr><th scope="col">日期</th><th scope="col">支出項目</th><th scope="col">毛孩</th><th scope="col">類別</th><th scope="col" className="align-right">金額</th><th scope="col" className="align-right">操作</th></tr></thead><tbody>{expenses.map(e => <tr key={e.id}><td><time>{e.date}</time></td><td><strong>{e.title}</strong></td><td>{data.pets.find(p => p.id === e.petId)?.name}</td><td><span className="tag">{e.category}</span></td><td className="align-right expense-amount">{money(e.amount)}</td><td><div className="row-actions"><button className="icon-button" aria-label={`編輯${e.title}`} onClick={() => setEditing(e)}><Pencil size={16} /></button><button className="icon-button danger-icon" aria-label={`刪除${e.title}`} onClick={() => setDeleting(e)}><Trash2 size={16} /></button></div></td></tr>)}</tbody><tfoot><tr><td colSpan="4">篩選結果合計</td><td className="align-right"><strong>{money(total)}</strong></td><td /></tr></tfoot></table></div> : <EmptyState title="這個條件下，還沒有支出紀錄" description="試試其他月份、寵物或類別，也可以記下第一筆花費。" action={<button className="button button-secondary" onClick={() => setEditing(freshExpense())}>新增支出</button>} />}</section>
    {expenses.length > 0 && <section className="panel expense-mobile-panel" aria-label="手機版支出明細"><div className="panel-heading"><div><h2>支出明細</h2><p>依日期由新到舊排列</p></div><span className="muted">共 {expenses.length} 筆</span></div><div className="expense-mobile-list">{expenses.map(e => <article key={e.id}><div className="expense-card-top"><time>{e.date}</time><span className="tag">{e.category}</span></div><h3>{e.title}</h3><div className="expense-card-bottom"><span>{data.pets.find(p => p.id === e.petId)?.name}</span><strong>{money(e.amount)}</strong></div><div className="expense-card-actions"><button onClick={() => setEditing(e)} aria-label={`編輯${e.title}`}><Pencil size={14} />編輯</button><button onClick={() => setDeleting(e)} aria-label={`刪除${e.title}`}><Trash2 size={14} />刪除</button></div></article>)}</div><div className="mobile-expense-total"><span>篩選結果合計</span><strong>{money(total)}</strong></div></section>}
    {editing && <Modal title={editing.id ? '編輯照護支出' : '記一筆照護支出'} onClose={() => setEditing(null)}><form className="form-grid" onSubmit={save}><Field label="支出日期 *"><input type="date" name="date" required defaultValue={editing.date} min="2000-01-01" max={localDate()} /></Field><Field label="照護對象 *"><select name="petId" defaultValue={editing.petId}>{data.pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field><Field label="支出項目 *" wide><input name="title" defaultValue={editing.title} required pattern=".*\S.*" maxLength="80" placeholder="例如：主食罐與乾糧" /></Field><Field label="類別 *"><select name="category" defaultValue={editing.category}>{categories.map(c => <option key={c}>{c}</option>)}</select></Field><Field label="金額（NT$） *"><input name="amount" type="number" required min="1" max="10000000" step="1" defaultValue={editing.amount} placeholder="請輸入整數金額" /></Field><SubmitRow onClose={() => setEditing(null)} text={editing.id ? '儲存變更' : '儲存支出'} /></form></Modal>}
    {deleting && <Modal title="刪除這筆支出？" onClose={() => setDeleting(null)}><p>即將刪除「{deleting.title}」{money(deleting.amount)}。刪除後將無法復原。</p><div className="form-actions"><button className="button button-secondary" onClick={() => setDeleting(null)}>保留紀錄</button><button className="button button-danger" onClick={() => { remove('expenses', deleting.id); setDeleting(null); setMessage('支出紀錄已刪除。') }}>確認刪除<Trash2 size={16} /></button></div></Modal>}
  </>
}
