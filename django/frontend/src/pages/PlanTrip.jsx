import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import {
  Sparkles, Wallet, Users, Calendar, Save, UserPlus, Check, Wand2, Cog,
  AlertCircle, Heart, Plane, MessageSquare, Send, X, Loader2, MapPin,
  Compass, BadgeCheck, ArrowLeft, ArrowRight, Hotel,
} from 'lucide-react'

const INTERESTS = ['heritage','food','nature','adventure','spiritual','photography','nightlife','culture']
const STYLES = ['relaxed','balanced','packed','off-beat']
const STEPS = [
  { n: 1, label: 'Where' },
  { n: 2, label: 'When' },
  { n: 3, label: 'Who' },
  { n: 4, label: 'Stay' },
  { n: 5, label: 'Review' },
]

function daysBetween(a, b) {
  const MS = 1000*60*60*24
  const d = Math.round((new Date(b).setHours(0,0,0,0) - new Date(a).setHours(0,0,0,0)) / MS)
  return d < 0 ? 0 : d
}
const todayISO = () => new Date().toISOString().slice(0,10)
const plusDays = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate()+n); return d.toISOString().slice(0,10) }

export default function PlanTrip() {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [destinations, setDestinations] = useState([])
  const [listings, setListings] = useState([])
  const [loadingListings, setLoadingListings] = useState(false)

  const [form, setForm] = useState({
    destination_slug: params.get('destination') || '',
    starting_location: '',
    start_date: todayISO(),
    end_date: plusDays(todayISO(), 3),
    travellers: 2,
    budget_inr: 25000,
    interests: [],
    style: 'balanced',
    engine: 'ai',
    listing_id: null,          // selected stay
  })

  const days = useMemo(
    () => Math.max(1, daysBetween(form.start_date, form.end_date) + 1),
    [form.start_date, form.end_date]
  )

  const destination = useMemo(
    () => destinations.find(d => d.slug === form.destination_slug),
    [destinations, form.destination_slug]
  )
  const selectedListing = useMemo(
    () => listings.find(l => l.id === form.listing_id),
    [listings, form.listing_id]
  )

  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [savedTripId, setSavedTripId] = useState(null)
  const [savedMode, setSavedMode] = useState(null)
  const [saving, setSaving] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [inviteMsg, setInviteMsg] = useState('')
  const [chatOpen, setChatOpen] = useState(false)
  const [chatHistory, setChatHistory] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const [chatErr, setChatErr] = useState('')

  useEffect(() => {
    api.get('/destinations/?page_size=100').then(r => setDestinations(r.data.results || []))
  }, [])

  // When destination changes, fetch stays near it
  useEffect(() => {
    if (!form.destination_slug) { setListings([]); return }
    setLoadingListings(true)
    api.get(`/listings/?destination__slug=${form.destination_slug}&page_size=50`)
      .then(r => {
        const stays = (r.data.results || []).filter(l => l.kind === 'hotel' || l.kind === 'homestay')
        setListings(stays)
      })
      .finally(() => setLoadingListings(false))
    // reset chosen listing when destination changes
    setForm(f => ({ ...f, listing_id: null }))
  }, [form.destination_slug])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleInterest = (i) =>
    setForm(f => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter(x => x!==i) : [...f.interests, i] }))

  const canAdvance = (() => {
    if (step === 1) return !!form.destination_slug
    if (step === 2) return !!form.start_date && !!form.end_date && days >= 1 && days <= 30
    if (step === 3) return form.travellers >= 1 && form.budget_inr >= 0
    if (step === 4) return true  // stay is optional
    if (step === 5) return true
    return false
  })()

  const generate = async () => {
    setLoading(true)
    setPlan(null); setSavedTripId(null); setSavedMode(null)
    setChatHistory([]); setChatOpen(false)
    try {
      const r = await api.post('/plan-trip/', { ...form, days })
      setPlan(r.data)
      setStep(6)
    } finally { setLoading(false) }
  }

  const saveTrip = async (mode) => {
    if (!user) return nav('/login?next=/plan')
    setSaving(mode)
    try {
      const payload = {
        ...form, days, save: true, plan,
        start_date: mode === 'start' ? todayISO() : form.start_date,
        end_date:   mode === 'start' ? plusDays(todayISO(), (plan?.days?.length || days) - 1) : form.end_date,
      }
      if (mode === 'wishlist') {
        // wishlist = save without dates so Home lists it as 'saved for later'
        payload.start_date = null
        payload.end_date = null
      }
      const r = await api.post('/plan-trip/', payload)
      setPlan(prev => ({ ...prev, itinerary_id: r.data.itinerary_id }))
      setSavedTripId(r.data.itinerary_id)
      setSavedMode(mode)
    } finally { setSaving('') }
  }

  const invite = async (e) => {
    e.preventDefault()
    if (!savedTripId || !inviteName) return
    try {
      await api.post(`/itineraries/${savedTripId}/members/`, { username: inviteName })
      setInviteMsg(`@${inviteName} added.`)
      setInviteName('')
      setTimeout(() => setInviteMsg(''), 2500)
    } catch {
      setInviteMsg(`Could not add @${inviteName} — check the username.`)
    }
  }

  const sendChat = async (e) => {
    e?.preventDefault?.()
    const msg = chatInput.trim()
    if (!msg || !plan) return
    setChatBusy(true); setChatErr('')
    setChatHistory(h => [...h, { role: 'user', text: msg }])
    setChatInput('')
    try {
      const r = await api.post('/plan-chat/', { plan, message: msg, history: chatHistory })
      const reply = r.data?.reply || 'Updated the plan.'
      const newPlan = r.data?.plan
      setChatHistory(h => [...h, { role: 'model', text: reply }])
      if (newPlan) setPlan(p => ({ ...newPlan, destination: p?.destination, destination_slug: p?.destination_slug, engine: 'ai', ai_model: r.data.ai_model }))
    } catch (err) {
      const d = err?.response?.data?.detail || err.message
      setChatErr(d); setChatHistory(h => [...h, { role: 'model', text: `(couldn't update — ${d})` }])
    } finally { setChatBusy(false) }
  }

  return (
    <div className="pt-28 pb-24">
      <section className="section">
        <div className="eyebrow mb-3">Plan your trip</div>
        <h1 className="font-display text-5xl md:text-6xl leading-[1.05] max-w-3xl">
          {step === 6 ? 'Your plan is ready.' : 'Build your trip, step by step.'}
        </h1>
      </section>

      <section className="section mt-10 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-7">
          <div className="card p-6 md:p-8">

            {/* ── Step indicator ── */}
            {step <= 5 && (
              <div className="flex items-center gap-2 mb-8 text-xs overflow-x-auto">
                {STEPS.map((s, i) => {
                  const active = step === s.n
                  const done = step > s.n
                  return (
                    <div key={s.n} className="flex items-center gap-2 whitespace-nowrap">
                      <div className={`w-7 h-7 rounded-full grid place-items-center text-[11px]
                                       ${active ? 'bg-char text-cream-50'
                                          : done ? 'bg-olive text-cream-50' : 'bg-cream-100 text-char-soft'}`}>
                        {done ? <Check size={12}/> : s.n}
                      </div>
                      <span className={`uppercase tracking-widest ${active ? 'text-char' : 'text-char-soft/70'}`}>{s.label}</span>
                      {i < STEPS.length - 1 && <div className="w-6 h-px bg-sand"/>}
                    </div>
                  )
                })}
              </div>
            )}

            {/* ── Step 1: Where ── */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="label flex items-center gap-1"><MapPin size={11}/> Destination</label>
                  <select required className="input" value={form.destination_slug}
                          onChange={e=>set('destination_slug', e.target.value)}>
                    <option value="">Pick a destination…</option>
                    {destinations.map(d => (
                      <option key={d.slug} value={d.slug}>{d.name} — {d.state_name}</option>
                    ))}
                  </select>
                  {destination && (
                    <div className="mt-3 rounded-xl overflow-hidden relative aspect-[16/8]">
                      <img src={destination.hero_image} alt={destination.name}
                           className="w-full h-full object-cover"/>
                      <div className="absolute inset-0 hero-gradient"/>
                      <div className="absolute bottom-3 left-4 text-cream-50">
                        <div className="text-[10px] uppercase tracking-[0.3em]">{destination.region} · {destination.category}</div>
                        <div className="font-display text-2xl">{destination.name}</div>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <label className="label flex items-center gap-1"><Plane size={11}/> Leaving from (optional)</label>
                  <input className="input" placeholder="e.g. Delhi, Mumbai, Bangalore…"
                         value={form.starting_location} onChange={e=>set('starting_location', e.target.value)}/>
                  <div className="text-[11px] text-char-soft mt-1">
                    We'll use this to add a travel day to and from your destination.
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 2: When ── */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label flex items-center gap-1"><Calendar size={11}/> Leaving on</label>
                    <input type="date" required min={todayISO()} className="input"
                           value={form.start_date} onChange={e=>{
                             const s = e.target.value
                             set('start_date', s)
                             // keep end >= start
                             if (form.end_date < s) set('end_date', plusDays(s, 3))
                           }}/>
                  </div>
                  <div>
                    <label className="label flex items-center gap-1"><Calendar size={11}/> Returning on</label>
                    <input type="date" required min={form.start_date} className="input"
                           value={form.end_date} onChange={e=>set('end_date', e.target.value)}/>
                  </div>
                </div>
                <div className="rounded-xl bg-cream-100 p-4 text-sm flex items-center justify-between">
                  <span className="text-char-soft">Duration</span>
                  <b className="font-display text-xl">{days} day{days===1?'':'s'}</b>
                </div>
              </div>
            )}

            {/* ── Step 3: Who ── */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="label flex items-center gap-1"><Users size={11}/> Travellers</label>
                    <input type="number" min="1" max="20" className="input"
                           value={form.travellers} onChange={e=>set('travellers', +e.target.value)}/>
                  </div>
                  <div>
                    <label className="label flex items-center gap-1"><Wallet size={11}/> Total budget (₹)</label>
                    <input type="number" min="0" step="1000" className="input"
                           value={form.budget_inr} onChange={e=>set('budget_inr', +e.target.value)}/>
                    <div className="text-[11px] text-char-soft mt-1">
                      ≈ ₹{Math.round((form.budget_inr||0) / Math.max(1, form.travellers*days)).toLocaleString('en-IN')} per person per day
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label">Interests</label>
                  <div className="flex flex-wrap gap-2">
                    {INTERESTS.map(i => (
                      <button key={i} type="button" onClick={()=>toggleInterest(i)}
                              className={`chip capitalize ${form.interests.includes(i) ? '!bg-char !text-cream-50 !border-char':''}`}>
                        {i}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Style</label>
                  <div className="flex flex-wrap gap-2">
                    {STYLES.map(s => (
                      <button key={s} type="button" onClick={()=>set('style', s)}
                              className={`chip capitalize ${form.style===s ? '!bg-olive !text-cream-50 !border-olive':''}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ── Step 4: Stay ── */}
            {step === 4 && (
              <div>
                <div className="flex items-end justify-between mb-5">
                  <div>
                    <div className="eyebrow mb-1 flex items-center gap-1"><Hotel size={11}/> Pick a stay in {destination?.name || 'your destination'}</div>
                    <p className="text-xs text-char-soft">
                      Verified hotels and homestays near {destination?.name || 'the destination'}. Or skip — we'll use a baseline estimate.
                    </p>
                  </div>
                  <button type="button" onClick={()=>set('listing_id', null)}
                          className={`chip ${!form.listing_id ? '!bg-char !text-cream-50 !border-char':''}`}>
                    Skip — no stay yet
                  </button>
                </div>

                {loadingListings ? (
                  <div className="py-10 text-center text-char-soft text-sm flex items-center justify-center gap-2">
                    <Loader2 size={14} className="animate-spin"/> Loading stays…
                  </div>
                ) : listings.length === 0 ? (
                  <div className="rounded-xl bg-cream-100 p-6 text-sm text-char-soft">
                    No listings yet near {destination?.name}. You can skip this step; the planner will budget a generic lodging estimate.
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {listings.map(l => {
                      const active = form.listing_id === l.id
                      return (
                        <button key={l.id} type="button" onClick={()=>set('listing_id', l.id)}
                                className={`text-left rounded-2xl overflow-hidden border-2 transition
                                            ${active ? 'border-char bg-char text-cream-50' : 'border-sand bg-white hover:border-char/40'}`}>
                          <div className="aspect-[4/3] overflow-hidden">
                            <img src={l.hero_image} alt={l.title} className="w-full h-full object-cover"/>
                          </div>
                          <div className="p-4">
                            <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest opacity-80">
                              {l.kind}
                            </div>
                            <div className="font-display text-lg mt-0.5 leading-tight truncate">{l.title}</div>
                            <div className="text-[11px] opacity-80 mt-1 truncate">{l.operator_name}</div>
                            <div className="text-sm mt-2">
                              ₹{l.price_per_unit_inr.toLocaleString('en-IN')} <span className={active ? 'text-cream-100/70' : 'text-char-soft'}>{l.unit_label}</span>
                            </div>
                            {active && <div className="mt-2 chip !bg-sand !text-char !border-sand"><Check size={11}/> selected</div>}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── Step 5: Review ── */}
            {step === 5 && (
              <div className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Destination"  value={destination ? `${destination.name}, ${destination.state_name}` : '—'}/>
                  <Field label="Leaving from" value={form.starting_location || '—'}/>
                  <Field label="Dates"        value={`${form.start_date} → ${form.end_date}  ·  ${days} day${days===1?'':'s'}`}/>
                  <Field label="Travellers"   value={`${form.travellers}`}/>
                  <Field label="Budget"       value={`₹${Number(form.budget_inr).toLocaleString('en-IN')}`}/>
                  <Field label="Style"        value={form.style}/>
                  <Field label="Interests"    value={form.interests.join(', ') || 'general'}/>
                  <Field label="Stay"         value={selectedListing ? `${selectedListing.title} · ₹${selectedListing.price_per_unit_inr} ${selectedListing.unit_label}` : 'No stay selected (baseline estimate)'}/>
                </div>

                <div>
                  <label className="label">Draft engine</label>
                  <div className="flex gap-2 flex-wrap">
                    <button type="button" onClick={()=>set('engine','rules')}
                            className={`chip ${form.engine==='rules' ? '!bg-char !text-cream-50 !border-char':''}`}>
                      <Cog size={12}/> Rule-based (offline)
                    </button>
                    <button type="button" onClick={()=>set('engine','ai')}
                            className={`chip ${form.engine==='ai' ? '!bg-char !text-cream-50 !border-char':''}`}>
                      <Wand2 size={12}/> AI (Gemini)
                    </button>
                  </div>
                </div>

                <button onClick={generate} disabled={loading}
                        className="btn-primary w-full justify-center disabled:opacity-40">
                  <Sparkles size={14}/> {loading ? 'Drafting your itinerary…' : 'Generate itinerary'}
                </button>
              </div>
            )}

            {/* ── Step controls ── */}
            {step <= 5 && (
              <div className="mt-8 flex items-center justify-between pt-5 border-t border-sand/40">
                <button onClick={()=>setStep(s => Math.max(1, s-1))}
                        disabled={step === 1}
                        className="btn-ghost disabled:opacity-40">
                  <ArrowLeft size={14}/> Back
                </button>
                {step < 5 ? (
                  <button onClick={()=>setStep(s => s+1)} disabled={!canAdvance}
                          className="btn-primary disabled:opacity-40">
                    Next <ArrowRight size={14}/>
                  </button>
                ) : null}
              </div>
            )}

            {/* ── Step 6: Result ── */}
            {step === 6 && plan && (
              <div>
                <div className="eyebrow mb-3 flex items-center gap-2">
                  Draft itinerary
                  {plan.engine === 'ai'
                    ? <span className="chip !bg-olive !text-cream-50 !border-olive !normal-case tracking-normal"><Wand2 size={11}/> AI draft</span>
                    : <span className="chip !normal-case tracking-normal"><Cog size={11}/> Rule-based</span>}
                </div>
                <h2 className="font-display text-3xl mb-2">{plan.destination} · {plan.days.length} days</h2>
                <div className="text-sm text-char-soft mb-4">
                  Estimated cost: <b className="text-char">₹{plan.estimated_cost_inr.toLocaleString('en-IN')}</b>
                  {!plan.within_budget && <span className="text-earth"> · over budget</span>}
                  {selectedListing && <span> · includes {selectedListing.title}</span>}
                </div>
                {plan.fallback_reason && (
                  <div className="mb-6 rounded-xl bg-cream-100 border border-sand/40 p-3 text-xs text-char-soft flex items-start gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5 text-earth"/>
                    <span>{plan.fallback_reason}</span>
                  </div>
                )}

                {/* Action card */}
                {savedTripId ? (
                  <div className="mb-6 rounded-xl bg-cream-100 p-5">
                    <div className="flex items-center gap-2 mb-2 text-olive-dark">
                      <Check size={16}/>
                      <span className="font-display text-lg">
                        {savedMode === 'start' ? 'Trip started — it\'s on your Home now' : 'Saved to your trips'}
                      </span>
                    </div>
                    <p className="text-xs text-char-soft mb-4">
                      {savedMode === 'start'
                        ? 'Your home dashboard shows the day-by-day plan.'
                        : 'Open it later from My Travel.'}
                    </p>
                    <form onSubmit={invite} className="flex gap-2 mb-3">
                      <input placeholder="Invite by username" className="input !py-2"
                             value={inviteName} onChange={e=>setInviteName(e.target.value)}/>
                      <button className="btn-primary !py-2 whitespace-nowrap"><UserPlus size={13}/> Add</button>
                    </form>
                    {inviteMsg && <div className="text-xs text-char-soft mb-3">{inviteMsg}</div>}
                    <div className="flex gap-2">
                      <Link to={`/my-travel/trips/${savedTripId}`} className="btn-outline !py-2 text-xs">
                        Open the trip →
                      </Link>
                      {savedMode !== 'start' && (
                        <Link to="/home" className="btn-ghost !py-2 text-xs">Go to Home</Link>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mb-6 grid sm:grid-cols-3 gap-2">
                    <button onClick={()=>saveTrip('wishlist')} disabled={!!saving}
                            className="card !rounded-xl p-4 text-left hover:border-char/40 disabled:opacity-50 transition">
                      <div className="flex items-center gap-2 mb-1 text-earth">
                        {saving === 'wishlist' ? <Loader2 size={16} className="animate-spin"/> : <Heart size={16}/>}
                      </div>
                      <div className="font-display text-base">Wishlist for later</div>
                      <div className="text-[11px] text-char-soft mt-0.5">Save without dates.</div>
                    </button>
                    <button onClick={()=>saveTrip('start')} disabled={!!saving}
                            className="card !rounded-xl p-4 text-left !bg-char !text-cream-50 hover:!bg-earth-dark disabled:opacity-50 transition">
                      <div className="flex items-center gap-2 mb-1 text-sand">
                        {saving === 'start' ? <Loader2 size={16} className="animate-spin"/> : <Plane size={16}/>}
                      </div>
                      <div className="font-display text-base">Start trip now</div>
                      <div className="text-[11px] text-cream-100/70 mt-0.5">Shows on Home from today.</div>
                    </button>
                    <button onClick={()=>setChatOpen(v=>!v)}
                            className={`card !rounded-xl p-4 text-left transition
                                        ${chatOpen ? '!bg-olive !text-cream-50' : 'hover:border-char/40'}`}>
                      <div className={`flex items-center gap-2 mb-1 ${chatOpen ? 'text-sand' : 'text-olive-dark'}`}>
                        <MessageSquare size={16}/>
                      </div>
                      <div className="font-display text-base">Refine with AI</div>
                      <div className={`text-[11px] mt-0.5 ${chatOpen ? 'text-cream-100/70' : 'text-char-soft'}`}>
                        Chat Gemini — "skip the museum".
                      </div>
                    </button>
                  </div>
                )}

                {/* Chat panel */}
                {chatOpen && !savedTripId && (
                  <div className="mb-6 card !rounded-xl overflow-hidden">
                    <div className="px-4 py-3 bg-cream-100 flex items-center justify-between">
                      <div className="eyebrow !mb-0 flex items-center gap-2">
                        <MessageSquare size={11}/> Refine with Gemini
                      </div>
                      <button onClick={()=>setChatOpen(false)} className="text-char-soft hover:text-char"><X size={14}/></button>
                    </div>
                    <div className="p-4 max-h-80 overflow-y-auto space-y-3 text-sm">
                      {chatHistory.length === 0 && (
                        <div className="text-xs text-char-soft">
                          Tell Gemini what to change. Examples:
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {['Skip the museum', 'Add a sunrise trek on day 2', 'Make it more relaxed',
                              'Add a vegetarian food walk each day', 'Keep it under ₹20,000'].map(s => (
                              <button key={s} type="button" onClick={()=>setChatInput(s)}
                                      className="chip hover:!bg-char hover:!text-cream-50 hover:!border-char">{s}</button>
                            ))}
                          </div>
                        </div>
                      )}
                      {chatHistory.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-2xl px-4 py-2
                                          ${m.role === 'user' ? 'bg-char text-cream-50 rounded-br-sm' : 'bg-cream-100 text-char rounded-bl-sm'}`}>
                            {m.text}
                          </div>
                        </div>
                      ))}
                      {chatBusy && (
                        <div className="flex justify-start">
                          <div className="rounded-2xl rounded-bl-sm px-4 py-2 bg-cream-100 text-char-soft text-xs flex items-center gap-2">
                            <Loader2 size={12} className="animate-spin"/> Gemini is updating the plan…
                          </div>
                        </div>
                      )}
                    </div>
                    {chatErr && <div className="px-4 pb-2 text-[11px] text-earth">{chatErr}</div>}
                    <form onSubmit={sendChat} className="p-3 border-t border-sand/40 flex gap-2">
                      <input value={chatInput} onChange={e=>setChatInput(e.target.value)}
                             placeholder="Ask Gemini to tweak the plan…" className="input !py-2 flex-1"/>
                      <button disabled={chatBusy || !chatInput.trim()}
                              className="btn-primary !py-2 !px-4 disabled:opacity-40">
                        <Send size={14}/>
                      </button>
                    </form>
                  </div>
                )}

                {/* Days */}
                <div className="space-y-6">
                  {plan.days.map(day => (
                    <div key={day.day_number} className="border-l-2 border-olive pl-5">
                      <div className="font-display text-xl mb-3">{day.theme}</div>
                      <ul className="space-y-3">
                        {day.activities.map((a,i) => (
                          <li key={i} className="flex gap-4 text-sm">
                            <span className="text-char-soft w-16 tabular-nums">{a.time}</span>
                            <div className="flex-1">
                              <div className="font-medium">{a.title}</div>
                              <div className="text-xs text-char-soft">{a.location}{a.cost ? ` · ₹${a.cost}` : ''}</div>
                            </div>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-3 text-xs text-char-soft">Day total: ₹{day.estimated_cost_inr.toLocaleString('en-IN')}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex gap-2">
                  <button onClick={()=>{ setStep(1); setPlan(null); setSavedTripId(null) }}
                          className="btn-ghost">Start over</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Right rail: summary ── */}
        <aside className="md:col-span-5">
          <div className="card p-6 sticky top-28">
            <div className="eyebrow mb-3">Your trip so far</div>
            <ul className="space-y-3 text-sm">
              <SummaryRow label="Destination"  value={destination ? `${destination.name}, ${destination.state_name}` : '—'}/>
              <SummaryRow label="Leaving from" value={form.starting_location || '—'}/>
              <SummaryRow label="Dates"        value={`${form.start_date} → ${form.end_date}`}/>
              <SummaryRow label="Duration"     value={`${days} day${days===1?'':'s'}`}/>
              <SummaryRow label="Travellers"   value={String(form.travellers)}/>
              <SummaryRow label="Budget"       value={`₹${Number(form.budget_inr).toLocaleString('en-IN')}`}/>
              <SummaryRow label="Style"        value={form.style}/>
              <SummaryRow label="Interests"    value={form.interests.join(', ') || 'general'}/>
              <SummaryRow label="Stay"         value={selectedListing ? selectedListing.title : '—'}/>
            </ul>
          </div>
        </aside>
      </section>
    </div>
  )
}

function Field({ label, value }) {
  return (
    <div className="rounded-xl border border-sand/50 bg-white p-3">
      <div className="text-[11px] uppercase tracking-widest text-char-soft">{label}</div>
      <div className="mt-1 text-sm">{value}</div>
    </div>
  )
}

function SummaryRow({ label, value }) {
  return (
    <li className="flex justify-between gap-3 border-b border-sand/40 pb-3 last:border-0">
      <span className="text-[11px] uppercase tracking-widest text-char-soft shrink-0">{label}</span>
      <span className="text-right min-w-0 truncate">{value}</span>
    </li>
  )
}
