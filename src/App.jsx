import { Route, Routes, Navigate, Outlet } from 'react-router'
import { lazy, Suspense } from 'react'
import { BrandLayout, PlatformLayout, RouteEffects } from './components/Layouts'
import { ActionLink } from './components/UI'
import Home from './pages/Home'
import Features from './pages/Features'
import About from './pages/About'
import Faq from './pages/Faq'
import { PlatformSkeleton } from './components/Interactions'
import { EmptyPets } from './components/RecordForms'
import { usePets } from './data/store'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Health = lazy(() => import('./pages/Health'))
const Medical = lazy(() => import('./pages/Medical'))
const Expenses = lazy(() => import('./pages/Expenses'))
const Security = lazy(() => import('./pages/Security'))
const page = Component => <Suspense fallback={<PlatformSkeleton />}><Component /></Suspense>
function PetGuard() { const { activePet } = usePets(); return activePet ? <Outlet /> : <EmptyPets /> }

export default function App() {
  return <><RouteEffects /><Routes><Route element={<BrandLayout />}><Route index element={<Home />} /><Route path="features" element={<Features />} /><Route path="about" element={<About />} /><Route path="faq" element={<Faq />} /><Route path="security" element={page(Security)} /><Route path="*" element={<div className="not-found container"><span className="eyebrow">404 / A LITTLE DETOUR</span><h1>這條小路，還沒有毛孩的足跡。</h1><p>回到首頁，繼續探索 Finpet。</p><ActionLink to="/">返回首頁</ActionLink></div>} /></Route><Route path="app" element={<PlatformLayout />}><Route index element={<Navigate to="dashboard" replace />} /><Route path="dashboard" element={page(Dashboard)} /><Route element={<PetGuard />}><Route path="health" element={page(Health)} /><Route path="medical" element={page(Medical)} /><Route path="expenses" element={page(Expenses)} /></Route></Route></Routes></>
}
