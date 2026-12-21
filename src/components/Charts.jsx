import { useId, useState, useRef, useLayoutEffect } from 'react'
import { money, categories, categoryColors } from '../data/seed'
import { metrics, sumExpenses } from '../data/model'

export function LineChart({ data = [], field = 'heart', color, unit, compact = false, label, currency = false, showData = true }) {
  const id = useId().replaceAll(':', '')
  const [hovered, setHovered] = useState(null)
  const metric = metrics[field]
  const title = label || metric?.label || '支出'
  const chartColor = color || metric?.color || '#3c9856'
  const chartUnit = unit ?? metric?.unit ?? 'NT$'
  const container = useRef(null)
  const [width, setWidth] = useState(560)
  useLayoutEffect(() => {
    const element = container.current
    const update = () => setWidth(Math.max(240, element.clientWidth))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const values = data.map(d => d[field]).filter(Number.isFinite)
  if (!values.length) return <div ref={container} className="chart-empty">尚無資料</div>
  const min = Math.min(...values), max = Math.max(...values)
  const pad = Math.max((max - min) * .2, max === 0 ? 1 : max * .05)
  const low = currency || field === 'activity' ? 0 : Math.max(0, min - pad)
  const high = max + pad
  const height = compact === 'preview' ? 130 : compact ? 165 : 220
  const left = currency ? 54 : 40, right = width - 18, top = 17, bottom = height - 31
  const points = data.map((d, i) => Number.isFinite(d[field]) ? { x: data.length === 1 ? (left + right) / 2 : left + i * (right - left) / (data.length - 1), y: bottom - (d[field] - low) / (high - low) * (bottom - top), record: d, i } : null)
  const finite = points.filter(Boolean)
  let previous = false
  const line = points.map(p => { if (!p) { previous = false; return '' } const command = previous ? 'L' : 'M'; previous = true; return `${command}${p.x},${p.y}` }).join(' ')
  const active = hovered === null ? null : points[hovered]
  const labelCount = Math.min(data.length, Math.max(2, Math.min(7, Math.floor((right - left) / 58) + 1)))
  const tickIndices = new Set(Array.from({ length: labelCount }, (_, i) => Math.round(i * (data.length - 1) / Math.max(1, labelCount - 1))))
  const format = v => currency ? money(v) : `${v} ${chartUnit}`
  const axis = v => currency && v >= 10000 ? `${Number((v / 10000).toFixed(1))}萬` : String(Number(v.toFixed(field === 'temp' || field === 'weight' ? 1 : 0)))
  return <div ref={container} className="line-chart interactive-chart" onMouseLeave={() => setHovered(null)}><svg viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${title}趨勢，共 ${finite.length} 筆，最新數值 ${format(finite.at(-1).record[field])}`} onKeyDown={e => { if (e.key === 'Escape') setHovered(null) }}>
    <defs><linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={chartColor} stopOpacity=".16" /><stop offset="100%" stopColor={chartColor} stopOpacity="0" /></linearGradient></defs>
    {[0, 1, 2, 3].map(i => <g key={i}><line x1={left} y1={top + i * (bottom - top) / 3} x2={right} y2={top + i * (bottom - top) / 3} stroke="#e8ece5" strokeDasharray="4 5" /><text x={left - 9} y={top + i * (bottom - top) / 3 + 4} textAnchor="end">{axis(high - i * (high - low) / 3)}</text></g>)}
    {finite.length === points.length && finite.length > 1 && <polygon points={`${finite[0].x},${bottom} ${finite.map(p => `${p.x},${p.y}`).join(' ')} ${finite.at(-1).x},${bottom}`} fill={`url(#fill-${id})`} />}
    <path className="chart-line" pathLength="1" key={finite.map(p => `${p.record.date}:${p.record[field]}`).join('|')} d={line} fill="none" stroke={chartColor} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
    {finite.map(p => <g key={`${p.record.date}-${p.i}`}><circle className="chart-point" cx={p.x} cy={p.y} r="5" fill="white" stroke={chartColor} strokeWidth="2" tabIndex="0" role="button" aria-label={`${p.record.date} ${title} ${format(p.record[field])}`} aria-describedby={active?.i === p.i ? `tooltip-${id}` : undefined} onMouseEnter={() => setHovered(p.i)} onFocus={() => setHovered(p.i)} onBlur={() => setHovered(null)} onClick={() => setHovered(p.i)} onKeyDown={e => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); setHovered(p.i) } }}><title>{p.record.date}：{format(p.record[field])}</title></circle></g>)}
    {data.map((d, i) => tickIndices.has(i) && <text key={`${d.date}-${i}`} x={data.length === 1 ? (left + right) / 2 : left + i * (right - left) / (data.length - 1)} y={height - 6} textAnchor="middle">{d.label || d.date.slice(5)}</text>)}
  </svg>{active && <div className="chart-tooltip" id={`tooltip-${id}`} role="tooltip" style={{ left: `clamp(65px, ${active.x / width * 100}%, calc(100% - 65px))`, top: `${active.y * (container.current?.clientWidth || width) / width}px` }}><span>{active.record.date}</span><strong>{title} {format(active.record[field])}</strong></div>}{showData && <details className="chart-data"><summary>查看數值資料（{finite.length} 筆）</summary><div className="table-scroll" tabIndex="0" role="region" aria-label={`${title}數值表`}><table><thead><tr><th scope="col">日期</th><th scope="col" className="align-right">{title}</th></tr></thead><tbody>{finite.map(p => <tr key={`${p.record.date}-${p.i}`}><td>{p.record.date}</td><td className="align-right">{format(p.record[field])}</td></tr>)}</tbody></table></div></details>}</div>
}
export function ExpenseChart({ expenses, small = false, caption = '本月合計' }) {
  const total = sumExpenses(expenses)
  const slices = categories.map((category, i) => ({ category, color: categoryColors[i], amount: sumExpenses(expenses.filter(e => e.category === category)) })).filter(s => s.amount > 0)
  let start = 0
  const stops = slices.map(s => { const from = start; start += s.amount / total * 100; return `${s.color} ${from}% ${start}%` }).join(', ')
  return <div className={`expense-chart ${small ? 'expense-chart-small' : ''}`}><div className="donut" style={{ background: total ? `conic-gradient(${stops})` : '#e8ece5' }} role="img" aria-label={total ? `分類支出：${slices.map(s => `${s.category} ${money(s.amount)}`).join('，')}` : '尚無支出'}><div><span>{caption}</span><strong>{money(total)}</strong></div></div><div className="chart-legend">{slices.length ? slices.map(s => <div key={s.category}><span><i style={{ background: s.color }} />{s.category}</span><strong>{money(s.amount)}</strong><small>{(s.amount / total * 100).toFixed(1)}%</small></div>) : <p>目前篩選條件下尚無支出紀錄</p>}</div></div>
}
