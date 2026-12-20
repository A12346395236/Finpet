import { useId } from 'react'
import { money, categories, categoryColors } from '../data/seed'

export function LineChart({ data, field = 'heart', color = '#3c9856', unit = 'bpm', compact = false }) {
  const id = useId().replaceAll(':', '')
  const values = data.map(d => d[field])
  const low = field === 'temp' ? 37.5 : 60
  const high = field === 'temp' ? 39 : 100
  const width = 560, height = compact ? 150 : 205
  const left = 35, right = width - 15, top = 15, bottom = height - 30
  const points = values.map((v, i) => [left + i * (right - left) / Math.max(1, values.length - 1), bottom - (v - low) / (high - low) * (bottom - top)])
  const line = points.map(p => p.join(',')).join(' ')
  return <div className="line-chart"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`模擬${field === 'temp' ? '體溫' : '心率'}趨勢，${values.length}天，最新數值 ${values.at(-1)} ${unit}`}>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".2" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2, 3].map(i => <g key={i}><line x1={left} y1={top + i * (bottom - top) / 3} x2={right} y2={top + i * (bottom - top) / 3} stroke="#e8ece5" strokeDasharray="4 5" /><text x={left - 8} y={top + i * (bottom - top) / 3 + 4} textAnchor="end">{field === 'temp' ? (high - i * (high - low) / 3).toFixed(1) : Math.round(high - i * (high - low) / 3)}</text></g>)}
    <polygon points={`${left},${bottom} ${line} ${right},${bottom}`} fill={`url(#${id})`} /><polyline points={line} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    {points.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="4" fill="white" stroke={color} strokeWidth="2"><title>{data[i].date}：{values[i]} {unit}</title></circle>{(data.length <= 7 || i % 2 === 0 || i === data.length - 1) && <text x={x} y={height - 6} textAnchor="middle">{data[i].label}</text>}</g>)}
  </svg></div>
}
export function ExpenseChart({ expenses, small = false }) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  const slices = categories.map((category, i) => ({ category, color: categoryColors[i], amount: expenses.filter(e => e.category === category).reduce((s, e) => s + e.amount, 0) })).filter(s => s.amount > 0)
  let start = 0
  const stops = slices.map(s => { const from = start; start += s.amount / total * 100; return `${s.color} ${from}% ${start}%` }).join(', ')
  return <div className={`expense-chart ${small ? 'expense-chart-small' : ''}`}><div className="donut" style={{ background: total ? `conic-gradient(${stops})` : '#e8ece5' }} role="img" aria-label={total ? `分類支出：${slices.map(s => `${s.category} ${money(s.amount)}`).join('，')}` : '尚無支出'}><div><span>本月合計</span><strong>{money(total)}</strong></div></div><div className="chart-legend">{slices.length ? slices.map(s => <div key={s.category}><span><i style={{ background: s.color }} />{s.category}</span><strong>{money(s.amount)}</strong><small>{(s.amount / total * 100).toFixed(1)}%</small></div>) : <p>目前月份尚無支出紀錄</p>}</div></div>
}
