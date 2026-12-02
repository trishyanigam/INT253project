import { Star } from 'lucide-react'

export function StarDisplay({ value = 0, count, size = 14, showCount = true, className = '' }) {
  const v = Number(value) || 0
  const stars = Array.from({ length: 5 }).map((_, i) => {
    const filled = v >= i + 1
    const half = !filled && v > i && v < i + 1
    return (
      <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
        <Star size={size} className="text-sand-dark" strokeWidth={1.5}/>
        {(filled || half) && (
          <span className="absolute inset-0 overflow-hidden" style={{ width: half ? '50%' : '100%' }}>
            <Star size={size} className="text-olive-dark fill-olive-dark" strokeWidth={1.5}/>
          </span>
        )}
      </span>
    )
  })
  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className="inline-flex items-center gap-[2px]">{stars}</span>
      {v > 0 && <span className="text-xs text-char-soft tabular-nums">{v.toFixed(1)}</span>}
      {showCount && count != null && <span className="text-xs text-char-soft">({count})</span>}
    </span>
  )
}

export function StarPicker({ value, onChange, size = 24 }) {
  return (
    <div className="inline-flex items-center gap-1">
      {[1,2,3,4,5].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)}
                className="transition-transform hover:scale-110" aria-label={`${n} stars`}>
          <Star size={size} strokeWidth={1.5}
            className={n <= value ? 'text-olive-dark fill-olive-dark' : 'text-sand-dark'}/>
        </button>
      ))}
      <span className="ml-2 text-sm text-char-soft">{value ? `${value}/5` : 'pick a rating'}</span>
    </div>
  )
}
