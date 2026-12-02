import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import {
  Compass, Calendar, MapPin, ArrowRight, Hotel, Sparkles,
  CheckCircle2, Circle, Cloud, Sunrise, PlayCircle, Users,
  Mountain, Waves, Landmark, TreePine, Flame, Castle, Sun,
  MoreHorizontal, Check, X,
} from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'

export default function Home() {
  const { user, loading } = useAuth()
  if (loading) return <div className="pt-32 section text-char-soft">Loading…</div>
  if (!user) return <Navigate to="/" replace/>
  return <Dashboard user={user}/>
}

function Dashboard({ user }) {
  const [bookings, setBookings] = useState([])
  const [itineraries, setItineraries] = useState([])
  const [destMap, setDestMap] = useState({})
  const [allDests, setAllDests] = useState([])
  const [weather, setWeather] = useState(null)

  const reload = () => {
    api.get('/bookings/?page_size=50').then(r => setBookings(r.data.results || [])).catch(()=>{})
    api.get('/itineraries/?page_size=50').then(r => setItineraries(r.data.results || [])).catch(()=>{})
  }
  useEffect(() => {
    reload()
    api.get('/destinations/?page_size=100').then(r => {
      const list = r.data.results || []
      setAllDests(list)
      const m = {}; for (const d of list) m[d.id] = d
      setDestMap(m)
    }).catch(()=>{})
  }, [user.id])

  const today = new Date().toISOString().slice(0,10)
  const matchDest = (title) => Object.values(destMap).find(
    d => title && title.toLowerCase().includes((d.name || '').toLowerCase())
  )

  // Active & next trip logic — only "confirmed" bookings and "active" itineraries show up
  const liveBookings = useMemo(
    () => bookings.filter(b => b.status === 'confirmed'),
    [bookings]
  )
  const liveItineraries = useMemo(
    () => itineraries.filter(i => (i.status || 'active') === 'active'),
    [itineraries]
  )
  const onTripBooking = useMemo(
    () => liveBookings.find(b => b.start_date <= today && b.end_date >= today),
    [liveBookings, today]
  )
  const onTripItinerary = useMemo(
    () => liveItineraries.find(i => i.start_date && i.end_date && i.start_date <= today && i.end_date >= today),
    [liveItineraries, today]
  )
  const nextBooking = useMemo(() => liveBookings
    .filter(b => b.start_date > today)
    .sort((a,b) => a.start_date.localeCompare(b.start_date))[0],
    [liveBookings, today]
  )
  const nextItinerary = useMemo(() => liveItineraries
    .filter(i => i.start_date && i.start_date > today)
    .sort((a,b) => a.start_date.localeCompare(b.start_date))[0],
    [liveItineraries, today]
  )

  // Shape a trip object for the hero (prefer active > next)
  const activeTrip = useMemo(() => {
    const src = onTripItinerary || onTripBooking
    if (src) {
      const dest = onTripBooking && !onTripItinerary
        ? matchDest(onTripBooking.listing_title)
        : (destMap[src.destination] || null)
      return {
        state: 'live',
        kind: onTripItinerary ? 'itinerary' : 'booking',
        id: src.id,
        title: src.listing_title || src.title,
        destination: dest,
        start_date: src.start_date,
        end_date: src.end_date,
        itinerary: onTripItinerary,
      }
    }
    const nxt = nextItinerary || nextBooking
    if (nxt) {
      const dest = nextBooking && !nextItinerary
        ? matchDest(nextBooking.listing_title)
        : (destMap[nxt.destination] || null)
      return {
        state: 'upcoming',
        kind: nextItinerary ? 'itinerary' : 'booking',
        id: nxt.id,
        title: nxt.listing_title || nxt.title,
        destination: dest,
        start_date: nxt.start_date,
        end_date: nxt.end_date,
        itinerary: nextItinerary,
      }
    }
    return null
  }, [onTripBooking, onTripItinerary, nextBooking, nextItinerary, destMap])

  // Weather for the hero destination
  useEffect(() => {
    const d = activeTrip?.destination
    if (!d?.latitude) { setWeather(null); return }
    api.get(`/weather/?lat=${d.latitude}&lon=${d.longitude}`)
      .then(r => setWeather({ ...r.data, place: d.name }))
      .catch(() => setWeather(null))
  }, [activeTrip?.destination?.id])

  // "For you" — interests-matched destinations
  const interests = user.profile?.interests || []
  const forYou = useMemo(() => {
    if (!allDests.length) return { picks: [], tag: null }
    if (interests.length) {
      const matches = allDests.filter(d => interests.includes(d.category))
      if (matches.length >= 3) return { picks: shuffle(matches).slice(0, 3), tag: interests[0] }
    }
    const featured = allDests.filter(d => d.is_featured)
    return { picks: shuffle(featured).slice(0, 3), tag: null }
  }, [allDests, interests.join(',')])

  const greeting = (() => {
    const h = new Date().getHours()
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  })()

  return (
    <div className="pt-20 pb-20">
      {/* ─── Block 1 · NOW ─── */}
      {activeTrip
        ? <TripHero trip={activeTrip} weather={weather} greeting={greeting} user={user} onChange={reload}/>
        : <InspireHero user={user} greeting={greeting} featured={allDests.filter(d=>d.is_featured)[0]}/>}

      {/* ─── Block 2 · FOR YOU ─── */}
      {forYou.picks.length > 0 && (
        <section className="section mt-20">
          <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
            <div>
              <div className="eyebrow mb-2">For you</div>
              <h2 className="font-display text-4xl md:text-5xl leading-[1.05]">
                {forYou.tag
                  ? <>Picked for your love of <em className="not-italic text-olive-dark">{forYou.tag}</em>.</>
                  : <>Places we think you'd love.</>}
              </h2>
            </div>
            <Link to="/profile" className="text-xs text-char-soft hover:text-char underline">
              Tune your travel style →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {forYou.picks.map(d => <DestinationTile key={d.id} d={d}/>)}
          </div>
        </section>
      )}

      {/* ─── Block 3 · BROWSE BY MOOD ─── */}
      {allDests.length > 0 && (
        <MoodPicker dests={allDests} initial={interests[0]}/>
      )}

      {/* ─── Quick actions ─── */}
      <section className="section mt-20">
        <div className="grid md:grid-cols-3 gap-4">
          <QuickAction to="/plan"     Icon={Compass}  label="Plan a trip"         sub="Rule-based or Gemini AI"/>
          <QuickAction to="/explore"  Icon={MapPin}   label="Explore India"       sub="15 curated destinations"/>
          <QuickAction to="/stays"    Icon={Hotel}    label="Browse stays"        sub="Hotels, homestays, guides"/>
        </div>
      </section>
    </div>
  )
}

/* ────────── HERO · active or upcoming trip ────────── */
function TripHero({ trip, weather, greeting, user, onChange }) {
  const today = new Date().toISOString().slice(0,10)
  const totalDays = Math.max(1, daysBetween(trip.start_date, trip.end_date) + 1)
  const dayIndex  = trip.state === 'live'
    ? Math.min(totalDays, daysBetween(trip.start_date, today) + 1)
    : null
  const daysUntil = trip.state === 'upcoming' ? daysBetween(today, trip.start_date) : null
  const pct = dayIndex ? Math.round(((dayIndex - 1) / totalDays) * 100) : 0
  const dest = trip.destination
  const hero = dest?.hero_image || 'https://images.unsplash.com/photo-1587135991058-8816b028691f?w=2400&q=85'
  const itinerary = trip.itinerary
  const todayPlan = itinerary?.days?.find((_, i) => i + 1 === dayIndex)

  return (
    <section className="relative h-[85vh] min-h-[560px] w-full overflow-hidden">
      <img src={hero} alt="" className="absolute inset-0 w-full h-full object-cover kenburns"/>
      <div className="absolute inset-0 bg-gradient-to-b from-char/30 via-char/15 to-char/90"/>
      <div className="relative h-full flex flex-col justify-between section pt-28 pb-14 text-cream-50">
        {/* Top badge */}
        <div className="flex items-start justify-between gap-4">
          <div className="eyebrow !text-sand flex items-center gap-2">
            <span className="relative inline-flex w-2 h-2 rounded-full bg-cream-50 pulse-dot"/>
            {trip.state === 'live' ? 'You are travelling right now' : 'Your next trip'}
          </div>
          <div className="flex items-center gap-2">
            {weather?.current_weather && (
              <div className="hidden md:flex items-center gap-2 text-sm bg-char/30 backdrop-blur rounded-full px-4 py-2">
                <Cloud size={14}/>
                <span>{Math.round(weather.current_weather.temperature)}°C · {weather.place}</span>
              </div>
            )}
            <TripMenu trip={trip} onChange={onChange}/>
          </div>
        </div>

        {/* Big headline + plan preview */}
        <div className="grid md:grid-cols-12 gap-10 items-end">
          <div className="md:col-span-7">
            <div className="text-cream-100/80 text-sm mb-3">{greeting}, @{user.username}</div>
            {trip.state === 'live' ? (
              <h1 className="font-display text-6xl md:text-8xl leading-[0.95]">
                Day <span className="text-sand">{dayIndex}</span><br/>
                <em className="not-italic text-cream-100/85">of {totalDays} in {dest?.name || trip.title}.</em>
              </h1>
            ) : (
              <h1 className="font-display text-6xl md:text-8xl leading-[0.95]">
                {daysUntil === 0 ? 'Today' : daysUntil}<br/>
                <em className="not-italic text-cream-100/85">
                  {daysUntil === 0 ? '' : daysUntil === 1 ? 'day to ' : 'days to '}
                  {dest?.name || trip.title}.
                </em>
              </h1>
            )}
            <div className="mt-6 flex items-center gap-4 text-sm text-cream-100/80">
              <span className="flex items-center gap-2"><Calendar size={13}/> {trip.start_date} → {trip.end_date}</span>
              {dest && <span className="flex items-center gap-2"><MapPin size={13}/> {dest.name}, {dest.state_name}</span>}
            </div>
            {trip.state === 'live' && (
              <div className="mt-6 max-w-md">
                <div className="h-1 bg-cream-50/20 rounded-full overflow-hidden">
                  <div className="h-full bg-sand transition-all" style={{ width: `${pct}%` }}/>
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={itinerary?.id ? `/my-travel/trips/${itinerary.id}` : '/my-travel/bookings'}
                    className="btn-primary bg-cream-50 !text-char">
                {trip.state === 'live' ? 'Open today\'s plan' : 'Open my plan'} <ArrowRight size={14}/>
              </Link>
              <Link to="/explore"
                    className="btn-outline !border-cream-50/60 !text-cream-50 hover:!bg-cream-50 hover:!text-char">
                Explore more <ArrowRight size={14}/>
              </Link>
            </div>
          </div>

          {/* Today's checklist */}
          {todayPlan?.activities?.length > 0 && (
            <div className="md:col-span-5 bg-char/40 backdrop-blur-sm rounded-2xl p-6 border border-cream-50/10">
              <div className="eyebrow !text-sand mb-3 flex items-center gap-2"><Sunrise size={12}/> Today · Day {dayIndex}</div>
              <ul className="space-y-2">
                {todayPlan.activities.slice(0, 5).map((a, i) => (
                  <li key={i} className={`flex items-start gap-3 text-sm ${a.done ? 'opacity-60' : ''}`}>
                    {a.done
                      ? <CheckCircle2 size={14} className="text-sand shrink-0 mt-1"/>
                      : <Circle size={14} className="text-cream-100/60 shrink-0 mt-1"/>}
                    <span className="tabular-nums text-cream-100/70 w-10 shrink-0">{a.time}</span>
                    <span className={`flex-1 min-w-0 ${a.done ? 'line-through' : ''}`}>{a.title}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

/* ────────── trip actions · drop or mark complete ────────── */
function TripMenu({ trip, onChange }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(null) // 'complete' | 'drop' | null
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const base = trip.kind === 'itinerary' ? `/itineraries/${trip.id}` : `/bookings/${trip.id}`
  const run = async (which) => {
    if (busy) return
    setBusy(true)
    try {
      await api.post(`${base}/${which}/`)
      setConfirm(null); setOpen(false)
      onChange?.()
    } catch (e) {
      alert(e?.response?.data?.detail || 'Could not update trip')
    } finally { setBusy(false) }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-9 h-9 rounded-full bg-char/30 backdrop-blur hover:bg-char/50 grid place-items-center transition"
        aria-label="Trip options">
        <MoreHorizontal size={16}/>
      </button>

      {open && !confirm && (
        <div className="absolute right-0 top-11 w-56 rounded-xl bg-cream-50 text-char shadow-xl border border-char/10 overflow-hidden z-20">
          <button onClick={() => setConfirm('complete')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-cream-100 text-left">
            <Check size={14}/> Mark trip complete
          </button>
          <button onClick={() => setConfirm('drop')}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-cream-100 text-left text-rust">
            <X size={14}/> Drop this trip
          </button>
        </div>
      )}

      {confirm && (
        <div className="absolute right-0 top-11 w-72 rounded-xl bg-cream-50 text-char shadow-xl border border-char/10 p-4 z-20">
          <div className="text-sm font-medium mb-1">
            {confirm === 'complete' ? 'Mark this trip as completed?' : 'Drop this trip?'}
          </div>
          <div className="text-xs text-char-soft mb-4">
            {confirm === 'complete'
              ? 'It will stop showing on home. You can still open it from My travel.'
              : 'It will be marked cancelled and leave the home dashboard.'}
          </div>
          <div className="flex items-center justify-end gap-2">
            <button disabled={busy} onClick={() => setConfirm(null)}
                    className="btn btn-ghost !px-3 !py-1.5 text-xs">Not now</button>
            <button disabled={busy} onClick={() => run(confirm === 'complete' ? 'complete' : 'cancel')}
                    className={`btn !px-3 !py-1.5 text-xs ${confirm === 'complete' ? 'btn-primary' : 'bg-rust text-cream-50'}`}>
              {busy ? '…' : (confirm === 'complete' ? 'Yes, complete' : 'Yes, drop')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ────────── HERO · inspire (no active trip) ────────── */
function InspireHero({ user, greeting, featured }) {
  const hero = featured?.hero_image || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=2400&q=85'
  return (
    <section className="relative h-[85vh] min-h-[560px] w-full overflow-hidden">
      <img src={hero} alt="" className="absolute inset-0 w-full h-full object-cover kenburns"/>
      <div className="absolute inset-0 bg-gradient-to-b from-char/20 via-char/10 to-char/90"/>
      <div className="relative h-full flex flex-col justify-end section pb-16 text-cream-50">
        <div className="eyebrow !text-sand mb-3 flex items-center gap-2">
          <Sparkles size={12}/> {greeting}, @{user.username}
        </div>
        <h1 className="font-display text-6xl md:text-[9rem] leading-[0.9] max-w-5xl">
          Where will you<br/>
          <em className="not-italic text-sand">go next?</em>
        </h1>
        <p className="mt-6 text-cream-100/85 max-w-xl text-lg leading-relaxed">
          Nothing on the road yet. Scroll for places we picked for you, or start a trip with the planner.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/plan" className="btn-primary bg-cream-50 !text-char">
            <PlayCircle size={16}/> Plan a trip
          </Link>
          <Link to="/explore"
                className="btn-outline !border-cream-50/60 !text-cream-50 hover:!bg-cream-50 hover:!text-char">
            Browse destinations <ArrowRight size={16}/>
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ────────── Block 3 · mood picker ────────── */
const MOODS = [
  { k: 'heritage',  label: 'Heritage',   Icon: Landmark,
    tag: 'Centuries of forts, havelis and palaces.' },
  { k: 'hills',     label: 'Hills',      Icon: Mountain,
    tag: 'Pine air, slow mornings, misty afternoons.' },
  { k: 'beach',     label: 'Beaches',    Icon: Waves,
    tag: 'Sea-facing cabanas and lazy coastline.' },
  { k: 'nature',    label: 'Nature',     Icon: TreePine,
    tag: 'Backwaters, estates and quiet green corners.' },
  { k: 'religious', label: 'Spiritual',  Icon: Castle,
    tag: 'Ghats, temples and pre-dawn aarti.' },
  { k: 'adventure', label: 'Adventure',  Icon: Flame,
    tag: 'High passes, rafting, and the thin sharp air.' },
  { k: 'desert',    label: 'Desert',     Icon: Sun,
    tag: 'Dunes, salt flats and big-sky silence.' },
]

function MoodPicker({ dests, initial }) {
  const [mood, setMood] = useState(() =>
    initial && MOODS.find(m => m.k === initial) ? initial : 'heritage')

  const current = MOODS.find(m => m.k === mood)
  const picks = useMemo(() => {
    const matches = dests.filter(d => d.category === mood)
    return shuffle(matches).slice(0, 3)
  }, [dests, mood])

  return (
    <section className="section mt-20">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
        <div>
          <div className="eyebrow mb-2">Browse by mood</div>
          <h2 className="font-display text-4xl md:text-5xl leading-[1.05]">
            What do you feel <em className="not-italic text-olive-dark">like?</em>
          </h2>
        </div>
        <Link to="/explore" className="text-xs text-char-soft hover:text-char underline">All destinations →</Link>
      </div>

      {/* Mood chips */}
      <div className="flex flex-wrap gap-2 mb-8">
        {MOODS.map(m => {
          const on = mood === m.k
          return (
            <button key={m.k} onClick={() => setMood(m.k)}
                    className={`chip !px-4 !py-2 text-sm transition
                                ${on ? '!bg-char !text-cream-50 !border-char' : 'hover:border-char/40'}`}>
              <m.Icon size={14}/> {m.label}
            </button>
          )
        })}
      </div>

      {current?.tag && (
        <p className="text-char-soft italic mb-6 max-w-xl">{current.tag}</p>
      )}

      {picks.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-6">
          {picks.map(d => <DestinationTile key={d.id} d={d}/>)}
        </div>
      ) : (
        <p className="text-sm text-char-soft py-10 text-center">
          No destinations in this mood yet — try another.
        </p>
      )}
    </section>
  )
}

/* ────────── atoms ────────── */
function DestinationTile({ d }) {
  return (
    <Link to={`/destinations/${d.slug}`} className="card overflow-hidden group block">
      <div className="relative aspect-[4/5] overflow-hidden">
        <img src={d.hero_image} alt={d.name}
             className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[1000ms]"/>
        <div className="absolute inset-0 hero-gradient"/>
        <div className="absolute bottom-5 left-5 right-5 text-cream-50">
          <div className="text-[11px] uppercase tracking-[0.25em] opacity-80">{d.state_name}</div>
          <h3 className="font-display text-3xl leading-tight mt-1">{d.name}</h3>
          {d.tagline && <p className="text-xs text-cream-100/85 mt-2 line-clamp-2">{d.tagline}</p>}
        </div>
      </div>
      <div className="px-5 py-4 flex items-center justify-between">
        <span className="chip capitalize">{d.category}</span>
        <span className="text-xs text-char-soft">₹{d.estimated_budget_per_day}/day</span>
      </div>
    </Link>
  )
}

function QuickAction({ to, Icon, label, sub }) {
  return (
    <Link to={to} className="card p-6 flex items-start gap-4 hover:border-char/40 transition group">
      <div className="w-12 h-12 rounded-xl bg-cream-100 grid place-items-center shrink-0 group-hover:bg-char group-hover:text-cream-50 transition">
        <Icon size={18}/>
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-display text-lg leading-tight">{label}</div>
        <div className="text-xs text-char-soft mt-1">{sub}</div>
      </div>
      <ArrowRight size={14} className="text-char-soft shrink-0 mt-2"/>
    </Link>
  )
}

/* ────────── utils ────────── */
function daysBetween(a, b) {
  const MS = 1000 * 60 * 60 * 24
  return Math.max(0, Math.round((new Date(b).setHours(0,0,0,0) - new Date(a).setHours(0,0,0,0)) / MS))
}
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
