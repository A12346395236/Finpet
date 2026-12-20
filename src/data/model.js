import { categories, localDate, makeHealthSeed, makeSeed } from './seed.js'

export const STORAGE_KEY = 'finpet:experience:v1'
export const BACKUP_KEY = 'finpet:experience:before-phase2'
export const metrics = {
  weight: { label: '體重', unit: 'kg', color: '#8cbaa9' },
  heart: { label: '心率', unit: 'bpm', color: '#3c9856' },
  temp: { label: '體溫', unit: '°C', color: '#c09a36' },
  activity: { label: '活動時間', unit: '分鐘', color: '#99ad73' },
}
export const medicalTypes = ['健康檢查', '一般門診', '疫苗接種', '其他']
const aliases = { 食物: '飼料與食品', 醫療: '醫療費用', 用品: '寵物用品', 美容: '美容清潔', 其他: '其他支出' }
const text = value => typeof value === 'string'
const nonempty = value => text(value) && value.trim().length > 0
export function isDate(value) {
  if (!text(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}
const uniqueIds = list => Array.isArray(list) && list.every(x => x && nonempty(x.id)) && new Set(list.map(x => x.id)).size === list.length
export function validData(data) {
  if (!data || data.version !== 2 || !uniqueIds(data.pets) || !data.pets.length) return false
  if (!data.pets.every(p => nonempty(p.name) && ['species', 'breed', 'gender', 'avatar'].every(k => text(p[k])) && isDate(p.birthday) && p.birthday <= localDate() && Number.isFinite(Number(p.weight)) && Number(p.weight) > 0)) return false
  const pets = new Map(data.pets.map(p => [p.id, p]))
  if (!pets.has(data.activeId)) return false
  const owned = x => pets.has(x.petId) && isDate(x.date)
  if (!uniqueIds(data.health) || !data.health.every(h => owned(h) && ['demo', 'manual'].includes(h.source) && Object.keys(metrics).every(k => h[k] === null || (Number.isFinite(h[k]) && (k === 'activity' ? h[k] >= 0 : h[k] > 0))) && Object.keys(metrics).some(k => h[k] !== null))) return false
  if (!uniqueIds(data.medical) || !data.medical.every(m => owned(m) && medicalTypes.includes(m.type) && nonempty(m.clinic) && nonempty(m.reason) && ['treatment', 'notes', 'medicine'].every(k => text(m[k])) && (m.nextDate === '' || (isDate(m.nextDate) && m.nextDate >= m.date)))) return false
  if (!uniqueIds(data.expenses) || !data.expenses.every(e => owned(e) && nonempty(e.title) && text(e.notes) && categories.includes(e.category) && Number.isFinite(e.amount) && e.amount > 0 && Math.abs(Math.round(e.amount * 100) - e.amount * 100) < .000001)) return false
  return uniqueIds(data.notes) && data.notes.every(n => owned(n) && nonempty(n.text))
}

export function migrateData(raw) {
  if (!raw || ![1, 2].includes(raw.version)) return null
  if (!Array.isArray(raw.pets) || !Array.isArray(raw.medical) || !Array.isArray(raw.expenses) || !Array.isArray(raw.notes)) return null
  const old = raw.version === 1
  const result = {
    ...raw, version: 2,
    health: old ? makeHealthSeed().filter(h => raw.pets.some(p => p?.id === h.petId && p.birthday <= h.date)) : raw.health,
    medical: raw.medical.map(m => m && ({ ...m, treatment: m.treatment ?? '' })),
    expenses: raw.expenses.map(e => e && ({ ...e, category: aliases[e.category] || e.category, notes: e.notes ?? '' })),
  }
  return validData(result) ? result : null
}
export function readStorage(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return { data: makeSeed(), backup: null, warning: '' }
    let parsed
    try { parsed = JSON.parse(raw) } catch { /* Preserve invalid content before writing. */ }
    const data = migrateData(parsed)
    if (data) return { data, backup: parsed.version === 1 ? raw : null, warning: '' }
    return { data: makeSeed(), backup: raw, warning: '先前資料格式無法讀取，已載入示範資料；原始內容會先備份再保存。' }
  } catch { return { data: makeSeed(), backup: null, warning: '無法讀取瀏覽器儲存空間，目前使用示範資料。' } }
}
export function byDate(records, direction = 'desc') {
  return [...records].sort((a, b) => direction === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))
}
export function latestMetric(records, field) { return byDate(records).find(r => Number.isFinite(r[field])) || null }
export function petAge(birthday, today = localDate()) {
  const [y, m, d] = birthday.split('-').map(Number)
  const [ty, tm, td] = today.split('-').map(Number)
  return Math.max(0, ty - y - (tm < m || (tm === m && td < d) ? 1 : 0))
}
export function daysBefore(count, from = localDate()) {
  const date = new Date(`${from}T12:00:00`)
  date.setDate(date.getDate() - count)
  return localDate(date)
}
export function dailySeries(records) {
  const days = new Map()
  for (const record of byDate(records).reverse()) {
    const current = days.get(record.date) || { date: record.date, label: record.date.slice(5).replace('-', '/'), weight: null, heart: null, temp: null, activity: null }
    for (const field of Object.keys(metrics)) if (Number.isFinite(record[field])) current[field] = record[field]
    days.set(record.date, current)
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date))
}
export function monthlySeries(expenses, endMonth, count = 6) {
  const [year, month] = endMonth.split('-').map(Number)
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(year, month - count + i, 1, 12)
    const key = localDate(date).slice(0, 7)
    return { date: key, label: key.slice(2).replace('-', '/'), amount: sumExpenses(expenses.filter(e => e.date.startsWith(key))) }
  })
}
export function sumExpenses(expenses) { return Math.round(expenses.reduce((sum, e) => sum + e.amount, 0) * 100) / 100 }
