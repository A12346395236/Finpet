export const localDate = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const money = value => new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value)
export const categories = ['飼料與食品', '醫療費用', '寵物用品', '美容清潔', '其他支出']
export const categoryColors = ['#3c9856', '#e8c85b', '#8cbaa9', '#a9b5d7', '#d6b5a1']
export function makeSeed() {
  const today = localDate()
  const month = today.slice(0, 7)
  return {
    version: 3,
    activeId: 'afei',
    pets: [
      { id: 'afei', name: '阿肥', species: '貓咪', breed: '長毛貓', birthday: '2012-12-10', gender: '女生', weight: '4.8', avatar: 'cat' },
      { id: 'mochi', name: '麻糬', species: '狗狗', breed: '貴賓犬', birthday: '2015-03-12', gender: '女生', weight: '3.2', avatar: 'dog' },
    ],
    health: makeHealthSeed(),
    medical: [
      { id: 'm1', petId: 'afei', date: `${month}-08`, type: '健康檢查', clinic: '暖暖動物醫院', reason: '年度健康檢查', notes: '示範紀錄：已完成例行檢查，請依獸醫建議持續觀察日常飲食與活動。', medicine: '無', nextDate: '', },
      { id: 'm2', petId: 'afei', date: `${month}-02`, type: '疫苗接種', clinic: '暖暖動物醫院', reason: '定期疫苗接種', notes: '示範紀錄：接種後觀察精神與食慾。', medicine: '無', nextDate: '', },
      { id: 'm3', petId: 'mochi', date: `${month}-05`, type: '一般門診', clinic: '日和動物診所', reason: '皮膚狀況追蹤', notes: '示範紀錄：記錄皮膚與搔癢變化，回診時與獸醫討論。', medicine: '依醫囑使用外用藥', nextDate: '', },
    ].map(m => ({ ...m, date: `${month}-${String(Math.min(Number(m.date.slice(-2)), new Date().getDate())).padStart(2, '0')}`, treatment: '示範內容：例行檢查與照護追蹤。', followUpDone: false, attachments: [], medications: [], vaccine: { name: '', dose: '', nextDate: '' } })),
    expenses: [
      { id: 'e1', petId: 'afei', date: `${month}-01`, category: '食物', title: '主食罐與乾糧', amount: 2300 },
      { id: 'e2', petId: 'afei', date: `${month}-08`, category: '醫療', title: '年度健康檢查', amount: 1200 },
      { id: 'e3', petId: 'mochi', date: `${month}-06`, category: '用品', title: '最喜歡的小球', amount: 250 },
    ].map(e => ({ ...e, date: `${month}-${String(Math.min(Number(e.date.slice(-2)), new Date().getDate())).padStart(2, '0')}`, category: ({ 食物: '飼料與食品', 醫療: '醫療費用', 用品: '寵物用品' })[e.category], notes: '' })),
    notes: [ { id: 'n1', petId: 'afei', date: today, text: '今天食慾不錯，晚上一起玩了逗貓棒。' } ],
  }
}

export function makeHealthSeed() {
  return ['afei', 'mochi'].flatMap(petId => healthSeries(petId, 45).map((record, i) => ({
    ...record, id: `health-demo-${petId}-${record.date}`, petId, source: 'demo', notes: '',
    weight: Number(((petId === 'afei' ? 4.8 : 3.2) + [0, .1, 0, -.1, 0][i % 5]).toFixed(1)),
  }))).reverse()
}

export function healthSeries(petId, count = 7) {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date()
    day.setDate(day.getDate() - count + i + 1)
    const offset = petId === 'mochi' ? 6 : 0
    return { date: localDate(day), label: `${day.getMonth() + 1}/${day.getDate()}`, heart: [76, 80, 74, 78, 82, 77, 79][(i + offset) % 7], temp: [38.1, 38.3, 38, 38.2, 38.4, 38.1, 38.2][(i + offset) % 7], activity: [30, 42, 25, 38, 45, 33, 40][i % 7] }
  })
}
