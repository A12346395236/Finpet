import { useRef } from 'react'

export default function Tabs({ items, value, onChange, label, controls }) {
  const buttons = useRef([])
  function navigate(event, index) {
    let next
    if (event.key === 'ArrowRight') next = (index + 1) % items.length
    if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = items.length - 1
    if (next === undefined) return
    event.preventDefault()
    onChange(items[next].value)
    buttons.current[next]?.focus()
  }
  return <div className="record-tabs" role="tablist" aria-label={label}>{items.map((item, index) => <button key={item.value} ref={el => { buttons.current[index] = el }} type="button" role="tab" aria-selected={value === item.value} aria-controls={controls} tabIndex={value === item.value ? 0 : -1} onClick={() => onChange(item.value)} onKeyDown={event => navigate(event, index)}>{item.label}</button>)}</div>
}
