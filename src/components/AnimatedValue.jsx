import { useLayoutEffect, useRef, useState } from 'react'

/** Visual interpolation only: assistive technology always receives the actual value. */
export default function AnimatedValue({ value }) {
  const final = String(value)
  const [display, setDisplay] = useState(final)
  const ref = useRef(null)
  useLayoutEffect(() => {
    const parts = final.match(/^(.*?)([-+]?\d[\d,]*(?:\.\d+)?)(.*?)$/)
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame, observer
    const finish = () => { cancelAnimationFrame(frame); setDisplay(final) }
    if (!parts || media.matches) { finish(); return }
    const number = Number(parts[2].replaceAll(',', ''))
    if (!Number.isFinite(number)) { finish(); return }
    const decimals = parts[2].split('.')[1]?.length || 0
    function animate() {
      const start = performance.now()
      function tick(now) {
        const progress = Math.min(1, (now - start) / 520)
        if (progress === 1) { setDisplay(final); return }
        const shown = number * (1 - (1 - progress) ** 3)
        const formatted = parts[2].includes(',') ? shown.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : shown.toFixed(decimals)
        setDisplay(parts[1] + formatted + parts[3])
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { observer.disconnect(); animate() } }, { threshold: .1 })
      observer.observe(ref.current)
    } else animate()
    media.addEventListener('change', finish)
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); media.removeEventListener('change', finish) }
  }, [final])
  return <span className="animated-value" ref={ref}><span aria-hidden="true">{display}</span><span className="sr-only">{final}</span></span>
}
