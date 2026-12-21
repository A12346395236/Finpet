import AnimatedValue from './AnimatedValue'
import { money } from '../data/seed'
import { annualExpenses, sumExpenses } from '../data/model'
import { LineChart } from './Charts'

export default function ExpenseInsights({ expenses, pets, year, setYear, petId }) {
  const years = [...new Set([year, ...Array.from({ length: 6 }, (_, i) => String(new Date().getFullYear() - i)), ...expenses.map(e => e.date.slice(0, 4))])].sort().reverse()
  const annual = expenses.filter(e => e.date.startsWith(`${year}-`))
  const selected = annual.filter(e => petId === 'all' || e.petId === petId)
  const total = sumExpenses(selected)
  const comparison = pets.map(p => ({ id: p.id, name: p.name, amount: sumExpenses(annual.filter(e => e.petId === p.id)) }))
  const highest = Math.max(1, ...comparison.map(p => p.amount))
  return <section className="panel annual-insights"><div className="panel-heading"><div><h2>年度支出與毛孩比較</h2><p>年度統計沿用寵物、類別及搜尋條件，不受所選月份限制。</p></div><label className="filter-select compact-filter"><span>統計年度</span><select value={year} onChange={e => setYear(e.target.value)}>{years.map(y => <option key={y}>{y}</option>)}</select></label></div><div className="annual-summary"><div><span>{year} 年合計</span><strong><AnimatedValue value={money(total)} /></strong></div><div><span>平均每月（全年 ÷ 12）</span><strong><AnimatedValue value={money(total / 12)} /></strong></div><div><span>年度筆數</span><strong><AnimatedValue value={selected.length} /> 筆</strong></div></div><LineChart data={annualExpenses(selected, year)} field="amount" label="年度每月支出" currency /><div className="pet-comparison"><h3>各寵物年度支出比較</h3><p className="form-help">顯示所有寵物，沿用類別與搜尋條件，方便相互比較。</p>{comparison.map(p => <div className="comparison-row" key={p.id}><span>{p.name}</span><div className="comparison-track"><i style={{ width: `${p.amount / highest * 100}%` }} /></div><strong>{money(p.amount)}</strong></div>)}{annual.length === 0 && <p className="form-help">此年度及篩選條件下尚無支出。</p>}</div></section>
}
