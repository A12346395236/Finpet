import { useState } from 'react'
import { Link } from 'react-router'
import { Plus, PawPrint, HeartPulse, Wallet, ClipboardList, ArrowUpRight, Bell, CalendarDays, Check } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate, money, healthSeries } from '../data/seed'
import { AppHeading, Avatar, Modal, Field, SubmitRow, TextLink, EmptyState } from '../components/UI'
import { LineChart } from '../components/Charts'

export default function Dashboard() {
  const { data, activePet, selectPet, addPet } = usePets()
  const [adding, setAdding] = useState(false)
  const [message, setMessage] = useState('')
  const today = localDate(), month = today.slice(0, 7)
  const total = data.expenses.filter(e => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0)
  const records = data.medical.filter(m => m.petId === data.activeId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const upcoming = data.medical.filter(m => m.nextDate && m.nextDate >= today).sort((a, b) => a.nextDate.localeCompare(b.nextDate)).slice(0, 3)
  const demo = ['afei', 'mochi'].includes(activePet.id)
  function savePet(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const pet = Object.fromEntries(form)
    pet.name = pet.name.trim()
    pet.breed = pet.breed.trim() || '未填寫'
    addPet(pet)
    setAdding(false)
    setMessage(`已建立 ${pet.name} 的照護空間。`)
  }
  return <>
    <AppHeading eyebrow="A LITTLE CARE, EVERY DAY" title="今天，也一起好好照顧牠。" description={`${new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())} · 歡迎回到毛孩的日常照護站。`} action={<button className="button" onClick={() => setAdding(true)}><Plus size={18} />新增寵物</button>} />
    {message && <p className="success-message" role="status"><Check size={17} />{message}</p>}
    <section className="dashboard-welcome"><div><span className="eyebrow">EVERY MOMENT MATTERS</span><h2>多一點了解，<br />多一份安心陪伴。</h2><p>不必一次做到完美，<br />從記下今天的小事開始。</p><Link className="text-link" to="/app/health">看看{activePet.name}的日常<ArrowUpRight size={17} /></Link></div><div className="welcome-pet"><Avatar pet={activePet} large /><span><HeartPulse size={17} />{activePet.name}的照護空間</span></div><PawPrint className="welcome-paw" size={115} aria-hidden="true" /></section>
    <section className="stats-grid" aria-label="照護資料摘要">{[[PawPrint, '一起生活的毛孩', `${data.pets.length}`, '位小夥伴'], [Wallet, '本月照護支出', money(total), '所有寵物合計'], [ClipboardList, '醫療紀錄', `${data.medical.length}`, '筆照護足跡']].map(([Icon, label, value, caption]) => <article className="stat-card" key={label}><span className="stat-icon"><Icon size={22} /></span><div><span>{label}</span><strong>{value}<small>{caption}</small></strong></div></article>)}</section>
    <section className="panel pets-panel"><div className="panel-heading"><div><h2>我的毛孩</h2><p>每位小夥伴，都有專屬的照護日常。</p></div><span className="muted">{data.pets.length} 位成員</span></div><div className="pet-cards">{data.pets.map(pet => <button key={pet.id} className={`pet-card ${pet.id === data.activeId ? 'selected' : ''}`} aria-pressed={pet.id === data.activeId} onClick={() => selectPet(pet.id)}><Avatar pet={pet} /><span><strong>{pet.name}</strong><small>{pet.species} · {pet.gender}</small></span><span className="pet-selected-icon">{pet.id === data.activeId ? <Check size={17} /> : <ArrowUpRight size={17} />}</span></button>)}</div></section>
    <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h2>{activePet.name}的健康趨勢</h2><p>最近 7 天 · {demo ? '模擬心率數據' : '尚無量測資料'}</p></div><TextLink to="/app/health">查看健康</TextLink></div>{demo ? <><div className="chart-number">{healthSeries(activePet.id).at(-1).heart}<small>bpm · 最新模擬心率</small></div><LineChart data={healthSeries(activePet.id)} /></> : <EmptyState title="從第一份健康資料開始" description="尚未連接裝置，你可以先在健康頁留下照護筆記。" action={<TextLink to="/app/health">新增觀察筆記</TextLink>} />}</section><section className="panel"><div className="panel-heading"><div><h2>照護小提醒</h2><p>把需要關心的事，輕輕記在這裡。</p></div><Bell size={21} /></div>{upcoming.length ? <div className="reminders">{upcoming.map(m => <Link to="/app/medical" key={m.id}><CalendarDays size={21} /><span><strong>{data.pets.find(p => p.id === m.petId)?.name} · 回診提醒</strong><small>{m.nextDate} · {m.clinic}</small></span><ArrowUpRight size={17} /></Link>)}</div> : <div className="calm-state"><span><Check size={25} /></span><h3>目前沒有待回診提醒</h3><p>新增醫療紀錄時填寫下次回診日期，<br />就會出現在這裡。</p><TextLink to="/app/medical">整理就醫紀錄</TextLink></div>}</section></div>
    <section className="panel"><div className="panel-heading"><div><h2>最近的照護足跡</h2><p>{activePet.name}的近期就醫紀錄</p></div><TextLink to="/app/medical">全部紀錄</TextLink></div>{records.length ? <div className="recent-records">{records.map(m => <Link to="/app/medical" key={m.id}><span className="record-icon"><ClipboardList size={19} /></span><div><strong>{m.reason}</strong><small>{m.clinic}</small></div><span className="tag">{m.type}</span><time>{m.date}</time><ArrowUpRight size={17} /></Link>)}</div> : <EmptyState title="還沒有就醫紀錄" action={<TextLink to="/app/medical">新增第一筆紀錄</TextLink>} />}</section>
    {adding && <Modal title="認識新的小夥伴" onClose={() => setAdding(false)}><p className="modal-description">為毛孩建立專屬的照護空間。標示 * 的欄位為必填。</p><form onSubmit={savePet} className="form-grid"><Field label="毛孩名字 *"><input name="name" required pattern=".*\S.*" maxLength="20" placeholder="例如：小豆" /></Field><Field label="寵物種類 *"><select name="species"><option>貓咪</option><option>狗狗</option><option>其他</option></select></Field><Field label="生日 *"><input type="date" name="birthday" required max={today} min="1980-01-01" /></Field><Field label="性別"><select name="gender"><option>女生</option><option>男生</option><option>未知</option></select></Field><Field label="品種"><input name="breed" maxLength="30" placeholder="可以稍後再補" /></Field><Field label="體重（kg） *"><input name="weight" type="number" min="0.1" max="300" step="0.1" required placeholder="4.8" /></Field><SubmitRow onClose={() => setAdding(false)} text="建立照護空間" /></form></Modal>}
  </>
}
