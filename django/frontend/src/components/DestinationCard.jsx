import { Link } from 'react-router-dom'
import { MapPin, Sparkles } from 'lucide-react'

export default function DestinationCard({ d, variant='default' }) {
  if (variant === 'wide') {
    return (
      <Link to={`/destinations/${d.slug}`} className="group card flex flex-col md:flex-row">
        <div className="md:w-5/12 aspect-[4/3] md:aspect-auto overflow-hidden">
          <img src={d.hero_image} alt={d.name}
               className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-[1200ms] ease-out-soft"/>
        </div>
        <div className="p-7 md:p-10 flex flex-col justify-between md:w-7/12">
          <div>
            <div className="eyebrow mb-3">{d.region} · {d.category}</div>
            <h3 className="font-display text-3xl md:text-4xl mb-3">{d.name}</h3>
            <p className="text-char-soft max-w-prose">{d.tagline}</p>
          </div>
          <div className="mt-6 flex items-center justify-between">
            <span className="chip"><MapPin size={12}/> {d.state_name}</span>
            <span className="text-sm text-char-soft">from ₹{d.estimated_budget_per_day}/day</span>
          </div>
        </div>
      </Link>
    )
  }
  return (
    <Link to={`/destinations/${d.slug}`} className="group card block">
      <div className="relative aspect-[4/5] overflow-hidden">
        <img src={d.hero_image} alt={d.name}
             className="h-full w-full object-cover group-hover:scale-[1.06] transition-transform duration-[1200ms] ease-out-soft"/>
        <div className="absolute inset-0 hero-gradient"/>
        {d.is_hidden_gem && (
          <span className="absolute top-4 left-4 glass !shadow-none px-3 py-1 rounded-full text-[11px] flex items-center gap-1">
            <Sparkles size={12}/> Hidden gem
          </span>
        )}
        <div className="absolute bottom-5 left-5 right-5 text-cream-50">
          <div className="text-[11px] uppercase tracking-[0.25em] opacity-80">{d.state_name}</div>
          <h3 className="font-display text-2xl leading-tight mt-1">{d.name}</h3>
        </div>
      </div>
      <div className="px-5 py-4 flex items-center justify-between">
        <span className="chip capitalize">{d.category}</span>
        <span className="text-xs text-char-soft">₹{d.estimated_budget_per_day}/day</span>
      </div>
    </Link>
  )
}
