import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import {
  Search, MapPin, Calendar, Users, Map as MapIcon, LayoutGrid,
  Star, Clock, Languages, Zap, Compass, Car, Hotel, Home as HomeIcon,
  Mountain, Sparkles, ArrowRight,
} from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import { StarDisplay } from '../components/StarRating.jsx'

const KINDS = ['', 'hotel', 'homestay', 'guide', 'transport', 'activity']
const LABEL = {
  hotel: 'Hotels & resorts', homestay: 'Homestays',
  guide: 'Guides', transport: 'Transport', activity: 'Activities',
}
const KIND_ICON = { hotel: Hotel, homestay: HomeIcon, guide: Compass, transport: Car, activity: Mountain }

export default function Stays() {
  const { user } = useAuth()
  const [kind, setKind] = useState('')
  const [items, setItems] = useState([])
  const [dests, setDests] = useState([])
  const [view, setView] = useState('grid')

  // Search state
  const [where, setWhere] = useState('')
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [applied, setApplied] = useState({ where: '', checkIn: '', checkOut: '', guests: 1 })

  // Trip-connected
  const [bookings, setBookings] = useState([])
  const [itineraries, setItineraries] = useState([])

  useEffect(() => {
    api.get('/destinations/?page_size=100')
      .then(r => setDests(r.data.results || [])).catch(()=>{})
    if (user) {
      api.get('/bookings/?page_size=50').then(r => setBookings(r.data.results || [])).catch(()=>{})
      api.get('/itineraries/?page_size=50').then(r => setItineraries(r.data.results || [])).catch(()=>{})
    }
  }, [user?.id])

  useEffect(() => {
    const p = new URLSearchParams()
    if (kind) p.set('kind', kind)
    if (applied.where) p.set('destination__slug', applied.where)
    if (applied.checkIn && applied.checkOut) {
      p.set('check_in', applied.checkIn)
      p.set('check_out', applied.checkOut)
    }
    if (applied.guests > 1) p.set('guests', applied.guests)
    api.get(`/listings/?${p.toString()}`)
      .then(r => setItems(r.data.results || []))
      .catch(() => setItems([]))
  }, [kind, applied])

  const today = new Date().toISOString().slice(0, 10)
  const tripContext = useMemo(() => {
    const live = itineraries.find(i => (i.status || 'active') === 'active'
      && i.start_date && i.end_date && i.start_date <= today && i.end_date >= today)
    if (live) return makeTripCtx(live, 'live')
    const nextItin = itineraries
      .filter(i => (i.status || 'active') === 'active' && i.start_date && i.start_date > today)
      .sort((a,b) => a.start_date.localeCompare(b.start_date))[0]
    if (nextItin) return makeTripCtx(nextItin, 'upcoming')
    const nextBooking = bookings
      .filter(b => b.status === 'confirmed' && b.start_date > today)
      .sort((a,b) => a.start_date.localeCompare(b.start_date))[0]
    if (nextBooking) return null
    return null
  }, [bookings, itineraries])

  const [tripListings, setTripListings] = useState([])
  useEffect(() => {
    if (!tripContext?.slug) { setTripListings([]); return }
    const p = new URLSearchParams()
    p.set('destination__slug', tripContext.slug)
    p.set('check_in', tripContext.start_date)
    p.set('check_out', tripContext.end_date)
    api.get(`/listings/?${p.toString()}`)
      .then(r => setTripListings((r.data.results || []).slice(0, 6)))
      .catch(() => setTripListings([]))
  }, [tripContext?.slug, tripContext?.start_date, tripContext?.end_date])

  const runSearch = () => setApplied({ where, checkIn, checkOut, guests })
  const clearSearch = () => {
    setWhere(''); setCheckIn(''); setCheckOut(''); setGuests(1)
    setApplied({ where: '', checkIn: '', checkOut: '', guests: 1 })
  }
  const activeFilterCount =
    (applied.where ? 1 : 0) +
    (applied.checkIn && applied.checkOut ? 1 : 0) +
    (applied.guests > 1 ? 1 : 0)

  return (
    <div className="pt-28 pb-20">
      {/* ── Header ── */}
      <section className="section">
        <div className="eyebrow mb-3">Stays, guides & experiences</div>
        <h1 className="font-display text-6xl max-w-3xl">The whole ground game, in one place.</h1>
        <p className="mt-4 text-char-soft max-w-2xl">
          Hotels, homestays, local guides, transport providers and curated activities — hand-picked from across India.
        </p>
      </section>

      {/* ── Trip-connected rail ── */}
      {tripContext && tripListings.length > 0 && (
        <section className="section mt-10">
          <div className="rounded-2xl bg-cream-100 border border-sand/40 p-6">
            <div className="flex items-end justify-between flex-wrap gap-3 mb-5">
              <div>
                <div className="eyebrow mb-1 flex items-center gap-2">
                  <Sparkles size={12}/> {tripContext.state === 'live' ? 'For your current trip' : 'For your next trip'}
                </div>
                <h2 className="font-display text-3xl">
                  Stays around <em className="not-italic text-olive-dark">{tripContext.destination_name}</em>
                </h2>
                <p className="text-xs text-char-soft mt-1">
                  {tripContext.start_date} → {tripContext.end_date} · available on your dates
                </p>
              </div>
              <Link to={`/stays?dest=${tripContext.slug}`}
                    onClick={() => { setWhere(tripContext.slug); setCheckIn(tripContext.start_date); setCheckOut(tripContext.end_date); setApplied({ where: tripContext.slug, checkIn: tripContext.start_date, checkOut: tripContext.end_date, guests }); window.scrollTo({top: 400, behavior:'smooth'}) }}
                    className="text-xs text-char-soft hover:text-char underline">
                See all in {tripContext.destination_name} →
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2 snap-x">
              {tripListings.map(l => (
                <Link key={l.id} to={`/listings/${l.slug}`}
                      className="shrink-0 w-64 bg-cream-50 rounded-xl overflow-hidden border border-sand/30 hover:border-char/30 transition snap-start">
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={l.hero_image} alt="" className="w-full h-full object-cover"/>
                  </div>
                  <div className="p-4">
                    <div className="eyebrow mb-1 text-[10px]">{LABEL[l.kind]}</div>
                    <h4 className="font-display text-lg leading-tight line-clamp-1">{l.title}</h4>
                    <div className="mt-2 text-xs text-char-soft">
                      ₹{l.price_per_unit_inr.toLocaleString('en-IN')} <span className="opacity-60">{l.unit_label}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Search bar ── */}
      <section className="section mt-10">
        <div className="card p-4 md:p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <Field label="Where" className="md:col-span-4">
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-char-soft shrink-0"/>
                <select value={where} onChange={e => setWhere(e.target.value)}
                        className="input !border-0 !px-0 !py-1 flex-1 bg-transparent">
                  <option value="">Anywhere in India</option>
                  {dests.map(d => <option key={d.id} value={d.slug}>{d.name}, {d.state_name}</option>)}
                </select>
              </div>
            </Field>
            <Field label="Check in" className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-char-soft shrink-0"/>
                <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                       className="input !border-0 !px-0 !py-1 flex-1 bg-transparent" min={today}/>
              </div>
            </Field>
            <Field label="Check out" className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Calendar size={14} className="text-char-soft shrink-0"/>
                <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                       className="input !border-0 !px-0 !py-1 flex-1 bg-transparent" min={checkIn || today}/>
              </div>
            </Field>
            <Field label="Guests" className="md:col-span-2">
              <div className="flex items-center gap-2">
                <Users size={14} className="text-char-soft shrink-0"/>
                <input type="number" min="1" max="20" value={guests}
                       onChange={e => setGuests(Math.max(1, parseInt(e.target.value) || 1))}
                       className="input !border-0 !px-0 !py-1 w-full bg-transparent"/>
              </div>
            </Field>
            <div className="md:col-span-2 flex gap-2">
              <button onClick={runSearch} className="btn btn-primary flex-1 !py-3">
                <Search size={14}/> Search
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between flex-wrap gap-3 border-t border-sand/40 pt-4">
            {/* Kind chips */}
            <div className="flex flex-wrap gap-2">
              {KINDS.map(k => (
                <button key={k||'all'} onClick={() => setKind(k)}
                        className={`chip text-xs ${kind===k ? '!bg-char !text-cream-50 !border-char':''}`}>
                  {k ? LABEL[k] : 'All kinds'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              {activeFilterCount > 0 && (
                <button onClick={clearSearch} className="text-xs text-char-soft hover:text-char underline">
                  Clear filters ({activeFilterCount})
                </button>
              )}
              {/* View toggle */}
              <div className="inline-flex bg-cream-100 rounded-full p-1 border border-sand/40">
                <button onClick={() => setView('grid')}
                        className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 ${view==='grid'?'bg-char text-cream-50':'text-char-soft'}`}>
                  <LayoutGrid size={12}/> List
                </button>
                <button onClick={() => setView('map')}
                        className={`px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 ${view==='map'?'bg-char text-cream-50':'text-char-soft'}`}>
                  <MapIcon size={12}/> Map
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Results ── */}
      <section className="section mt-10">
        {items.length === 0 ? (
          <div className="py-24 text-center">
            <h3 className="font-display text-2xl mb-2">Nothing matches that search.</h3>
            <p className="text-char-soft">Try different dates, a different place, or clear the filters.</p>
          </div>
        ) : view === 'map' ? (
          <ListingsMap items={items}/>
        ) : (
          <>
            <div className="text-xs text-char-soft mb-4">{items.length} result{items.length === 1 ? '' : 's'}</div>
            <div className="space-y-6">
              {renderGroups(items)}
            </div>
          </>
        )}
      </section>
    </div>
  )
}

/* ────────── Grouped rendering: kind-specific card shapes ────────── */
function renderGroups(items) {
  const groups = {}
  for (const l of items) (groups[l.kind] ||= []).push(l)
  const order = ['hotel', 'homestay', 'guide', 'activity', 'transport']
  return order.filter(k => groups[k]?.length).map(k => (
    <GroupBlock key={k} kind={k} items={groups[k]}/>
  ))
}

function GroupBlock({ kind, items }) {
  const Icon = KIND_ICON[kind] || Hotel
  const isStay = kind === 'hotel' || kind === 'homestay'
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Icon size={14} className="text-olive-dark"/>
        <div className="eyebrow">{LABEL[kind]}</div>
        <div className="flex-1 border-t border-sand/50"/>
        <span className="text-xs text-char-soft">{items.length}</span>
      </div>
      <div className={isStay
        ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-6'
        : kind === 'guide'
        ? 'grid sm:grid-cols-2 md:grid-cols-4 gap-5'
        : 'space-y-4'
      }>
        {items.map(l => (
          isStay ? <StayCard key={l.id} l={l}/>
          : kind === 'guide' ? <GuideCard key={l.id} l={l}/>
          : <WideCard key={l.id} l={l}/>
        ))}
      </div>
    </div>
  )
}

/* ────────── Hotel / Homestay card ────────── */
function StayCard({ l }) {
  const amen = (l.amenities || []).slice(0, 3)
  return (
    <Link to={`/listings/${l.slug}`} className="card block group">
      <div className="aspect-[4/3] overflow-hidden relative">
        <img src={l.hero_image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
        {l.review_count > 0 && (
          <div className="absolute top-3 right-3 bg-cream-50/95 backdrop-blur px-2 py-1 rounded-full text-[11px] flex items-center gap-1">
            <Star size={10} className="fill-sand text-sand"/> {Number(l.avg_rating || 0).toFixed(1)}
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="eyebrow mb-1">{l.destination_name || ''}</div>
        <h3 className="font-display text-xl leading-tight">{l.title}</h3>
        {amen.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {amen.map((a, i) => <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-cream-100 text-char-soft">{a}</span>)}
          </div>
        )}
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm">
            <strong>₹{l.price_per_unit_inr.toLocaleString('en-IN')}</strong>
            <span className="text-char-soft text-xs ml-1">{l.unit_label}</span>
          </span>
          <span className="text-xs text-char-soft">up to {l.capacity}</span>
        </div>
      </div>
    </Link>
  )
}

/* ────────── Guide card — portrait + languages ────────── */
function GuideCard({ l }) {
  return (
    <Link to={`/listings/${l.slug}`} className="card block group">
      <div className="aspect-[3/4] overflow-hidden relative">
        <img src={l.hero_image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
        <div className="absolute inset-0 bg-gradient-to-t from-char/90 via-char/30 to-transparent"/>
        <div className="absolute bottom-4 left-4 right-4 text-cream-50">
          <div className="text-[10px] uppercase tracking-[0.2em] opacity-80">{l.destination_name || 'India'}</div>
          <h3 className="font-display text-lg leading-tight mt-0.5">{l.title}</h3>
        </div>
        {l.host_since && (
          <div className="absolute top-3 left-3 bg-cream-50/95 backdrop-blur px-2 py-1 rounded-full text-[10px]">
            Since {l.host_since}
          </div>
        )}
      </div>
      <div className="p-4 flex items-center justify-between">
        <span className="text-xs text-char-soft">₹{l.price_per_unit_inr.toLocaleString('en-IN')}/{(l.unit_label || '').replace('per ', '')}</span>
        <ArrowRight size={14} className="text-char-soft group-hover:text-char transition"/>
      </div>
    </Link>
  )
}

/* ────────── Activity / Transport — wide ────────── */
function WideCard({ l }) {
  return (
    <Link to={`/listings/${l.slug}`} className="card group block">
      <div className="flex flex-col md:flex-row">
        <div className="md:w-72 aspect-[4/3] md:aspect-auto overflow-hidden shrink-0">
          <img src={l.hero_image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
        </div>
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div className="eyebrow mb-1">{LABEL[l.kind]} · {l.destination_name || 'India'}</div>
            <h3 className="font-display text-xl leading-tight">{l.title}</h3>
            {l.summary && <p className="text-sm text-char-soft mt-2 line-clamp-2">{l.summary}</p>}
            {(l.amenities || []).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {l.amenities.slice(0, 4).map((a, i) =>
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-cream-100 text-char-soft">{a}</span>)}
              </div>
            )}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm">
              <strong>₹{l.price_per_unit_inr.toLocaleString('en-IN')}</strong>
              <span className="text-char-soft text-xs ml-1">{l.unit_label}</span>
            </span>
            {l.review_count > 0 && <StarDisplay value={l.avg_rating} count={l.review_count} size={12} showCount={true}/>}
          </div>
        </div>
      </div>
    </Link>
  )
}

/* ────────── Map view ────────── */
const listingPin = (kind) => {
  const color = kind === 'hotel' ? '#2A2825' : kind === 'homestay' ? '#8B5E3C'
              : kind === 'guide' ? '#4A5733' : kind === 'activity' ? '#B8664B' : '#52514B'
  return L.divIcon({
    className: 'beyond-pin',
    html: `<div style="transform:translate(-50%,-100%); width:22px; height:28px;">
             <svg viewBox="0 0 26 32" width="22" height="28" xmlns="http://www.w3.org/2000/svg">
               <path d="M13 0C5.8 0 0 5.6 0 12.5 0 22 13 32 13 32s13-10 13-19.5C26 5.6 20.2 0 13 0z" fill="${color}"/>
               <circle cx="13" cy="12" r="5" fill="#FBF7EF"/>
             </svg>
           </div>`,
    iconSize: [22, 28], iconAnchor: [11, 28],
  })
}

function FitListings({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    const bounds = L.latLngBounds(points.map(p => [p.lat, p.lon]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 9 })
  }, [points, map])
  return null
}

function ListingsMap({ items }) {
  // Jitter stays at same destination so pins don't fully stack
  const points = useMemo(() => {
    const byDest = {}
    const out = []
    for (const l of items) {
      if (!l.destination_lat || !l.destination_lon) continue
      const key = `${l.destination_slug}`
      const n = (byDest[key] = (byDest[key] || 0) + 1)
      const angle = (n - 1) * 0.9
      const r = 0.012 * (n > 1 ? 1 : 0)
      out.push({
        ...l,
        lat: l.destination_lat + Math.sin(angle) * r,
        lon: l.destination_lon + Math.cos(angle) * r,
      })
    }
    return out
  }, [items])

  if (!points.length) {
    return (
      <div className="py-24 text-center rounded-2xl bg-cream-100 border border-sand/40">
        <h3 className="font-display text-2xl mb-2">No mappable locations.</h3>
        <p className="text-char-soft">These listings are missing coordinates.</p>
      </div>
    )
  }
  const center = [points[0].lat, points[0].lon]
  return (
    <div className="rounded-2xl overflow-hidden border border-sand/40 bg-cream-100" style={{ height: 620 }}>
      <MapContainer center={center} zoom={6} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitListings points={points}/>
        {points.map(p => (
          <Marker key={p.id} position={[p.lat, p.lon]} icon={listingPin(p.kind)}>
            <Popup>
              <div style={{ minWidth: 200 }}>
                <img src={p.hero_image} alt="" style={{ width:'100%', height:100, objectFit:'cover', borderRadius:8, marginBottom:8 }}/>
                <div style={{ fontSize:10, textTransform:'uppercase', letterSpacing:1, color:'#4A4742' }}>{LABEL[p.kind]}</div>
                <div style={{ fontFamily:'Playfair Display, serif', fontSize:17, lineHeight:1.15, margin:'2px 0' }}>{p.title}</div>
                <div style={{ fontSize:12, color:'#4A5733', marginTop:4 }}>
                  ₹{p.price_per_unit_inr.toLocaleString('en-IN')} <span style={{ color:'#4A4742' }}>{p.unit_label}</span>
                </div>
                <Link to={`/listings/${p.slug}`}
                      style={{ display:'inline-block', marginTop:8, fontSize:12, textDecoration:'underline' }}>
                  View details →
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}

/* ────────── atoms ────────── */
function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="eyebrow !text-[10px] block mb-1.5">{label}</span>
      <div className="bg-cream-100 border border-sand/40 rounded-xl px-3 py-2">{children}</div>
    </label>
  )
}

/* ────────── utils ────────── */
function makeTripCtx(itin, state) {
  return {
    state,
    slug: itin.destination_slug,
    destination_name: itin.destination_name || itin.title,
    start_date: itin.start_date,
    end_date: itin.end_date,
  }
}
