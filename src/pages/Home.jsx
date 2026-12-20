import { Link } from 'react-router'
import { ArrowRight, Heart, HeartPulse, ClipboardList, Wallet, PawPrint, Sparkles, Plus, Check, Search, ChartNoAxesCombined } from 'lucide-react'
import { ActionLink, Avatar, CTA, SectionHeading, TextLink } from '../components/UI'
import { HealthPreview } from '../components/Previews'
import { makeSeed } from '../data/seed'

export default function Home() {
  return <>
    <section className="home-hero"><div className="container hero-grid"><div className="hero-copy"><span className="eyebrow hero-eyebrow"><span /> FOR PETS. FOR THE PEOPLE WHO LOVE THEM.</span><h1>把牠的健康與生活，<br /><span>好好放在心上。</span><Heart className="hero-heart" aria-hidden="true" /></h1><p>牠的日常，值得更用心的陪伴。<br />從健康、就醫紀錄到照護支出，<br className="mobile-only" />讓 Finpet 陪你一起整理。</p><div className="hero-actions"><ActionLink>開始體驗 Finpet</ActionLink><Link to="/features" className="hero-more">認識我們的功能<ArrowRight size={17} /></Link></div><div className="hero-trust"><span><Check size={14} />多寵家庭也能輕鬆管理</span><span><Check size={14} />免註冊體驗</span></div></div><div className="hero-visual" aria-label="Finpet 平台與寵物照片預覽"><div className="hero-orbit" /><div className="pet-photo-wrap"><Avatar pet={makeSeed().pets[0]} large /><span className="pet-photo-label"><Heart size={14} fill="currentColor" />牠的每一天，都很重要</span></div><HealthPreview hero /><span className="floating-note"><span><PawPrint size={20} /></span><span>一站整理，安心陪伴。<small>A little care goes a long way.</small></span></span><Sparkles className="hero-sparkle" size={33} aria-hidden="true" /></div></div><div className="container hero-bottom"><span>用一點記錄，換更多安心。</span><span>HEALTH <i /> RECORDS <i /> EVERYDAY CARE</span><a href="#care-start" aria-label="往下認識 Finpet">往下探索 ↓</a></div></section>
    <section id="care-start" className="section container" data-reveal><SectionHeading eyebrow="WE UNDERSTAND YOUR EVERYDAY" title="照顧牠的心意，不該散落各處。" description="不是不夠用心，只是照護的小事，真的很多。" center /><div className="pain-grid">{[
      [HeartPulse, '健康變化，總是靠印象？', '體溫、活動和日常狀態分散記錄，想回顧時卻無從找起。', '01'],
      [Search, '看診前，還在翻找紀錄？', '上次檢查的日期、用過的藥，總在需要時才發現沒整理。', '02'],
      [Wallet, '這個月，又花了多少？', '飼料、醫療與用品，一筆筆小開銷，也需要被好好看見。', '03'],
    ].map(([Icon, title, text, n]) => <article className="pain-card" key={n}><div><Icon size={25} /><span>{n}</span></div><h3>{title}</h3><p>{text}</p></article>)}</div></section>
    <section className="features-home section"><div className="container"><div className="section-top"><SectionHeading eyebrow="ONE SPACE, MORE PEACE OF MIND" title={<>一個地方，<br />收好牠生活裡的重要小事。</>} /><TextLink to="/features">探索所有功能</TextLink></div><div className="feature-grid">{[
      [HeartPulse, '健康追蹤', '看見每一天的小變化', '透過清楚的趨勢圖與觀察筆記，陪你更了解牠的日常。', '/app/health', 'green'],
      [ClipboardList, '醫療管理', '每次照護，都有跡可循', '把就醫、疫苗與用藥紀錄依時間整理，回顧更從容。', '/app/medical', 'yellow'],
      [ChartNoAxesCombined, '支出紀錄', '讓照顧也能有好規劃', '分類整理日常開銷，看懂每一筆為牠付出的心意。', '/app/expenses', 'pink'],
    ].map(([Icon, title, subtitle, desc, path, color]) => <Link key={title} to={path} className={`feature-card feature-${color}`}><span className="feature-icon"><Icon size={28} /></span><small>{title}</small><h3>{subtitle}</h3><p>{desc}</p><span className="feature-card-bottom">進入體驗<ArrowUpRightIcon /></span></Link>)}</div></div></section>
    <section className="section container steps-section" data-reveal><SectionHeading eyebrow="SMALL STEPS, BETTER CARE" title="從今天開始，慢慢記錄。" description="三個簡單步驟，把用心變成習慣。" center /><div className="steps-grid">{[[Plus, '01', '建立寵物資料', '認識毛孩，建立專屬的照護空間。'], [ClipboardList, '02', '記錄生活點滴', '留下健康、就醫與日常花費。'], [Heart, '03', '查看照護資訊', '回顧變化，陪牠走過每個日常。']].map(([Icon, n, title, desc]) => <article key={n}><span className="step-icon"><Icon size={27} /><b>{n}</b></span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
    <section className="preview-home section"><div className="container preview-home-grid"><div><SectionHeading eyebrow="A SNEAK PEEK INTO FINPET" title={<>讓照護資訊，<br />變得一目瞭然。</>} description="少一點資訊的混亂，多一點陪伴的從容。清楚的卡片與圖表，讓重要的事自然浮現。" /><ul className="check-list"><li><Check />健康趨勢，清楚看見</li><li><Check />醫療歷程，隨時回顧</li><li><Check />照護支出，分類整理</li></ul><ActionLink secondary>看看我的照護空間</ActionLink></div><HealthPreview /></div></section>
    <CTA />
  </>
}
function ArrowUpRightIcon() { return <span className="circle-arrow"><ArrowRight size={19} style={{ transform: 'rotate(-45deg)' }} /></span> }
