import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import {
  MapPin, Phone, Mail, Clock, Users, Check, X, Heart, Home,
  Shield, CheckCircle2, HelpCircle, Bed, Camera, Info, ArrowRight,
  Sparkles,
} from 'lucide-react'
import MiniMap from '../components/MiniMap.jsx'
import Reviews from '../components/Reviews.jsx'
import { StarDisplay } from '../components/StarRating.jsx'

export default function ListingDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const nav = useNavigate()
  const [l, setL] = useState(null)
  const [dest, setDest] = useState(null)
  const [other, setOther] = useState([])
  const [form, setForm] = useState({ start_date:'', end_date:'', guests:1, notes:'' })
  const [status, setStatus] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => { api.get(`/listings/${slug}/`).then(r => setL(r.data)) }, [slug])
  useEffect(() => {
    if (!l?.destination_name) return
    api.get(`/destinations/?search=${encodeURIComponent(l.destination_name)}&page_size=1`)
      .then(r => {
        const sl = r.data.results?.[0]?.slug
        if (sl) api.get(`/destinations/${sl}/`).then(rr => setDest(rr.data))
      })
    api.get(`/listings/?destination__slug=${l.destination}&page_size=6`).catch(()=>{})
  }, [l])
  useEffect(() => {
    if (!dest?.slug) return
    api.get(`/listings/?destination__slug=${dest.slug}&page_size=6`)
      .then(r => setOther((r.data.results || []).filter(x => x.id !== l?.id).slice(0, 3)))
      .catch(() => setOther([]))
  }, [dest?.slug, l?.id])

  const book = async (e) => {
    e.preventDefault()
    if (!user) return nav('/login')
    try {
      await api.post('/bookings/', { ...form, listing: l.id })
      setStatus('Booking confirmed — see it in My Travel.')
    } catch (err) {
      setStatus(err?.response?.data?.detail || 'Could not create booking.')
    }
  }
  const toggleWishlist = async () => {
    if (!user) return nav('/login')
    try { await api.post('/wishlist/', { listing: l.id }); setSaved(true) }
    catch { setSaved(true) }
  }

  // Price estimate
  const estimate = useMemo(() => {
    if (!l || !form.start_date || !form.end_date) return null
    const nights = Math.max(1, Math.round((new Date(form.end_date) - new Date(form.start_date)) / 86400000))
    const extraGuest = Math.max(1, Math.ceil(form.guests / Math.max(1, l.capacity)))
    return { nights, total: nights * l.price_per_unit_inr * extraGuest }
  }, [l, form])

  if (!l) return <div className="pt-32 section text-char-soft">Loading…</div>

  const galleryItems = (Array.isArray(l.gallery) && l.gallery.length > 0) ? l.gallery : []

  return (
    <div className="pt-20">
      {/* Hero */}
      <div className="relative h-[65vh] w-full overflow-hidden">
        <img src={l.hero_image} alt={l.title} className="absolute inset-0 w-full h-full object-cover kenburns"/>
        <div className="absolute inset-0 bg-gradient-to-b from-char/10 via-char/5 to-char/85"/>
        <div className="absolute bottom-0 left-0 right-0 section pb-12">
          <div className="text-cream-100/90 eyebrow mb-3 capitalize">
            {l.kind}{l.destination_name ? ` · ${l.destination_name}` : ''}
          </div>
          <h1 className="font-display text-6xl md:text-7xl text-cream-50 leading-[0.95] max-w-4xl">{l.title}</h1>
          {l.summary && <p className="mt-4 text-cream-100/90 text-xl max-w-3xl font-display italic">{l.summary}</p>}
        </div>
      </div>

      {/* Quick-facts band */}
      <div className="section -mt-10 relative z-10">
        <div className="card !rounded-2xl p-5 grid grid-cols-2 md:grid-cols-5 gap-4 shadow-xl">
          <QuickFact Icon={Users}  label="Sleeps"      value={`Up to ${l.capacity} ${l.capacity===1?'guest':'guests'}`}/>
          <QuickFact Icon={Clock}  label="Check-in"    value={l.check_in_time || '2:00 PM'}/>
          <QuickFact Icon={Clock}  label="Check-out"   value={l.check_out_time || '11:00 AM'}/>
          <QuickFact Icon={Shield} label="Cancellation" value={<span className="text-xs">Flexible</span>}/>
          <QuickFact Icon={Home}   label="Host since"  value={l.host_since || '—'}/>
        </div>
      </div>

      <div className="section grid md:grid-cols-12 gap-12 mt-14">
        <div className="md:col-span-8 space-y-12">

          {/* About */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              {l.review_count > 0 && <StarDisplay value={l.avg_rating} count={l.review_count} size={14}/>}
            </div>
            <p className="font-display text-2xl leading-snug">{l.description}</p>
          </section>

          {/* Gallery */}
          {galleryItems.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Camera size={12}/> Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {galleryItems.map((src, i) => (
                  <div key={i} className="aspect-[4/3] rounded-xl overflow-hidden">
                    <img src={src} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"/>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Rooms */}
          {l.rooms_info?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Bed size={12}/> Rooms available</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {l.rooms_info.map((r, i) => (
                  <div key={i} className="card overflow-hidden">
                    {r.image && (
                      <div className="aspect-[16/10] overflow-hidden">
                        <img src={r.image} alt={r.name} className="w-full h-full object-cover"/>
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <div className="font-display text-xl leading-tight">{r.name}</div>
                        <span className="text-sm whitespace-nowrap">₹{Number(r.price).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-[11px] text-char-soft mb-2 flex items-center gap-2">
                        <Users size={11}/> sleeps {r.capacity}
                      </div>
                      {r.description && <p className="text-sm text-char-soft leading-relaxed">{r.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Amenities */}
          {l.amenities?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Sparkles size={12}/> Amenities</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {l.amenities.map(a => (
                  <div key={a} className="flex items-center gap-2 text-sm text-char/90">
                    <Check size={14} className="text-olive-dark shrink-0"/>
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Included / Not included */}
          {(l.included?.length > 0 || l.not_included?.length > 0) && (
            <section className="grid md:grid-cols-2 gap-6">
              {l.included?.length > 0 && (
                <div className="card p-5 bg-olive/5 border-olive/20">
                  <h3 className="eyebrow mb-3 flex items-center gap-2 !text-olive-dark"><CheckCircle2 size={12}/> Included in the price</h3>
                  <ul className="space-y-2">
                    {l.included.map(x => (
                      <li key={x} className="flex items-start gap-2 text-sm">
                        <Check size={14} className="text-olive-dark shrink-0 mt-0.5"/>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {l.not_included?.length > 0 && (
                <div className="card p-5 bg-earth/5 border-earth/20">
                  <h3 className="eyebrow mb-3 flex items-center gap-2 !text-earth"><X size={12}/> Not included</h3>
                  <ul className="space-y-2">
                    {l.not_included.map(x => (
                      <li key={x} className="flex items-start gap-2 text-sm text-char-soft">
                        <X size={14} className="text-earth shrink-0 mt-0.5"/>
                        <span>{x}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* About the host */}
          {l.about_host && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Home size={12}/> About the host</h2>
              <div className="card p-6 flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-char text-cream-50 grid place-items-center font-display text-xl shrink-0">
                  {(l.operator_name || 'H').slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xl">{l.operator_name}</div>
                  {l.host_since && <div className="text-[11px] text-char-soft mb-2">Hosting since {l.host_since}</div>}
                  <p className="text-sm text-char/90 leading-relaxed">{l.about_host}</p>
                </div>
              </div>
            </section>
          )}

          {/* Nearby attractions */}
          {l.nearby_attractions?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><MapPin size={12}/> What's nearby</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {l.nearby_attractions.map((n, i) => (
                  <div key={i} className="card p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-cream-100 grid place-items-center shrink-0">
                      <MapPin size={14} className="text-char-soft"/>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-base leading-tight">{n.name}</div>
                      <div className="text-[11px] text-char-soft">{n.distance}{n.time ? ` · ${n.time}` : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* House rules */}
          {l.house_rules?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Info size={12}/> House rules</h2>
              <ul className="space-y-2">
                {l.house_rules.map((r, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className="w-6 h-6 rounded-full bg-cream-100 text-char-soft grid place-items-center text-xs shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-char/90">{r}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Cancellation */}
          {l.cancellation_policy && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Shield size={12}/> Cancellation policy</h2>
              <div className="card p-5">
                <p className="text-sm leading-relaxed text-char/90">{l.cancellation_policy}</p>
              </div>
            </section>
          )}

          {/* FAQs */}
          {l.faqs?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><HelpCircle size={12}/> Frequently asked</h2>
              <div className="space-y-2">
                {l.faqs.map((f, i) => <FaqItem key={i} q={f.q} a={f.a}/>)}
              </div>
            </section>
          )}

          {/* Location map */}
          {dest?.latitude && dest?.longitude && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><MapPin size={12}/> Where you'll be · {dest.name}</h2>
              <MiniMap lat={dest.latitude} lon={dest.longitude} label={l.title} height={300} zoom={10}/>
            </section>
          )}

          {/* Operator contact */}
          {(l.operator_phone || l.operator_email) && (
            <section>
              <h2 className="eyebrow mb-4">Operator contact</h2>
              <div className="card p-5 flex flex-wrap gap-6 text-sm text-char/90">
                {l.operator_phone && <span className="flex items-center gap-2"><Phone size={14}/> {l.operator_phone}</span>}
                {l.operator_email && <span className="flex items-center gap-2"><Mail size={14}/> {l.operator_email}</span>}
              </div>
            </section>
          )}

          {/* Other listings in this destination */}
          {other.length > 0 && (
            <section>
              <div className="flex items-end justify-between mb-4">
                <h2 className="eyebrow">Other stays in {l.destination_name}</h2>
                <Link to={`/stays?destination=${dest?.slug || ''}`} className="text-xs text-char-soft hover:text-char">All in {l.destination_name} →</Link>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {other.map(o => (
                  <Link key={o.id} to={`/listings/${o.slug}`} className="card overflow-hidden group">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img src={o.hero_image} alt={o.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
                    </div>
                    <div className="p-4">
                      <div className="eyebrow mb-1 capitalize">{o.kind}</div>
                      <div className="font-display text-base leading-tight">{o.title}</div>
                      <div className="text-xs text-char-soft mt-1">{o.operator_name}</div>
                      <div className="text-sm mt-2">₹{o.price_per_unit_inr.toLocaleString('en-IN')} <span className="text-char-soft">{o.unit_label}</span></div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="pt-4">
            <Reviews
              listingSlug={l.slug} listingId={l.id}
              avgRating={l.avg_rating} reviewCount={l.review_count}
            />
          </section>
        </div>

        {/* Sidebar — booking form */}
        <aside className="md:col-span-4">
          <div className="card p-6 md:sticky md:top-28">
            <div className="flex items-baseline justify-between gap-3 mb-1">
              <div className="font-display text-3xl">₹{l.price_per_unit_inr.toLocaleString('en-IN')}</div>
              {l.review_count > 0 && <StarDisplay value={l.avg_rating} count={l.review_count} size={12} showCount={true}/>}
            </div>
            <div className="text-xs text-char-soft mb-5">{l.unit_label}</div>

            <form className="space-y-3" onSubmit={book}>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="label">Check-in</label>
                  <input type="date" required className="input !py-2" value={form.start_date} onChange={e=>setForm({...form,start_date:e.target.value})}/>
                </div>
                <div>
                  <label className="label">Check-out</label>
                  <input type="date" required min={form.start_date} className="input !py-2" value={form.end_date} onChange={e=>setForm({...form,end_date:e.target.value})}/>
                </div>
              </div>
              <div>
                <label className="label">Guests</label>
                <input type="number" min="1" max="20" className="input !py-2" value={form.guests} onChange={e=>setForm({...form,guests:+e.target.value})}/>
              </div>
              <div>
                <label className="label">Notes (optional)</label>
                <textarea className="input !rounded-2xl !py-2" rows="2" placeholder="Any requests?"
                          value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})}/>
              </div>

              {estimate && (
                <div className="rounded-lg bg-cream-100 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span>{estimate.nights} night{estimate.nights===1?'':'s'} × ₹{l.price_per_unit_inr.toLocaleString('en-IN')}</span>
                    <span>₹{estimate.total.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-medium pt-1 border-t border-sand/40">
                    <span>Total</span>
                    <span>₹{estimate.total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              )}

              <button className="btn-primary w-full justify-center">Book now <ArrowRight size={14}/></button>
              <button type="button" onClick={toggleWishlist}
                      className={`btn-outline w-full justify-center ${saved ? '!bg-char !text-cream-50 !border-char' : ''}`}>
                <Heart size={14}/> {saved ? 'Saved' : 'Save for later'}
              </button>
              {status && <div className="text-xs text-char-soft text-center">{status}</div>}
            </form>

            <div className="mt-6 pt-5 border-t border-sand/40 space-y-2 text-[11px] text-char-soft">
              <div className="flex items-center gap-2"><Shield size={11}/> Free cancellation window applies</div>
              <div className="flex items-center gap-2"><CheckCircle2 size={11}/> Instant confirmation</div>
              <div className="flex items-center gap-2"><Clock size={11}/> Check-in: {l.check_in_time || '2:00 PM'}</div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

function QuickFact({ Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 min-w-0">
      <div className="w-9 h-9 rounded-lg bg-cream-100 grid place-items-center shrink-0">
        <Icon size={15} className="text-char-soft"/>
      </div>
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-widest text-char-soft">{label}</div>
        <div className="font-display text-sm leading-tight truncate">{value}</div>
      </div>
    </div>
  )
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card p-4">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-3 text-left">
        <span className="font-display text-base leading-tight">{q}</span>
        <span className={`text-char-soft transition-transform ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      {open && <p className="mt-3 text-sm text-char-soft leading-relaxed">{a}</p>}
    </div>
  )
}
