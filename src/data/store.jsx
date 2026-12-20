import { createContext, useContext, useEffect, useState } from 'react'
import { makeSeed, categories } from './seed'

const KEY = 'finpet:experience:v1'
const Store = createContext(null)
const text = value => typeof value === 'string'
const date = value => text(value) && /^\d{4}-\d{2}-\d{2}$/.test(value)
export function validData(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.pets) || !data.pets.length) return false
  if (!data.pets.every(p => p && ['id', 'name', 'species', 'breed', 'gender', 'weight', 'avatar'].every(k => text(p[k])) && date(p.birthday))) return false
  const ids = new Set(data.pets.map(p => p.id))
  if (ids.size !== data.pets.length || !ids.has(data.activeId)) return false
  if (!Array.isArray(data.medical) || !data.medical.every(m => m && ids.has(m.petId) && date(m.date) && ['id', 'type', 'clinic', 'reason', 'notes', 'medicine', 'nextDate'].every(k => text(m[k])))) return false
  if (!Array.isArray(data.expenses) || !data.expenses.every(e => e && ids.has(e.petId) && text(e.id) && text(e.title) && date(e.date) && categories.includes(e.category) && Number.isFinite(e.amount) && e.amount > 0)) return false
  return Array.isArray(data.notes) && data.notes.every(n => n && text(n.id) && ids.has(n.petId) && date(n.date) && text(n.text))
}
function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { data: makeSeed(), warning: '' }
    const parsed = JSON.parse(raw)
    if (validData(parsed)) return { data: parsed, warning: '' }
    return { data: makeSeed(), warning: '先前資料格式無法讀取，已載入示範資料。' }
  } catch { return { data: makeSeed(), warning: '無法讀取瀏覽器儲存空間，目前使用示範資料。' } }
}
export function PetProvider({ children }) {
  const [initial] = useState(load)
  const [data, setData] = useState(initial.data)
  const [warning, setWarning] = useState(initial.warning)
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)) }
    catch { setWarning('瀏覽器未能保存資料。這次操作仍可使用，重新整理後可能不會保留。') }
  }, [data])
  const add = (collection, record) => setData(old => ({ ...old, [collection]: [{ ...record, id: crypto.randomUUID() }, ...old[collection]] }))
  const remove = (collection, id) => setData(old => ({ ...old, [collection]: old[collection].filter(item => item.id !== id) }))
  const update = (collection, id, record) => setData(old => ({ ...old, [collection]: old[collection].map(item => item.id === id ? { ...item, ...record, id } : item) }))
  const selectPet = id => setData(old => old.pets.some(p => p.id === id) ? { ...old, activeId: id } : old)
  const addPet = pet => {
    const id = crypto.randomUUID()
    setData(old => ({ ...old, activeId: id, pets: [...old.pets, { ...pet, id, avatar: 'paw' }] }))
  }
  return <Store.Provider value={{ data, activePet: data.pets.find(p => p.id === data.activeId), add, remove, update, selectPet, addPet, warning }}>{children}</Store.Provider>
}
export const usePets = () => useContext(Store)
