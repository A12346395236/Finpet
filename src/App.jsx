import { Route, Routes, Navigate } from 'react-router'
import { BrandLayout, PlatformLayout, RouteEffects } from './components/Layouts'
import { ActionLink } from './components/UI'
import Home from './pages/Home'
import Features from './pages/Features'
import About from './pages/About'
import Faq from './pages/Faq'
import Dashboard from './pages/Dashboard'
import Health from './pages/Health'
import Medical from './pages/Medical'
import Expenses from './pages/Expenses'

export default function App() {
  return <><RouteEffects /><Routes><Route element={<BrandLayout />}><Route index element={<Home />} /><Route path="features" element={<Features />} /><Route path="about" element={<About />} /><Route path="faq" element={<Faq />} /><Route path="*" element={<div className="not-found container"><span className="eyebrow">404 / A LITTLE DETOUR</span><h1>這條小路，還沒有毛孩的足跡。</h1><p>回到首頁，繼續探索 Finpet。</p><ActionLink to="/">返回首頁</ActionLink></div>} /></Route><Route path="app" element={<PlatformLayout />}><Route index element={<Navigate to="dashboard" replace />} /><Route path="dashboard" element={<Dashboard />} /><Route path="health" element={<Health />} /><Route path="medical" element={<Medical />} /><Route path="expenses" element={<Expenses />} /></Route></Routes></>
}
