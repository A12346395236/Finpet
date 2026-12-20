import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { readStorage, validData, STORAGE_KEY, BACKUP_KEY } from './model'
import { makeSeed } from './seed'

const Store = createContext(null)
export { validData } from './model'
export function PetProvider({ children }) {
  const [initial] = useState(() => {
    try { return readStorage(window.localStorage) }
    catch { return { data: makeSeed(), warning: '無法讀取瀏覽器儲存空間，目前使用示範資料。', backup: null } }
  })
  const [data, setData] = useState(initial.data)
  const [warning, setWarning] = useState(initial.warning)
  const backedUp = useRef(false)
  useEffect(() => {
    try {
      if (initial.backup && !backedUp.current) {
        const previous = localStorage.getItem(BACKUP_KEY)
        if (!previous) localStorage.setItem(BACKUP_KEY, initial.backup)
        else if (previous !== initial.backup) localStorage.setItem(`${BACKUP_KEY}:${Date.now()}`, initial.backup)
        backedUp.current = true
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch { setWarning('瀏覽器未能保存資料。這次操作仍可使用，重新整理後可能不會保留。') }
  }, [data, initial.backup])
  function commit(next) {
    if (!validData(next)) throw new Error('資料未通過驗證，請確認日期、必填欄位與數值。')
    setData(next)
  }
  function save(collection, record, existingId) {
    const id = existingId || crypto.randomUUID()
    const item = { ...record, id }
    if (existingId && !data[collection]?.some(r => r.id === existingId)) throw new Error('這筆紀錄已不存在，請重新整理後再試。')
    const records = existingId ? data[collection].map(r => r.id === existingId ? item : r) : [item, ...data[collection]]
    commit({ ...data, [collection]: records })
    return id
  }
  function remove(collection, id) { commit({ ...data, [collection]: data[collection].filter(r => r.id !== id) }) }
  function selectPet(id) { if (data.pets.some(p => p.id === id)) setData(old => ({ ...old, activeId: id })) }
  function savePet(pet, existingId) {
    const id = existingId || crypto.randomUUID()
    const item = { ...pet, id, avatar: pet.avatar || 'paw', weight: String(pet.weight) }
    const pets = existingId ? data.pets.map(p => p.id === id ? item : p) : [...data.pets, item]
    commit({ ...data, activeId: id, pets })
    return id
  }
  return <Store.Provider value={{ data, activePet: data.pets.find(p => p.id === data.activeId), save, remove, selectPet, savePet, warning }}>{children}</Store.Provider>
}
export const usePets = () => useContext(Store)
