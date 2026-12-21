import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Menu, X, ArrowUpRight, LayoutDashboard, HeartPulse, ClipboardList, Wallet, ArrowLeft, PawPrint, ShieldCheck } from 'lucide-react'
import { Logo } from './UI'
import { usePets } from '../data/store'

const publicLinks = [['/', '首頁'], ['/features', '功能介紹'], ['/about', '關於我們'], ['/faq', '常見問題'], ['/security', '安全展示']]
const appLinks = [['/app/dashboard', '照護總覽', LayoutDashboard], ['/app/health', '寵物健康', HeartPulse], ['/app/medical', '醫療紀錄', ClipboardList], ['/app/expenses', '支出管理', Wallet]]

export function RouteEffects() {
  const { pathname, hash } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    const label = [...publicLinks, ...appLinks].find(([path]) => path === pathname)?.[1] || '找不到頁面'
    document.title = `${label}｜Finpet 一站式寵物管理平台`
    let anchor
    try { anchor = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null } catch { anchor = null }
    if (anchor) anchor.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
    else window.scrollTo({ top: 0, behavior: 'instant' })
    if (!first.current) document.getElementById('main-content')?.focus({ preventScroll: true })
    first.current = false
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target) } }), { threshold: .08 })
    document.querySelectorAll('[data-reveal]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [pathname, hash])
  return null
}
function PageView() { const { pathname } = useLocation(); return <div className="page-view" key={pathname}><Outlet /></div> }

export function BrandLayout() {
  const [open, setOpen] = useState(false)
  const menuButton = useRef(null)
  useEffect(() => {
    if (!open) return
    const escape = event => { if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus() } }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  return <div className="brand-site"><a className="skip-link" href="#main-content">跳至主要內容</a><header className="brand-header"><div className="container header-inner"><Logo /><button ref={menuButton} className="icon-button mobile-menu" aria-label={open ? '關閉導覽選單' : '開啟導覽選單'} aria-expanded={open} aria-controls="brand-nav" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button><nav id="brand-nav" className={open ? 'public-nav is-open' : 'public-nav'} aria-label="品牌官網導覽">{publicLinks.map(([path, label]) => <NavLink key={path} to={path} end={path === '/'}>{label}</NavLink>)}<Link to="/app/dashboard" className="button nav-cta">體驗平台<ArrowUpRight size={17} /></Link></nav></div></header>
    <main id="main-content" tabIndex="-1"><PageView /></main>
    <footer className="site-footer"><div className="container footer-top"><div><Logo /><p>把牠的健康與生活，<br />好好放在心上。</p></div><div className="footer-links"><span>探索 Finpet</span><Link to="/features">功能介紹</Link><Link to="/about">關於我們</Link><Link to="/faq">常見問題</Link><Link to="/security">安全展示</Link></div><div className="footer-note"><PawPrint size={30} /><p>陪伴，是每天的一點點用心。</p><Link to="/app/dashboard">開始你的照護日常 ↗</Link></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} Finpet. Made with care.</span><span>概念展示網站 · 使用模擬資料</span></div></footer>
  </div>
}
export function PlatformLayout() {
  const { warning } = usePets()
  return <div className="platform"><a className="skip-link" href="#main-content">跳至主要內容</a><aside className="app-sidebar"><Logo /><span className="sidebar-label">毛孩的日常照護站</span><nav aria-label="管理平台導覽">{appLinks.map(([to, label, Icon]) => <NavLink key={to} to={to}><Icon size={20} />{label}</NavLink>)}</nav><div className="sidebar-care"><PawPrint /><strong>每一筆，都是關心。</strong><p>慢慢記錄，讓陪伴更安心。</p></div><Link to="/security" className="security-sidebar-link"><ShieldCheck size={16} />指紋概念展示</Link><Link to="/" className="back-home"><ArrowLeft size={17} />返回品牌官網</Link></aside>
    <div className="app-body"><header className="app-topbar"><span><PawPrint size={17} />FINPET CARE SPACE</span><div><span className="demo-badge">體驗模式</span><Link to="/faq"><ShieldCheck size={16} />資料保存說明</Link></div></header><main id="main-content" tabIndex="-1" className="app-main">{warning && <div className="storage-warning" role="status">{warning}</div>}<PageView /><p className="app-footnote">本平台支援示範與手動記錄；資料保存在目前瀏覽器，不提供醫療診斷。</p></main></div>
    <nav className="app-mobile-nav" aria-label="手機平台導覽">{appLinks.map(([to, label, Icon]) => <NavLink key={to} to={to}><Icon size={21} /><span>{label}</span></NavLink>)}<Link to="/"><ArrowLeft size={21} /><span>品牌官網</span></Link></nav>
  </div>
}
