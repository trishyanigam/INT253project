import { useEffect, useRef, useState } from 'react'
import { useInView } from './Reveal.jsx'

/** Count-up when scrolled into view. */
export default function Counter({ to = 0, duration = 1500, suffix = '', prefix = '', className = '' }) {
  const [ref, inView] = useInView()
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    let raf = 0
    let startTs = null
    const from = 0
    const tick = (t) => {
      if (startTs == null) startTs = t
      const p = Math.min(1, (t - startTs) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.round(from + (to - from) * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, to, duration])
  return (
    <span ref={ref} className={className}>
      {prefix}{val.toLocaleString('en-IN')}{suffix}
    </span>
  )
}
