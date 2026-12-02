import { useEffect, useRef, useState } from 'react'

/**
 * Hook: becomes true the first time the element enters the viewport.
 */
export function useInView({ threshold = 0.15, rootMargin = '0px 0px -80px 0px' } = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { setInView(true); io.unobserve(e.target) }
      })
    }, { threshold, rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, rootMargin])
  return [ref, inView]
}

/**
 * Wrapper that reveals its children with a direction + stagger.
 *   <Reveal><h2>…</h2></Reveal>
 *   <Reveal delay={120} y={32}>…</Reveal>
 */
export default function Reveal({
  as: Tag = 'div',
  children, className = '', delay = 0, y = 24, x = 0, duration = 900, once = true, ...rest
}) {
  const [ref, inView] = useInView()
  const style = {
    transition: `opacity ${duration}ms cubic-bezier(.22,.9,.3,1) ${delay}ms, transform ${duration}ms cubic-bezier(.22,.9,.3,1) ${delay}ms`,
    opacity: inView ? 1 : 0,
    transform: inView ? 'translate3d(0,0,0)' : `translate3d(${x}px, ${y}px, 0)`,
    willChange: 'opacity, transform',
  }
  return (
    <Tag ref={ref} style={style} className={className} {...rest}>
      {children}
    </Tag>
  )
}

/** A child-aware stagger: each direct child is wrapped in its own reveal with increasing delay. */
export function Stagger({ children, step = 90, y = 24, duration = 900, className = '', as: Tag = 'div' }) {
  const kids = Array.isArray(children) ? children : [children]
  return (
    <Tag className={className}>
      {kids.map((c, i) => (
        <Reveal key={i} delay={i * step} y={y} duration={duration}>{c}</Reveal>
      ))}
    </Tag>
  )
}
