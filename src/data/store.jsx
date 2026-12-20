import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { readStorage, validData, STORAGE_KEY, BACKUP_KEY, deletePetCascade } from './model'
import { makeSeed } from './seed'

const Store = createContext(null)
export { validData } from './model'
export function PetProvider({ children }) {
  const [initial] = useState(() => {
    try { return readStorage(window.localStorage) }
    catch { return { data: makeSeed(), warning: '無法讀取瀏覽器儲存空間，目前使用示範資料。', backup: null } }
  })
  const [data, setData] = useState(initial.data)
  const current = useRef(initial.data)
  const [warning, setWarning] = useState(initial.warning)
  const backedUp = useRef(false)
  function persist(next) {
    if (initial.backup && !backedUp.current) {
      const previous = localStorage.getItem(BACKUP_KEY)
      if (!previous) localStorage.setItem(BACKUP_KEY, initial.backup)
      else if (previous !== initial.backup) localStorage.setItem(`${BACKUP_KEY}:${Date.now()}`, initial.backup)
      backedUp.current = true
    }
    const raw = JSON.stringify(next)
    if (raw.length > 2000000) throw new Error('storage-limit')
    localStorage.setItem(STORAGE_KEY, raw)
  }
  useEffect(() => {
    try { persist(current.current) }
    catch { setWarning('瀏覽器未能保存資料。請減少附件或確認瀏覽器儲存空間；無法保存的變更不會覆蓋原紀錄。') }
  }, [])
  function commit(next) {
    if (!validData(next)) throw new Error('資料未通過驗證，請確認日期、必填欄位與數值。')
    try { persist(next) }
    catch {
      const message = '本機儲存失敗或容量不足，請減少附件／頭像後重試。原紀錄未變更。'
      setWarning(message)
      throw new Error(message)
    }
    current.current = next; setData(next); setWarning('')
  }
  function save(collection, record, existingId) {
    const old = current.current
    const id = existingId || crypto.randomUUID()
    const item = { ...record, id }
    if (existingId && !old[collection]?.some(r => r.id === existingId)) throw new Error('這筆紀錄已不存在，請重新整理後再試。')
    const records = existingId ? old[collection].map(r => r.id === existingId ? item : r) : [item, ...old[collection]]
    commit({ ...old, [collection]: records })
    return id
  }
  function remove(collection, id) { const old = current.current; commit({ ...old, [collection]: old[collection].filter(r => r.id !== id) }) }
  function selectPet(id) {
    const old = current.current
    if (!old.pets.some(p => p.id === id)) return
    const next = { ...old, activeId: id }
    try { persist(next) } catch { setWarning('瀏覽器未能保存寵物選擇；目前仍可切換檢視。') }
    current.current = next; setData(next)
  }
  function savePet(pet, existingId) {
    const old = current.current
    const id = existingId || crypto.randomUUID()
    const item = { ...pet, id, avatar: pet.avatar || 'paw', weight: String(pet.weight) }
    const pets = existingId ? old.pets.map(p => p.id === id ? item : p) : [...old.pets, item]
    commit({ ...old, activeId: id, pets })
    return id
  }
  const removePet = id => commit(deletePetCascade(current.current, id))
  return <Store.Provider value={{ data, activePet: data.pets.find(p => p.id === data.activeId) || null, save, remove, selectPet, savePet, removePet, warning }}>{children}</Store.Provider>
}
export const usePets = () => useContext(Store)
