import test from 'node:test'
import assert from 'node:assert/strict'
import { makeSeed, localDate } from '../src/data/seed.js'
import { migrateData, validData, monthlySeries, dailySeries, petAge, isDate, sumExpenses, readStorage } from '../src/data/model.js'

test('new seed is valid and marks sample measurements as demo', () => {
  const seed = makeSeed()
  assert.equal(validData(seed), true)
  assert.equal(seed.health.length, 90)
  assert.ok(seed.health.every(h => h.source === 'demo'))
  assert.equal(sumExpenses(seed.expenses), 3750)
})
test('v1 migration preserves custom pets, medical notes and exact expense amounts', () => {
  const seed = makeSeed()
  const legacy = { ...seed, version: 1, health: undefined, pets: [...seed.pets, { id: 'custom', name: '小豆', species: '貓咪', breed: '', birthday: '2024-01-01', gender: '未知', weight: '3', avatar: 'paw' }], medical: seed.medical.map(m => { const { treatment, ...old } = m; return old }), expenses: seed.expenses.map(e => ({ ...e, category: { 飼料與食品: '食物', 醫療費用: '醫療', 寵物用品: '用品' }[e.category], notes: undefined })) }
  legacy.notes.push({ id: 'saved-note', petId: 'custom', date: localDate(), text: '先前儲存的筆記' })
  const result = migrateData(legacy)
  assert.equal(result.version, 2)
  assert.deepEqual(result.pets, legacy.pets)
  assert.equal(result.health.filter(h => h.petId === 'custom').length, 0)
  assert.equal(result.notes.at(-1).text, '先前儲存的筆記')
  assert.deepEqual(result.medical.map(m => m.notes), legacy.medical.map(m => m.notes))
  assert.equal(sumExpenses(result.expenses), 3750)
  assert.deepEqual(result.expenses.map(e => e.category), ['飼料與食品', '醫療費用', '寵物用品'])
})
test('v2 with no health data stays empty after reload; no invented normal status', () => {
  const seed = { ...makeSeed(), health: [] }
  assert.deepEqual(migrateData(seed).health, [])
  assert.equal('status' in migrateData(seed).pets[0], false)
})
test('nullable metrics, zero activity and decimal amounts are valid', () => {
  const seed = makeSeed()
  seed.health = [{ id: 'partial', petId: 'afei', date: localDate(), source: 'manual', weight: 4.25, heart: null, temp: null, activity: 0 }]
  seed.expenses[0].amount = 199.99
  assert.equal(validData(seed), true)
  seed.health[0].heart = -1
  assert.equal(validData(seed), false)
})
test('invalid numbers, missing pet references, duplicate ids and bad calendar dates fail validation', () => {
  for (const modify of [s => { s.expenses[0].amount = -10 }, s => { s.expenses[0].amount = Infinity }, s => { s.expenses[0].amount = .001 }, s => { s.expenses[0].petId = 'missing' }, s => { s.expenses[1].id = s.expenses[0].id }, s => { s.medical[0].date = '2025-02-30' }, s => { s.health[0].heart = NaN }]) {
    const seed = makeSeed(); modify(seed); assert.equal(validData(seed), false)
  }
})
test('dates validate actual calendar dates and age changes on birthday', () => {
  assert.equal(isDate('2024-02-29'), true)
  assert.equal(isDate('2025-02-29'), false)
  assert.equal(isDate('2025-2-01'), false)
  assert.equal(petAge('2012-12-10', '2026-12-09'), 13)
  assert.equal(petAge('2012-12-10', '2026-12-10'), 14)
})
test('daily chart merges metrics without changing missing data into zero', () => {
  const series = dailySeries([{ date: '2026-01-02', weight: 5, heart: null, temp: null, activity: 0 }, { date: '2026-01-02', weight: 4, heart: 82, temp: null, activity: null }, { date: '2026-01-01', weight: null, heart: 78, temp: 38.2, activity: null }])
  assert.equal(series[1].weight, 5)
  assert.equal(series[1].heart, 82)
  assert.equal(series[1].temp, null)
  assert.equal(series[1].activity, 0)
})
test('monthly totals cross a year boundary and preserve cents', () => {
  const series = monthlySeries([{ date: '2025-12-31', amount: 100.1 }, { date: '2025-12-02', amount: 200.2 }, { date: '2026-01-01', amount: 19.99 }], '2026-01', 3)
  assert.deepEqual(series.map(m => m.date), ['2025-11', '2025-12', '2026-01'])
  assert.deepEqual(series.map(m => m.amount), [0, 300.3, 19.99])
})
test('corrupt storage retains the original for backup and blocked storage gives a warning', () => {
  const result = readStorage({ getItem: () => '{broken' })
  assert.equal(result.backup, '{broken')
  assert.equal(validData(result.data), true)
  const denied = readStorage({ getItem: () => { throw new Error('blocked') } })
  assert.ok(denied.warning)
  assert.equal(validData(denied.data), true)
})
