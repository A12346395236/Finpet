import AnimatedValue from '../components/AnimatedValue'
import { DeletePetDialog, EmptyPets } from '../components/RecordForms'
import { useFeedback } from '../components/Interactions'
import { useState } from 'react'
import { Link } from 'react-router'
import { Plus, HeartPulse, Wallet, ClipboardList, ArrowUpRight, Bell, CalendarDays, Check } from 'lucide-react'
import { usePets } from '../data/store'
import { localDate, money } from '../data/seed'
import { byDate, dailySeries, latestMetric, metrics, sumExpenses, daysBefore } from '../data/model'
import { AppHeading, Avatar, TextLink, EmptyState } from '../components/UI'
import { PetForm, HealthForm, MedicalForm, ExpenseForm, Feedback, PetProfile } from '../components/RecordForms'
import { LineChart } from '../components/Charts'

function DashboardContent() {
  const { data, activePet, selectPet } = usePets()
  const [dialog, setDialog] = useState(null)
  const [deletePet, setDeletePet] = useState(false)
  const [message, setMessage] = useFeedback()
  const today = localDate(), month = today.slice(0, 7)
  const health = byDate(data.health.filter(h => h.petId === activePet.id))
  const records = byDate(data.medical.filter(m => m.petId === activePet.id))
  const total = sumExpenses(data.expenses.filter(e => e.petId === activePet.id && e.date.startsWith(month)))
  const upcoming = records.filter(m => m.nextDate && !m.followUpDone && m.nextDate >= today).sort((a, b) => a.nextDate.localeCompare(b.nextDate))
  const todayVisits = upcoming.filter(m => m.nextDate === today)
  const todayHealth = health.some(h => h.date === today)
  const series = dailySeries(health.filter(h => h.date >= daysBefore(6)))
  const last = health[0]
  function saved(text, record) { setDialog(null); setMessage(text); if (record?.petId) selectPet(record.petId) }
  return <>
    <AppHeading eyebrow="A LITTLE CARE, EVERY DAY" title="今天，也一起好好照顧牠。" description={`${today} · ${activePet.name}的日常照護總覽。`} action={<button className="button" onClick={() => setDialog('pet')}><Plus size={18} />新增寵物</button>} />
    <Feedback message={message} />
    <section className="dashboard-welcome"><div><span className="eyebrow">EVERY MOMENT MATTERS</span><h2>多一點了解，<br />多一份安心陪伴。</h2><p>不必一次做到完美，<br />從記下今天的小事開始。</p><TextLink to="/app/health">看看{activePet.name}的日常</TextLink></div><div className="welcome-pet"><Avatar pet={activePet} large /><span><HeartPulse size={17} />{activePet.name}的照護空間</span></div></section>
    <section className="panel pets-panel"><div className="panel-heading"><div><h2>我的毛孩</h2><p>切換小夥伴，下方的健康、支出與醫療資訊會一起更新。</p></div><span className="muted">{data.pets.length} 位成員</span></div><div className="pet-cards">{data.pets.map(pet => <button key={pet.id} className={`pet-card ${pet.id === data.activeId ? 'selected' : ''}`} aria-pressed={pet.id === data.activeId} onClick={() => selectPet(pet.id)}><Avatar pet={pet} /><span><strong>{pet.name}</strong><small>{pet.species} · {pet.gender}</small></span><span className="pet-selected-icon">{pet.id === data.activeId ? <Check size={17} /> : <ArrowUpRight size={17} />}</span></button>)}</div></section>
    <PetProfile pet={activePet} health={health} onEdit={() => setDialog('editPet')} onDelete={() => setDeletePet(true)} />
    <section className="quick-actions" aria-label="快速操作">{[['pet', Plus, '新增寵物'], ['health', HeartPulse, '新增健康紀錄'], ['medical', ClipboardList, '新增醫療紀錄'], ['expense', Wallet, '新增支出']].map(([kind, Icon, title]) => <button key={kind} onClick={() => setDialog(kind)}><Icon size={20} /><span>{title}</span><Plus size={15} /></button>)}</section>
    <section className="stats-grid" aria-label={`${activePet.name}的照護資料摘要`}>{[[Wallet, '本月寵物支出', money(total), `${activePet.name} · ${month}`], [ClipboardList, '醫療紀錄', `${records.length}`, '筆照護足跡'], [Bell, '今日回診提醒', `${todayVisits.length}`, '筆已設定的回診']].map(([Icon, label, value, caption]) => <article className="stat-card" key={label}><span className="stat-icon"><Icon size={22} /></span><div><span>{label}</span><strong><AnimatedValue value={value} /><small>{caption}</small></strong></div></article>)}</section>
    <div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><h2>最近一次健康紀錄</h2><p>{last ? `${activePet.name} · ${last.date} · ${last.source === 'demo' ? '示範資料' : '手動記錄'}` : `${activePet.name} · 尚無資料`}</p></div><TextLink to="/app/health">查看健康</TextLink></div>{last ? <><div className="latest-health-grid">{Object.entries(metrics).map(([key, metric]) => <div key={key}><span>{metric.label}</span><strong>{last[key] === null ? '尚無資料' : last[key]}<small>{last[key] !== null && metric.unit}</small></strong></div>)}</div>{latestMetric(health, 'heart') && <LineChart data={series} compact />}</> : <EmptyState title="尚無資料" description="還沒有健康紀錄。量測後可手動新增，不會自動判定健康狀態。" action={<button className="button button-secondary" onClick={() => setDialog('health')}>新增健康紀錄</button>} />}</section>
    <section className="panel"><div className="panel-heading"><div><h2>今日照護提醒</h2><p>{activePet.name} · {today}</p></div><Bell size={21} /></div><div className="reminders"><button className="reminder-button" onClick={() => setDialog('health')}><HeartPulse size={20} /><span><strong>{todayHealth ? '今天已有健康紀錄' : '今天尚未新增健康紀錄'}</strong><small>{todayHealth ? '可補充其他量測項目' : '量測後再留下數據或到健康頁記筆記'}</small></span><Plus size={16} /></button>{upcoming.slice(0, 3).map(m => <Link to="/app/medical" key={m.id}><CalendarDays size={20} /><span><strong>{m.nextDate === today ? '今天回診' : '即將回診'} · {m.clinic}</strong><small>{m.nextDate} · {m.reason}</small></span><ArrowUpRight size={16} /></Link>)}</div>{!todayVisits.length && <p className="reminder-caption">今天沒有已設定的回診提醒。</p>}</section></div>
    <section className="panel"><div className="panel-heading"><div><h2>最近的照護足跡</h2><p>{activePet.name}的近期就醫紀錄</p></div><TextLink to="/app/medical">全部紀錄</TextLink></div>{records.length ? <div className="recent-records">{records.slice(0, 3).map(m => <Link to="/app/medical" key={m.id}><span className="record-icon"><ClipboardList size={19} /></span><div><strong>{m.reason}</strong><small>{m.clinic}</small></div><span className="tag">{m.type}</span><time>{m.date}</time><ArrowUpRight size={17} /></Link>)}</div> : <EmptyState title="尚無醫療紀錄" action={<button className="button button-secondary" onClick={() => setDialog('medical')}>新增醫療紀錄</button>} />}</section>
    {deletePet && <DeletePetDialog pet={activePet} onClose={() => setDeletePet(false)} />}
    {['pet', 'editPet'].includes(dialog) && <PetForm record={dialog === 'editPet' ? activePet : undefined} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog === 'health' && <HealthForm defaultPetId={activePet.id} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog === 'medical' && <MedicalForm defaultPetId={activePet.id} onClose={() => setDialog(null)} onSaved={saved} />}
    {dialog === 'expense' && <ExpenseForm defaultPetId={activePet.id} onClose={() => setDialog(null)} onSaved={saved} />}
  </>
}

export default function Dashboard() { const { activePet } = usePets(); return activePet ? <DashboardContent key={activePet.id} /> : <EmptyPets /> }
