import { useEffect, useState } from 'react'
import { NavLink, Routes, Route, Navigate, Link, useParams, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import {
  Heart, Trash2, Users, Plus, UserPlus, Receipt, Scale,
  MapPin, Calendar, Award, BadgeCheck, CheckCircle2, Circle, Clock, X, GripVertical, ListChecks,
} from 'lucide-react'

const tabs = [
  { to: 'bookings',    label: 'Bookings' },
  { to: 'wishlist',    label: 'Wishlist' },
  { to: 'itineraries', label: 'Saved itineraries' },
  { to: 'trips',       label: 'Group trips' },
  { to: 'passport',    label: 'Travel passport' },
]

export default function MyTravel() {
  const { user } = useAuth()
  return (
    <div className="pt-28 pb-20 section">
      <div className="eyebrow mb-3">My travel</div>
      <h1 className="font-display text-5xl mb-2">Welcome back, {user?.first_name || user?.username}.</h1>
      <p className="text-char-soft mb-10">Everything you've planned, booked and saved — in one place.</p>

      <div className="flex gap-2 mb-10 overflow-x-auto">
        {tabs.map(t => (
          <NavLink key={t.to} to={t.to}
            className={({isActive}) => `chip whitespace-nowrap ${isActive ? '!bg-char !text-cream-50 !border-char':''}`}>
            {t.label}
          </NavLink>
        ))}
      </div>

      <Routes>
        <Route index element={<Navigate to="bookings" replace/>} />
        <Route path="bookings"    element={<Bookings/>} />
        <Route path="wishlist"    element={<Wishlist/>} />
        <Route path="itineraries" element={<Itineraries/>} />
        <Route path="trips"       element={<GroupTrips/>} />
        <Route path="trips/:id"   element={<TripDetail/>} />
        <Route path="passport"    element={<Passport/>} />
      </Routes>
    </div>
  )
}

/* ────────────── Bookings ────────────── */
function Bookings() {
  const [items, setItems] = useState([])
  useEffect(() => { api.get('/bookings/').then(r => setItems(r.data.results || [])) }, [])
  if (items.length===0) return <Empty title="No bookings yet" sub="Request to book a stay, guide or activity from the marketplace."/>
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {items.map(b => (
        <div key={b.id} className="card p-6">
          <div className="flex justify-between items-start">
            <div>
              <div className="font-display text-xl">{b.listing_title}</div>
              <div className="text-xs text-char-soft">{b.start_date} → {b.end_date} · {b.guests} guests</div>
            </div>
            <span className={`chip capitalize ${
              b.status==='confirmed'?'!bg-olive !text-cream-50 !border-olive':
              b.status==='rejected'||b.status==='cancelled'?'!bg-earth !text-cream-50 !border-earth':''}`}>
              {b.status}
            </span>
          </div>
          <div className="mt-4 text-sm">Total: ₹{Number(b.total_inr||0).toLocaleString('en-IN')}</div>
        </div>
      ))}
    </div>
  )
}

/* ────────────── Wishlist ────────────── */
function Wishlist() {
  const [items, setItems] = useState([])
  const [destMap, setDestMap] = useState({})
  const load = () => api.get('/wishlist/').then(r => setItems(r.data.results || []))
  useEffect(() => { load() }, [])
  useEffect(() => {
    if (!items.length) return
    api.get('/destinations/?page_size=100').then(r => {
      const map = {}; for (const d of r.data.results || []) map[d.id] = d
      setDestMap(map)
    })
  }, [items])
  const remove = async (id) => { await api.delete(`/wishlist/${id}/`); load() }

  if (items.length===0) return <Empty title="Your wishlist is empty" sub="Save destinations and stays you'd like to return to."/>
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(it => {
        const d = destMap[it.destination]
        return (
          <div key={it.id} className="card group">
            <Link to={d ? `/destinations/${d.slug}` : '#'}>
              <div className="aspect-[4/5] overflow-hidden relative">
                <img src={d?.hero_image || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=70'}
                     alt="" className="h-full w-full object-cover group-hover:scale-[1.04] transition-transform duration-700"/>
                <div className="absolute inset-0 hero-gradient"/>
                <div className="absolute bottom-5 left-5 right-5 text-cream-50">
                  <div className="text-[11px] uppercase tracking-[0.25em] opacity-80">{d?.state_name || '—'}</div>
                  <h3 className="font-display text-2xl mt-1">{d?.name || 'Saved item'}</h3>
                </div>
              </div>
            </Link>
            <div className="px-5 py-3 flex items-center justify-between">
              <span className="chip"><Heart size={11}/> Saved</span>
              <button onClick={()=>remove(it.id)} className="text-xs text-char-soft hover:text-earth flex items-center gap-1">
                <Trash2 size={13}/> Remove
              </button>
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ────────────── Itineraries ────────────── */
function Itineraries() {
  const [items, setItems] = useState([])
  useEffect(() => { api.get('/itineraries/').then(r => setItems(r.data.results || [])) }, [])
  if (items.length===0) return <Empty title="No saved itineraries" sub="Use the trip planner to draft one and tick Save."/>
  return (
    <div className="grid md:grid-cols-2 gap-4">
      {items.map(it => (
        <Link to={`/my-travel/trips/${it.id}`} key={it.id} className="card p-6 flex gap-4">
          {it.hero_image && <img src={it.hero_image} className="w-20 h-20 rounded-lg object-cover" alt=""/>}
          <div>
            <div className="font-display text-xl">{it.title}</div>
            <div className="text-xs text-char-soft">
              {it.destination_name} · {it.days?.length || 0} days · ₹{it.estimated_cost_inr?.toLocaleString('en-IN')}
            </div>
            {it.member_count > 1 && <span className="chip mt-2"><Users size={11}/> {it.member_count} travellers</span>}
          </div>
        </Link>
      ))}
    </div>
  )
}

/* ────────────── Group Trips list ────────────── */
function GroupTrips() {
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)
  const load = () => api.get('/itineraries/').then(r => setItems(r.data.results || []))
  useEffect(() => { load() }, [])
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-char-soft">{items.length} trip{items.length===1?'':'s'}</p>
        <button onClick={()=>setOpen(true)} className="btn-primary"><Plus size={14}/> New group trip</button>
      </div>
      {items.length === 0 ? (
        <Empty title="No trips yet" sub="Start a group trip to plan together and split expenses."/>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(it => (
            <Link key={it.id} to={`/my-travel/trips/${it.id}`} className="card overflow-hidden group">
              <div className="aspect-[16/10] overflow-hidden">
                <img src={it.hero_image || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200'}
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt=""/>
              </div>
              <div className="p-5">
                <div className="font-display text-xl">{it.title}</div>
                <div className="text-xs text-char-soft">{it.destination_name}</div>
                <div className="mt-3 flex items-center gap-2 text-xs">
                  <span className="chip"><Users size={11}/> {it.member_count}</span>
                  {it.start_date && <span className="chip"><Calendar size={11}/> {it.start_date}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      {open && <NewTripModal onClose={()=>setOpen(false)} onCreated={() => { setOpen(false); load() }}/>}
    </div>
  )
}

function NewTripModal({ onClose, onCreated }) {
  const [destinations, setDestinations] = useState([])
  const [form, setForm] = useState({ title:'', destination:'', start_date:'', end_date:'', travellers:2, budget_inr:30000 })
  const [err, setErr] = useState('')
  useEffect(() => { api.get('/destinations/?page_size=100').then(r => setDestinations(r.data.results || [])) }, [])
  const submit = async (e) => {
    e.preventDefault()
    try { await api.post('/itineraries/', form); onCreated() }
    catch (e) { setErr(JSON.stringify(e?.response?.data || 'error')) }
  }
  return (
    <div className="fixed inset-0 bg-char/60 backdrop-blur-sm z-50 grid place-items-center p-6">
      <form onSubmit={submit} className="card max-w-lg w-full p-8 space-y-4">
        <h3 className="font-display text-2xl">New group trip</h3>
        <div><label className="label">Title</label>
          <input required className="input" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></div>
        <div><label className="label">Destination</label>
          <select required className="input" value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})}>
            <option value="">—</option>
            {destinations.map(d => <option key={d.id} value={d.id}>{d.name}, {d.state_name}</option>)}
          </select></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Start</label><input type="date" className="input" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})}/></div>
          <div><label className="label">End</label><input type="date" className="input" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})}/></div>
          <div><label className="label">Travellers</label><input type="number" min="1" className="input" value={form.travellers} onChange={e=>setForm({...form,travellers:+e.target.value})}/></div>
          <div><label className="label">Budget (₹)</label><input type="number" min="0" className="input" value={form.budget_inr} onChange={e=>setForm({...form,budget_inr:+e.target.value})}/></div>
        </div>
        {err && <div className="text-xs text-earth">{err}</div>}
        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button className="btn-primary">Create trip</button>
        </div>
      </form>
    </div>
  )
}

/* ────────────── Trip detail ────────────── */
function TripDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const { user } = useAuth()
  const [trip, setTrip] = useState(null)
  const [members, setMembers] = useState([])
  const [expenses, setExpenses] = useState([])
  const [balances, setBalances] = useState(null)

  const loadAll = async () => {
    const [t, m, e, b] = await Promise.all([
      api.get(`/itineraries/${id}/`),
      api.get(`/itineraries/${id}/members/`),
      api.get(`/itineraries/${id}/expenses/`),
      api.get(`/itineraries/${id}/balances/`),
    ])
    setTrip(t.data); setMembers(m.data); setExpenses(e.data); setBalances(b.data)
  }
  useEffect(() => { loadAll() }, [id])

  const [inviteName, setInviteName] = useState('')
  const invite = async (e) => {
    e.preventDefault()
    try { await api.post(`/itineraries/${id}/members/`, { username: inviteName }); setInviteName(''); loadAll() }
    catch { alert('Could not invite that user.') }
  }
  const removeMember = async (uid) => {
    await api.delete(`/itineraries/${id}/members/${uid}/`); loadAll()
  }

  const [exp, setExp] = useState({ title:'', amount_inr:'', note:'', split_among: [] })
  useEffect(() => { setExp(e => ({ ...e, split_among: members.map(m => m.user) })) }, [members])
  const addExpense = async (e) => {
    e.preventDefault()
    if (!exp.amount_inr) return
    await api.post(`/itineraries/${id}/expenses/`, { ...exp, amount_inr: +exp.amount_inr })
    setExp({ title:'', amount_inr:'', note:'', split_among: members.map(m => m.user) })
    loadAll()
  }

  if (!trip) return <div className="text-char-soft">Loading trip…</div>

  const isOrganizer = trip.owner === user?.id

  return (
    <div>
      <button onClick={()=>nav('/my-travel/trips')} className="text-xs text-char-soft underline mb-4">← All trips</button>
      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5 card overflow-hidden h-fit">
          <div className="aspect-[4/3]">
            <img src={trip.hero_image || 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200'} className="w-full h-full object-cover" alt=""/>
          </div>
          <div className="p-6">
            <div className="eyebrow mb-2">{trip.destination_name}</div>
            <h2 className="font-display text-3xl mb-2">{trip.title}</h2>
            <div className="text-xs text-char-soft">
              {trip.start_date || '—'} → {trip.end_date || '—'} · {trip.travellers} travellers · Budget ₹{Number(trip.budget_inr).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="md:col-span-7 space-y-6">
          {/* Day-by-day plan */}
          <PlanPanel trip={trip} onChanged={loadAll}/>

          {/* Members */}
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-display text-xl flex items-center gap-2"><Users size={18}/> Members</h3>
              <span className="chip">{members.length}</span>
            </div>
            <div className="space-y-2 mb-4">
              {members.map(m => (
                <div key={m.id} className="flex items-center justify-between py-2 border-b border-sand/40 last:border-0">
                  <div>
                    <div className="text-sm">{m.first_name || m.username}</div>
                    <div className="text-[11px] text-char-soft">@{m.username}{m.is_organizer && ' · organizer'}</div>
                  </div>
                  {isOrganizer && !m.is_organizer && (
                    <button onClick={()=>removeMember(m.user)} className="text-xs text-char-soft hover:text-earth">remove</button>
                  )}
                </div>
              ))}
            </div>
            {isOrganizer && (
              <form onSubmit={invite} className="flex gap-2">
                <input className="input !py-2" placeholder="Invite by username" value={inviteName} onChange={e=>setInviteName(e.target.value)}/>
                <button className="btn-primary !py-2 whitespace-nowrap"><UserPlus size={14}/> Invite</button>
              </form>
            )}
          </div>

          {/* Expenses */}
          <div className="card p-6">
            <h3 className="font-display text-xl mb-4 flex items-center gap-2"><Receipt size={18}/> Expenses</h3>
            <form onSubmit={addExpense} className="grid grid-cols-6 gap-2 mb-4">
              <input required placeholder="What for?" className="input !py-2 col-span-3" value={exp.title} onChange={e=>setExp({...exp,title:e.target.value})}/>
              <input required type="number" min="1" placeholder="₹" className="input !py-2 col-span-2" value={exp.amount_inr} onChange={e=>setExp({...exp,amount_inr:e.target.value})}/>
              <button className="btn-primary !py-2 col-span-1"><Plus size={14}/></button>
            </form>
            {expenses.length === 0 ? (
              <p className="text-xs text-char-soft">No expenses recorded yet.</p>
            ) : (
              <ul className="divide-y divide-sand/40">
                {expenses.map(e => (
                  <li key={e.id} className="py-3 flex justify-between">
                    <div>
                      <div className="text-sm">{e.title}</div>
                      <div className="text-[11px] text-char-soft">paid by @{e.paid_by_username} · split {e.shares.length} ways</div>
                    </div>
                    <div className="text-sm font-medium">₹{Number(e.amount_inr).toLocaleString('en-IN')}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Balances */}
          <div className="card p-6">
            <h3 className="font-display text-xl mb-4 flex items-center gap-2"><Scale size={18}/> Who owes whom</h3>
            {balances?.transfers?.length ? (
              <ul className="space-y-2">
                {balances.transfers.map((t, i) => (
                  <li key={i} className="flex items-center justify-between bg-cream-100 rounded-xl p-3">
                    <span className="text-sm">
                      <b>@{t.from}</b> owes <b>@{t.to}</b>
                    </span>
                    <span className="chip !bg-olive !text-cream-50 !border-olive">₹{Number(t.amount_inr).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-char-soft">All settled — nothing owed.</p>
            )}
            {balances?.total_spend_inr > 0 && (
              <div className="mt-4 text-xs text-char-soft">
                Total spent so far: <b className="text-char">₹{Number(balances.total_spend_inr).toLocaleString('en-IN')}</b>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ────────────── Plan editor (day-by-day) ────────────── */
function PlanPanel({ trip, onChanged }) {
  const [days, setDays] = useState(trip.days || [])
  useEffect(() => { setDays(trip.days || []) }, [trip])

  if (!days.length) {
    return (
      <div className="card p-6">
        <h3 className="font-display text-xl flex items-center gap-2 mb-2"><ListChecks size={18}/> Plan</h3>
        <p className="text-xs text-char-soft">No day-by-day plan yet. Draft one with the Plan Trip wizard or create a trip from the planner.</p>
      </div>
    )
  }

  const todayISO = new Date().toISOString().slice(0,10)
  const inProgress = trip.start_date && trip.end_date && trip.start_date <= todayISO && todayISO <= trip.end_date
  const dayIndexForToday = inProgress
    ? Math.floor((new Date(todayISO) - new Date(trip.start_date)) / 86400000) + 1
    : null

  const totalActs = days.reduce((s, d) => s + (d.activities?.length || 0), 0)
  const doneActs  = days.reduce((s, d) => s + (d.activities?.filter(a => a.done).length || 0), 0)
  const pct = totalActs > 0 ? Math.round((doneActs / totalActs) * 100) : 0

  const patchDay = async (day, nextActivities) => {
    // Optimistic UI first
    setDays(ds => ds.map(d => d.id === day.id ? { ...d, activities: nextActivities } : d))
    try {
      await api.patch(`/itineraries/${trip.id}/days/${day.id}/`, { activities: nextActivities })
    } catch {
      // Roll back on failure
      setDays(ds => ds.map(d => d.id === day.id ? day : d))
    }
  }

  const toggleActivity = (day, idx) => {
    const next = (day.activities || []).map((a, i) => i === idx ? { ...a, done: !a.done } : a)
    patchDay(day, next)
  }
  const removeActivity = (day, idx) => {
    const next = (day.activities || []).filter((_, i) => i !== idx)
    patchDay(day, next)
  }
  const addActivity = (day, activity) => {
    const next = [...(day.activities || []), activity]
      .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
    patchDay(day, next)
  }

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-xl flex items-center gap-2"><ListChecks size={18}/> Day-by-day plan</h3>
          <div className="text-xs text-char-soft mt-1">
            {doneActs} of {totalActs} activities done · {pct}%
          </div>
        </div>
        {inProgress && (
          <span className="chip !bg-earth !text-cream-50 !border-earth text-[10px] whitespace-nowrap">
            Trip live — day {Math.min(dayIndexForToday, days.length)} of {days.length}
          </span>
        )}
      </div>

      {totalActs > 0 && (
        <div className="h-1.5 bg-sand/40 rounded-full overflow-hidden mb-6">
          <div className="h-full bg-olive-dark transition-all" style={{ width: `${pct}%` }}/>
        </div>
      )}

      <div className="space-y-4">
        {days.map((d) => {
          const state = dayIndexForToday
            ? d.day_number < dayIndexForToday ? 'done'
              : d.day_number === dayIndexForToday ? 'today'
              : 'upcoming'
            : 'upcoming'
          return (
            <DayCard key={d.id}
              day={d} state={state}
              onToggle={(i) => toggleActivity(d, i)}
              onRemove={(i) => removeActivity(d, i)}
              onAdd={(act) => addActivity(d, act)}
            />
          )
        })}
      </div>
    </div>
  )
}

function DayCard({ day, state, onToggle, onRemove, onAdd }) {
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState({ time: '09:00', title: '', location: '', cost: 0, note: '' })
  const submit = (e) => {
    e.preventDefault()
    if (!draft.title.trim()) return
    onAdd({ ...draft, cost: Number(draft.cost) || 0, done: false })
    setDraft({ time: '09:00', title: '', location: '', cost: 0, note: '' })
    setAdding(false)
  }

  const tone = state === 'today' ? 'border-earth/40 bg-earth/5'
             : state === 'done' ? 'border-sand/40 bg-cream-50 opacity-80'
             : 'border-sand/40 bg-white'

  return (
    <div className={`rounded-xl border p-4 ${tone}`}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="font-display text-base">
          Day {day.day_number}
          {day.theme && <span className="text-char-soft font-sans text-sm ml-2">· {day.theme.replace(/^Day \d+ · /, '')}</span>}
        </div>
        <span className={`chip text-[10px] ${
          state === 'today' ? '!bg-earth !text-cream-50 !border-earth'
            : state === 'done' ? '!bg-olive !text-cream-50 !border-olive' : ''}`}>
          {state}
        </span>
      </div>

      <ul className="space-y-1">
        {(day.activities || []).map((a, i) => (
          <li key={i} className={`group flex items-start gap-3 py-1 ${a.done ? 'opacity-60' : ''}`}>
            <button onClick={() => onToggle(i)} className="mt-0.5 shrink-0 text-char-soft hover:text-olive-dark" aria-label="Toggle done">
              {a.done ? <CheckCircle2 size={16} className="text-olive-dark"/> : <Circle size={16}/>}
            </button>
            <span className="tabular-nums text-xs text-char-soft w-10 shrink-0 mt-0.5">{a.time || '—'}</span>
            <div className={`flex-1 min-w-0 text-sm ${a.done ? 'line-through' : ''}`}>
              {a.title}
              {a.location && <span className="text-char-soft text-xs"> · {a.location}</span>}
              {a.cost > 0 && <span className="text-char-soft text-xs"> · ₹{Number(a.cost).toLocaleString('en-IN')}</span>}
            </div>
            <button onClick={() => onRemove(i)}
                    className="opacity-0 group-hover:opacity-100 text-char-soft hover:text-earth transition shrink-0" aria-label="Remove">
              <X size={14}/>
            </button>
          </li>
        ))}
        {!(day.activities?.length) && (
          <li className="text-xs text-char-soft italic py-1">Nothing planned yet for this day.</li>
        )}
      </ul>

      {adding ? (
        <form onSubmit={submit} className="mt-3 p-3 rounded-lg bg-cream-100/70 border border-sand/40">
          <div className="grid grid-cols-6 gap-2">
            <input type="time" className="input !py-1.5 !text-xs col-span-2"
                   value={draft.time} onChange={e=>setDraft({...draft, time: e.target.value})}/>
            <input autoFocus required placeholder="What's the activity?"
                   className="input !py-1.5 !text-xs col-span-4"
                   value={draft.title} onChange={e=>setDraft({...draft, title: e.target.value})}/>
            <input placeholder="Location (optional)"
                   className="input !py-1.5 !text-xs col-span-4"
                   value={draft.location} onChange={e=>setDraft({...draft, location: e.target.value})}/>
            <input type="number" min="0" placeholder="Cost ₹"
                   className="input !py-1.5 !text-xs col-span-2"
                   value={draft.cost} onChange={e=>setDraft({...draft, cost: e.target.value})}/>
          </div>
          <div className="flex gap-2 mt-2 justify-end">
            <button type="button" onClick={()=>setAdding(false)} className="btn-ghost !py-1.5 !text-xs">Cancel</button>
            <button className="btn-primary !py-1.5 !text-xs"><Plus size={12}/> Add</button>
          </div>
        </form>
      ) : (
        <button onClick={()=>setAdding(true)}
                className="mt-3 text-xs text-char-soft hover:text-char flex items-center gap-1">
          <Plus size={12}/> Add an activity
        </button>
      )}
    </div>
  )
}

/* ────────────── Digital Passport ────────────── */
function Passport() {
  const [stamps, setStamps] = useState([])
  const [badges, setBadges] = useState([])
  const [allBadges, setAllBadges] = useState([])
  const [destinations, setDestinations] = useState([])
  const [form, setForm] = useState({ destination:'', visited_on:'', note:'' })
  const load = async () => {
    const [s, b, ab] = await Promise.all([
      api.get('/stamps/'),
      api.get('/my-badges/'),
      api.get('/badges/'),
    ])
    setStamps(s.data.results || []); setBadges(b.data.results || []); setAllBadges(ab.data.results || [])
  }
  useEffect(() => {
    load()
    api.get('/destinations/?page_size=100').then(r => setDestinations(r.data.results || []))
  }, [])

  const earnedCodes = new Set(badges.map(b => b.badge.code))

  const addStamp = async (e) => {
    e.preventDefault()
    if (!form.destination || !form.visited_on) return
    await api.post('/stamps/', { ...form, destination: +form.destination })
    setForm({ destination:'', visited_on:'', note:'' })
    load()
  }

  return (
    <div>
      {/* KPI band */}
      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <div className="card p-6">
          <div className="eyebrow mb-2">Destinations visited</div>
          <div className="font-display text-4xl">{stamps.length}</div>
        </div>
        <div className="card p-6">
          <div className="eyebrow mb-2">Regions covered</div>
          <div className="font-display text-4xl">
            {new Set(stamps.map(s => (destinations.find(d=>d.id===s.destination)?.region) || '—')).size || 0}
          </div>
        </div>
        <div className="card p-6">
          <div className="eyebrow mb-2">Badges earned</div>
          <div className="font-display text-4xl">{badges.length} <span className="text-base text-char-soft">/ {allBadges.length}</span></div>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-8">
        <div className="md:col-span-5 card p-6 h-fit">
          <h3 className="font-display text-xl mb-4 flex items-center gap-2"><MapPin size={18}/> Add a stamp</h3>
          <form onSubmit={addStamp} className="space-y-3">
            <select required className="input" value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})}>
              <option value="">Which destination?</option>
              {destinations.map(d => <option key={d.id} value={d.id}>{d.name}, {d.state_name}</option>)}
            </select>
            <input required type="date" className="input" value={form.visited_on} onChange={e=>setForm({...form,visited_on:e.target.value})}/>
            <input placeholder="A short note (optional)" className="input" value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/>
            <button className="btn-primary w-full justify-center"><Plus size={14}/> Stamp this trip</button>
          </form>
        </div>

        <div className="md:col-span-7 space-y-6">
          <div className="card p-6">
            <h3 className="font-display text-xl mb-4 flex items-center gap-2"><Award size={18}/> Badges</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {allBadges.map(b => {
                const earned = earnedCodes.has(b.code)
                return (
                  <div key={b.id} className={`rounded-xl p-4 text-center border ${earned ? 'bg-cream-100 border-olive/40' : 'bg-cream-50 border-sand/30 opacity-50'}`}>
                    <div className="text-3xl mb-1">{b.icon || '🎖️'}</div>
                    <div className="font-display text-sm">{b.name}</div>
                    <div className="text-[10px] text-char-soft mt-1">{b.description}</div>
                    {earned && <span className="chip mt-2 !bg-olive !text-cream-50 !border-olive"><BadgeCheck size={10}/> earned</span>}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-display text-xl mb-4">Stamp book</h3>
            {stamps.length===0 ? (
              <p className="text-xs text-char-soft">No stamps yet — record your first visit above.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {stamps.map(s => (
                  <div key={s.id} className="rounded-xl overflow-hidden border border-sand/40">
                    <div className="aspect-[4/3]"><img src={s.hero_image} alt="" className="w-full h-full object-cover"/></div>
                    <div className="p-3">
                      <div className="font-display text-sm">{s.destination_name}</div>
                      <div className="text-[11px] text-char-soft">{s.state_name} · {s.visited_on}</div>
                      {s.note && <div className="text-xs mt-1">"{s.note}"</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Empty({ title, sub }) {
  return (
    <div className="py-20 text-center">
      <h3 className="font-display text-2xl mb-2">{title}</h3>
      <p className="text-char-soft text-sm">{sub}</p>
    </div>
  )
}
