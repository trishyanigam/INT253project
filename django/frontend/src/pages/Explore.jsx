import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import DestinationCard from '../components/DestinationCard.jsx'
import DestinationsMap from '../components/DestinationsMap.jsx'
import { Search, LayoutGrid, Map as MapIcon } from 'lucide-react'

const CATEGORIES = ['heritage','religious','adventure','nature','beach','hills','city','cultural','desert']
const BUDGETS = [{v:'',l:'Any budget'},{v:'budget',l:'Budget'},{v:'mid',l:'Mid-range'},{v:'lux',l:'Luxury'}]
const REGIONS = ['','North','South','East','West','Northeast','Central']

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const [data, setData] = useState({ results: [] })
  const [states, setStates] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('grid')
  const search = params.get('search') || ''
  const category = params.get('category') || ''
  const budget = params.get('budget_band') || ''
  const region = params.get('region') || ''
  const stateSlug = params.get('state') || ''
  const hidden = params.get('filter') === 'hidden-gems'

  useEffect(() => { api.get('/states/?page_size=50').then(r => setStates(r.data.results || [])) }, [])

  useEffect(() => {
    setLoading(true)
    const q = new URLSearchParams()
    if (search) q.set('search', search)
    if (category) q.set('category', category)
    if (budget) q.set('budget_band', budget)
    if (region) q.set('state__region', region)
    if (stateSlug) q.set('state__slug', stateSlug)
    if (hidden) q.set('is_hidden_gem', 'true')
    q.set('page_size', view === 'map' ? '100' : '24')
    api.get(`/destinations/?${q.toString()}`)
      .then(r => setData(r.data))
      .finally(() => setLoading(false))
  }, [search, category, budget, region, stateSlug, hidden, view])

  const update = (k, v) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v); else next.delete(k)
    setParams(next, { replace: true })
  }

  return (
    <div className="pt-28">
      <section className="section">
        <div className="eyebrow mb-3">Explore India</div>
        <h1 className="font-display text-6xl max-w-3xl mb-4">
          One country, a thousand journeys.
        </h1>
        <p className="text-char-soft max-w-2xl">
          From the salt desert of Kutch to the coral atolls of Lakshadweep — browse destinations across all 28 states and 8 union territories.
        </p>

        {/* Filter rail */}
        <div className="mt-10 glass rounded-full p-2 flex items-center gap-2">
          <div className="pl-4 pr-2"><Search size={16} className="text-char-soft"/></div>
          <input
            defaultValue={search}
            onBlur={e => update('search', e.target.value)}
            onKeyDown={e => e.key==='Enter' && update('search', e.target.value)}
            placeholder="Search destinations…"
            className="flex-1 bg-transparent outline-none text-sm py-2"/>
          <select className="input !py-2 !px-4 !w-auto" value={category} onChange={e=>update('category', e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
          </select>
          <select className="input !py-2 !px-4 !w-auto" value={budget} onChange={e=>update('budget_band', e.target.value)}>
            {BUDGETS.map(b => <option key={b.v} value={b.v}>{b.l}</option>)}
          </select>
          <select className="input !py-2 !px-4 !w-auto" value={region} onChange={e=>update('region', e.target.value)}>
            {REGIONS.map(r => <option key={r} value={r}>{r || 'All regions'}</option>)}
          </select>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 items-center">
          <button onClick={()=>update('filter', hidden ? '' : 'hidden-gems')}
                  className={`chip ${hidden ? '!bg-char !text-cream-50 !border-char' : ''}`}>
            ✨ Hidden gems
          </button>
          {states.slice(0,10).map(s => (
            <button key={s.slug} onClick={()=>update('state', stateSlug===s.slug ? '' : s.slug)}
                    className={`chip ${stateSlug===s.slug ? '!bg-olive !text-cream-50 !border-olive' : ''}`}>
              {s.name}
            </button>
          ))}
          <div className="ml-auto flex items-center bg-cream-100 rounded-full p-1">
            <button onClick={()=>setView('grid')}
                    className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1 transition ${view==='grid' ? 'bg-char text-cream-50' : 'text-char-soft hover:text-char'}`}>
              <LayoutGrid size={13}/> Grid
            </button>
            <button onClick={()=>setView('map')}
                    className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1 transition ${view==='map' ? 'bg-char text-cream-50' : 'text-char-soft hover:text-char'}`}>
              <MapIcon size={13}/> Map
            </button>
          </div>
        </div>
      </section>

      <section className="section mt-12">
        {loading ? (
          <div className="py-24 text-center text-char-soft">Loading destinations…</div>
        ) : data.results.length === 0 ? (
          <div className="py-24 text-center">
            <h3 className="font-display text-2xl mb-2">Nothing here yet.</h3>
            <p className="text-char-soft">Try widening your filters.</p>
          </div>
        ) : view === 'map' ? (
          <div>
            <div className="mb-4 flex items-center gap-3 text-xs text-char-soft">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-olive"/> featured</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-earth"/> hidden gem</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-char"/> other</span>
              <span className="ml-auto">{data.results.filter(d => d.latitude && d.longitude).length || 0} mapped destinations</span>
            </div>
            <DestinationsMap destinations={data.results} height={620}/>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.results.map(d => <DestinationCard key={d.id} d={d}/>)}
          </div>
        )}
      </section>
    </div>
  )
}
