import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router'
import { ArrowUpRight, PawPrint, X, Plus, Heart, ArrowRight } from 'lucide-react'
import { usePets } from '../data/store'

const modalLocks = new Set()
let rootWasInert = false
let originalOverflow = ''

export function Logo({ light = false }) {
  return <Link to="/" className={`logo ${light ? 'logo-light' : ''}`} aria-label="Finpet 首頁"><span className="logo-mark"><img src="/images/finpet-logo.png" alt="" /></span><span>Finpet</span></Link>
}
export function Avatar({ pet, large = false }) {
  return <span className={`avatar ${large ? 'avatar-lg' : ''} avatar-${pet?.avatar || 'paw'}`}>
    {pet?.photo ? <img className="uploaded-avatar" src={pet.photo} alt={`${pet.name}的頭像`} /> : ['cat', 'dog'].includes(pet?.avatar) ? <img src={pet.avatar === 'cat' ? '/images/health-preview.png' : '/images/pets-preview.png'} alt={`${pet.name}的照片`} /> : <PawPrint aria-hidden="true" />}
  </span>
}
export function ActionLink({ to = '/app/dashboard', children = '開始體驗', secondary = false, className = '' }) {
  return <Link to={to} className={`button ${secondary ? 'button-secondary' : ''} ${className}`}>{children}<ArrowUpRight size={18} aria-hidden="true" /></Link>
}
export function SectionHeading({ eyebrow, title, description, center = false }) {
  return <div className={`section-heading ${center ? 'text-center' : ''}`}><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}</div>
}
export function PageIntro({ eyebrow, title, description }) {
  return <section className="page-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p><PawPrint className="intro-paw" aria-hidden="true" /></section>
}
export function CTA() {
  return <section className="cta-section container"><div><span className="eyebrow">A LITTLE CARE, EVERY DAY</span><h2>牠的每一天，<br />都值得被好好照顧。</h2><p>讓 Finpet 陪你，把零散的紀錄變成安心的日常。</p></div><ActionLink>立即體驗 Finpet</ActionLink><PawPrint className="cta-paw" aria-hidden="true" /></section>
}
export function PetSelector() {
  const { data, selectPet } = usePets()
  return <label className="pet-select">正在照顧<select value={data.activeId} onChange={e => selectPet(e.target.value)}>{data.pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
}
export function AppHeading({ eyebrow, title, description, action, showPet = true }) {
  return <div className="app-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{showPet && <PetSelector />}{action}</div></div>
}
export function EmptyState({ title = '還沒有紀錄', description = '從第一筆紀錄開始，慢慢累積牠的日常。', action }) {
  return <div className="empty-state"><span className="empty-illustration" aria-hidden="true"><PawPrint size={30} /></span><h3>{title}</h3><p>{description}</p>{action}</div>
}
export function Modal({ title, children, onClose }) {
  const ref = useRef(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  const id = useId()
  useEffect(() => {
    const previous = document.activeElement
    const dialog = ref.current
    const backdrop = dialog.parentElement
    const root = document.getElementById('root')
    const lock = Symbol('modal')
    if (!modalLocks.size) { rootWasInert = root.inert; originalOverflow = document.body.style.overflow }
    modalLocks.add(lock)
    root.inert = true
    document.body.style.overflow = 'hidden'
    const focusable = () => [...dialog.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter(el => !el.disabled && el.getClientRects().length)
    ;(dialog.querySelector('input, select, textarea') || focusable()[0])?.focus()
    function handle(event) {
      if ([...document.querySelectorAll('.modal-backdrop:not(.modal-exit-ghost) .modal')].at(-1) !== dialog) return
      if (event.key === 'Escape') { event.preventDefault(); closeRef.current(); return }
      if (event.key !== 'Tab') return
      const elements = focusable()
      const first = elements[0], last = elements.at(-1)
      if (!dialog.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); return }
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', handle)
    return () => {
      modalLocks.delete(lock)
      if (!modalLocks.size) { root.inert = rootWasInert; document.body.style.overflow = originalOverflow }
      document.removeEventListener('keydown', handle)
      if (!backdrop.isConnected && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const ghost = backdrop.cloneNode(true)
        ghost.classList.add('modal-exit-ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true
        document.body.appendChild(ghost)
        setTimeout(() => ghost.remove(), 160)
      }
      if (previous?.isConnected) previous.focus()
      else document.getElementById('main-content')?.focus({ preventScroll: true })
    }
  }, [])
  return createPortal(<div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}><section ref={ref} className="modal" role="dialog" aria-modal="true" aria-labelledby={id}><div className="modal-title"><h2 id={id}>{title}</h2><button className="icon-button" aria-label="關閉視窗" onClick={onClose}><X size={22} /></button></div>{children}</section></div>, document.body)
}
export function Field({ label, children, wide = false }) {
  return <label className={`field ${wide ? 'field-wide' : ''}`}><span>{label}</span>{children}</label>
}
export function SubmitRow({ onClose, text = '儲存紀錄', busy = false }) {
  return <div className="form-actions"><button type="button" className="button button-secondary" onClick={onClose}>取消</button><button type="submit" className="button" disabled={busy}>{busy ? '檔案處理中…' : text}<Plus size={16} /></button></div>
}
export function Notice({ children }) { return <div className="notice"><Heart size={16} aria-hidden="true" /><span>{children}</span></div> }
export function TextLink({ to, children }) { return <Link className="text-link" to={to}>{children}<ArrowRight size={16} aria-hidden="true" /></Link> }
