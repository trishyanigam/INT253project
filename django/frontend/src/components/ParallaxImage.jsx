import { useEffect, useRef } from 'react'

/** Subtle parallax: the image translates slower than scroll. */
export default function ParallaxImage({ src, alt = '', className = '', speed = 0.15, scale = 1.15 }) {
  const wrap = useRef(null)
  const img = useRef(null)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      if (!wrap.current || !img.current) return
      const r = wrap.current.getBoundingClientRect()
      const vh = window.innerHeight || 800
      // relative position of element center to viewport center, -1 to 1
      const t = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / (vh)))
      img.current.style.transform = `translate3d(0, ${(-t) * 60 * speed * 4}px, 0) scale(${scale})`
    }
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) }
    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [speed, scale])
  return (
    <div ref={wrap} className={`overflow-hidden ${className}`}>
      <img ref={img} src={src} alt={alt} className="w-full h-full object-cover will-change-transform"/>
    </div>
  )
}
