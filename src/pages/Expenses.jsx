import AnimatedValue from '../components/AnimatedValue'
import { Search } from 'lucide-react'
import ExpenseInsights from '../components/ExpenseInsights'
import { useFeedback } from '../components/Interactions'
import { useState } from 'react'
import { Plus, Wallet, ReceiptText } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate, money, categories } from '../data/seed'
import { byDate, monthlySeries, sumExpenses } from '../data/model'
import { AppHeading, EmptyState } from '../components/UI'
import { ExpenseForm, Feedback, RecordActions, ConfirmDelete } from '../components/RecordForms'
import { ExpenseChart, LineChart } from '../components/Charts'

export default function Expenses() {
  const { data, activePet, remove } = usePets()
  const [month, setMonth] = useState(localDate().slice(0, 7))
  const [pet, setPet] = useState('all')
  const [category, setCategory] = useState('all')
  const [trendCount, setTrendCount] = useState(6)
  const [year, setYear] = useState(localDate().slice(0,4))
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('date-desc')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useFeedback()
  const queryMatch = e => `${e.title} ${e.notes} ${e.category} ${data.pets.find(p => p.id === e.petId)?.name || ''}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())
  const annualBase = data.expenses.filter(e => queryMatch(e) && (category === 'all' || e.category === category))
  const scoped = data.expenses.filter(e => queryMatch(e) && (pet === 'all' || e.petId === pet) && (category === 'all' || e.category === category))
  const expenses = byDate(scoped.filter(e => e.date.startsWith(month)), sort === 'date-asc' ? 'asc' : 'desc')
  if (sort === 'amount-desc') expenses.sort((a,b) => b.amount - a.amount)
  if (sort === 'amount-asc') expenses.sort((a,b) => a.amount - b.amount)
  const total = sumExpenses(expenses)
  const thisMonthTotal = sumExpenses(scoped.filter(e => e.date.startsWith(localDate().slice(0, 7))))
  const monthly = monthlySeries(scoped, month, trendCount)
  const petName = id => data.pets.find(p => p.id === id)?.name || ''
  const fresh = () => ({ petId: pet === 'all' ? activePet.id : pet, category: category === 'all' ? categories[0] : category, date: month >= localDate().slice(0, 7) ? localDate() : `${month}-01` })
  function saved(text, record) { setEditing(null); setMessage(text); setMonth(record.date.slice(0, 7)); setPet(record.petId); setCategory('all'); setSearch('') }
  const actions = e => <RecordActions label={e.title} onEdit={() => setEditing(e)} onDelete={() => setDeleting(e)} />
  return <>
    <AppHeading showPet={false} eyebrow="SMALL EXPENSES, THOUGHTFUL CARE" title="每一筆，都是為牠的用心。" description="整理照護花費，讓生活更有餘裕。" action={<button className="button" onClick={() => setEditing(fresh())}><Plus size={18} />記一筆支出</button>} />
    <Feedback message={message} />
    <section className="panel expense-filters"><label className="filter-select"><span>查看月份</span><input type="month" value={month} required min="1980-01" max="9999-12" onChange={e => { if (/^\d{4}-\d{2}$/.test(e.target.value)) setMonth(e.target.value) }} /></label><label className="filter-select"><span>支出所屬寵物</span><select value={pet} onChange={e => setPet(e.target.value)}><option value="all">所有寵物</option>{data.pets.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label><label className="filter-select"><span>支出類別</span><select value={category} onChange={e => setCategory(e.target.value)}><option value="all">全部類別</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label></section>
    <div className="expense-search-sort"><label className="search-field"><Search size={18} /><span className="sr-only">搜尋支出</span><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜尋名稱、寵物、分類或備註" /></label><label className="filter-select"><span>支出明細排序</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="date-desc">日期由新到舊</option><option value="date-asc">日期由舊到新</option><option value="amount-desc">金額由高到低</option><option value="amount-asc">金額由低到高</option></select></label></div>
    <section className="stats-grid" aria-label="篩選後支出統計">{[[Wallet, '所選月份支出', money(total), month], [Wallet, '本月總支出', money(thisMonthTotal), `${localDate().slice(0, 7)} · 依寵物／類別篩選`], [ReceiptText, '支出筆數', `${expenses.length}`, '筆用心的紀錄']].map(([Icon, title, value, caption]) => <article className="stat-card" key={title}><span className="stat-icon"><Icon size={22} /></span><div><span>{title}</span><strong><AnimatedValue value={value} /><small>{caption}</small></strong></div></article>)}</section>
    <section className="panel expense-summary"><div className="panel-heading"><div><h2>照護支出分配</h2><p>{pet === 'all' ? '所有寵物' : petName(pet)} · {category === 'all' ? '全部類別' : category}</p></div><span className="tag">{month}</span></div><ExpenseChart expenses={expenses} caption={`${month} 合計`} /></section>
    <section className="panel monthly-trend"><div className="panel-heading"><div><h2>每月支出趨勢</h2><p>截至 {month}，依目前寵物與支出類別統計。</p></div><label className="filter-select compact-filter"><span>支出趨勢範圍</span><select value={trendCount} onChange={e => setTrendCount(Number(e.target.value))}><option value="6">最近 6 個月</option><option value="12">最近 12 個月</option></select></label></div>{scoped.length ? <LineChart data={monthly} field="amount" label="每月支出" currency /> : <EmptyState title="尚無支出資料" description="記下第一筆照護花費，這裡就會呈現每月趨勢。" />}<div className="monthly-stats"><h3>每月支出統計</h3><div className="table-scroll"><table><thead><tr><th scope="col">月份</th><th scope="col" className="align-right">筆數</th><th scope="col" className="align-right">合計</th></tr></thead><tbody>{monthly.map(m => <tr key={m.date} className={m.date === month ? 'selected-month' : ''}><td>{m.date}</td><td className="align-right">{scoped.filter(e => e.date.startsWith(m.date)).length}</td><td className="align-right">{money(m.amount)}</td></tr>)}</tbody></table></div></div></section>
    <ExpenseInsights expenses={annualBase} pets={data.pets} year={year} setYear={setYear} petId={pet} />
    <section className="panel expense-records"><div className="panel-heading"><div><h2>支出明細</h2><p>{({ 'date-desc': '日期由新到舊', 'date-asc': '日期由舊到新', 'amount-desc': '金額由高到低', 'amount-asc': '金額由低到高' })[sort]}</p></div><span className="muted" role="status">共 {expenses.length} 筆</span></div>{expenses.length ? <div className="table-scroll"><table><thead><tr><th scope="col">日期</th><th scope="col">支出名稱</th><th scope="col">毛孩</th><th scope="col">分類</th><th scope="col">備註</th><th scope="col" className="align-right">金額</th><th scope="col" className="align-right">操作</th></tr></thead><tbody>{expenses.map(e => <tr key={e.id}><td><time>{e.date}</time></td><td><strong>{e.title}</strong></td><td>{petName(e.petId)}</td><td><span className="tag">{e.category}</span></td><td className="expense-notes">{e.notes || '—'}</td><td className="align-right expense-amount">{money(e.amount)}</td><td>{actions(e)}</td></tr>)}</tbody><tfoot><tr><td colSpan="5">篩選結果合計</td><td className="align-right"><strong>{money(total)}</strong></td><td /></tr></tfoot></table></div> : <EmptyState title="這個條件下，還沒有支出紀錄" description="試試其他月份、寵物或類別，也可以記下第一筆花費。" action={<button className="button button-secondary" onClick={() => setEditing(fresh())}>新增支出</button>} />}</section>
    {expenses.length > 0 && <section className="panel expense-mobile-panel" aria-label="手機版支出明細"><div className="panel-heading"><div><h2>支出明細</h2><p>依日期由新到舊排列</p></div><span className="muted">共 {expenses.length} 筆</span></div><div className="expense-mobile-list">{expenses.map(e => <article key={e.id}><div className="expense-card-top"><time>{e.date}</time><span className="tag">{e.category}</span></div><h3>{e.title}</h3><div className="expense-card-bottom"><span>{petName(e.petId)}</span><strong>{money(e.amount)}</strong></div><p className="expense-card-notes">{e.notes || '沒有補充備註'}</p>{actions(e)}</article>)}</div><div className="mobile-expense-total"><span>篩選結果合計</span><strong>{money(total)}</strong></div></section>}
    {editing && <ExpenseForm record={editing} onClose={() => setEditing(null)} onSaved={saved} />}
    {deleting && <ConfirmDelete label={`${deleting.title} · ${money(deleting.amount)}`} onClose={() => setDeleting(null)} onConfirm={() => { remove('expenses', deleting.id); setDeleting(null); setMessage('支出紀錄已刪除，金額與圖表已更新。') }} />}
  </>
}
