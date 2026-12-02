import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import {
  Calendar, Heart, MapPin, Wallet, Sun, Clock, Languages, Compass, Camera,
  BookOpen, Lightbulb, Info, Route, Utensils, Hotel, ArrowRight, CloudRain,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import MiniMap from '../components/MiniMap.jsx'
import Reviews from '../components/Reviews.jsx'
import { StarDisplay } from '../components/StarRating.jsx'

const WEATHER_ICONS = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌦️', 55: '🌧️',
  61: '🌧️', 63: '🌧️', 65: '🌧️',
  71: '🌨️', 73: '🌨️', 75: '❄️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
}

export default function DestinationDetail() {
  const { slug } = useParams()
  const [d, setD] = useState(null)
  const [weather, setWeather] = useState(null)
  const [stays, setStays] = useState([])
  const [saved, setSaved] = useState(false)
  const { user } = useAuth()

  useEffect(() => { api.get(`/destinations/${slug}/`).then(r => setD(r.data)) }, [slug])
  useEffect(() => {
    if (!d?.latitude || !d?.longitude) return
    api.get(`/weather/?lat=${d.latitude}&lon=${d.longitude}`)
      .then(r => setWeather(r.data)).catch(() => {})
  }, [d?.id])
  useEffect(() => {
    if (!d?.slug) return
    api.get(`/listings/?destination__slug=${d.slug}&page_size=4`)
      .then(r => setStays(r.data.results || [])).catch(() => setStays([]))
  }, [d?.slug])

  const toggleWishlist = async () => {
    if (!user) return window.location.assign('/login')
    try { await api.post('/wishlist/', { destination: d.id }); setSaved(true) }
    catch { setSaved(true) }
  }

  const forecast = useMemo(() => {
    const daily = weather?.daily
    if (!daily?.time) return []
    return daily.time.slice(0, 5).map((date, i) => ({
      date,
      hi: Math.round(daily.temperature_2m_max[i]),
      lo: Math.round(daily.temperature_2m_min[i]),
      code: daily.weathercode?.[i] ?? 0,
    }))
  }, [weather])

  if (!d) return <div className="pt-32 section text-char-soft">Loading…</div>

  const galleryItems = (Array.isArray(d.gallery) && d.gallery.length > 0)
    ? d.gallery
    : (d.attractions || []).filter(a => a.image).map(a => a.image).slice(0, 6)

  return (
    <div className="pt-20">
      {/* Hero */}
      <div className="relative h-[75vh] w-full overflow-hidden">
        <img src={d.hero_image} alt={d.name} className="absolute inset-0 w-full h-full object-cover kenburns"/>
        <div className="absolute inset-0 bg-gradient-to-b from-char/20 via-char/10 to-char/90"/>
        <div className="absolute bottom-0 left-0 right-0 section pb-14">
          <div className="text-cream-100/90 eyebrow mb-3">{d.state?.region} · {d.state?.name}</div>
          <h1 className="font-display text-7xl md:text-8xl text-cream-50 leading-[0.95] max-w-4xl">{d.name}</h1>
          {d.tagline && <p className="mt-4 text-cream-100/90 text-xl md:text-2xl max-w-3xl font-display italic">{d.tagline}</p>}
        </div>
      </div>

      {/* Quick-facts band */}
      <div className="section -mt-10 relative z-10">
        <div className="card !rounded-2xl p-5 grid grid-cols-2 md:grid-cols-5 gap-4 shadow-xl">
          <QuickFact Icon={Clock}     label="Ideal duration" value={d.ideal_duration || '2–3 days'}/>
          <QuickFact Icon={Calendar}  label="Best time"      value={d.best_time || 'All year'}/>
          <QuickFact Icon={Wallet}    label="Daily budget"   value={`₹${Number(d.estimated_budget_per_day).toLocaleString('en-IN')}`}/>
          <QuickFact Icon={Languages} label="Languages"      value={d.languages || 'Hindi, English'}/>
          <QuickFact Icon={Compass}   label="Category"       value={<span className="capitalize">{d.category}</span>}/>
        </div>
      </div>

      <div className="section grid md:grid-cols-12 gap-12 mt-14">
        <div className="md:col-span-8 space-y-12">

          {/* About */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              {d.review_count > 0 && <StarDisplay value={d.avg_rating} count={d.review_count} size={14}/>}
              {d.is_hidden_gem && <span className="chip !bg-olive !text-cream-50 !border-olive">Hidden gem</span>}
              {d.is_featured  && <span className="chip !bg-char !text-cream-50 !border-char">Featured</span>}
            </div>
            <p className="font-display text-2xl leading-snug">{d.description}</p>
          </section>

          {/* Heritage */}
          {d.heritage && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><BookOpen size={12}/> Heritage &amp; history</h2>
              <div className="card p-7 bg-cream-100/60 border-sand/50">
                <p className="leading-relaxed text-char/90 whitespace-pre-line">{d.heritage}</p>
              </div>
            </section>
          )}

          {/* Highlights */}
          {d.highlights?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4">What makes it special</h2>
              <div className="flex flex-wrap gap-2">
                {d.highlights.map(h => <span key={h} className="chip">{h}</span>)}
              </div>
            </section>
          )}

          {/* Attractions as a visual gallery */}
          {d.attractions?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><MapPin size={12}/> Places to visit</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {d.attractions.map(a => (
                  <div key={a.id} className="card overflow-hidden group">
                    {a.image && (
                      <div className="aspect-[16/10] overflow-hidden">
                        <img src={a.image} alt={a.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="font-display text-xl leading-tight">{a.name}</div>
                        <span className="text-[10px] uppercase tracking-widest text-char-soft whitespace-nowrap">
                          {a.entry_fee_inr ? `₹${a.entry_fee_inr}` : 'Free'}
                        </span>
                      </div>
                      {a.description && <p className="text-sm text-char-soft mt-2 leading-relaxed">{a.description}</p>}
                      <div className="mt-3 text-[11px] text-char-soft flex items-center gap-2">
                        <Clock size={11}/> Allow ~{a.typical_duration_hrs}h
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Cuisine */}
          {d.cuisine?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Utensils size={12}/> Must-try food</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {d.cuisine.map(c => (
                  <div key={c} className="rounded-xl bg-earth/5 border border-earth/15 p-4">
                    <div className="font-display text-base">{c}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Getting there */}
          {d.getting_there && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Route size={12}/> Getting there</h2>
              <div className="card p-6">
                <p className="leading-relaxed text-sm text-char/90">{d.getting_there}</p>
              </div>
            </section>
          )}

          {/* Tips */}
          {d.local_tips?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Lightbulb size={12}/> Know before you go</h2>
              <ul className="space-y-3">
                {d.local_tips.map((t, i) => (
                  <li key={i} className="card p-4 flex gap-3 items-start">
                    <span className="w-7 h-7 rounded-full bg-olive text-cream-50 grid place-items-center text-xs font-display shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Trivia */}
          {d.trivia?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><Info size={12}/> Did you know?</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {d.trivia.map((f, i) => (
                  <div key={i} className="card p-5 bg-sand/20 border-sand/50">
                    <p className="text-sm italic text-char/90 leading-relaxed">"{f}"</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 5-day weather forecast */}
          {forecast.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4 flex items-center gap-2"><CloudRain size={12}/> Next few days of weather</h2>
              <div className="grid grid-cols-5 gap-2">
                {forecast.map(f => (
                  <div key={f.date} className="card p-3 text-center">
                    <div className="text-[10px] uppercase tracking-widest text-char-soft">
                      {new Date(f.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                    </div>
                    <div className="text-2xl my-1">{WEATHER_ICONS[f.code] || '🌤️'}</div>
                    <div className="text-sm font-medium">{f.hi}°</div>
                    <div className="text-[11px] text-char-soft">{f.lo}°</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Gallery strip */}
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

          {/* Stays near here */}
          {stays.length > 0 && (
            <section>
              <div className="flex items-end justify-between mb-4">
                <h2 className="eyebrow flex items-center gap-2"><Hotel size={12}/> Stays &amp; experiences here</h2>
                <Link to={`/stays?destination=${d.slug}`} className="text-xs text-char-soft hover:text-char">More →</Link>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {stays.map(l => (
                  <Link key={l.id} to={`/listings/${l.slug}`} className="card overflow-hidden group">
                    <div className="aspect-[16/10] overflow-hidden">
                      <img src={l.hero_image} alt={l.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"/>
                    </div>
                    <div className="p-4">
                      <div className="eyebrow mb-1">{l.kind}</div>
                      <div className="font-display text-lg leading-tight">{l.title}</div>
                      <div className="text-xs text-char-soft mt-1">{l.operator_name}</div>
                      <div className="text-sm mt-2">₹{l.price_per_unit_inr.toLocaleString('en-IN')} <span className="text-char-soft">{l.unit_label}</span></div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Nearby destinations */}
          {d.nearby?.length > 0 && (
            <section>
              <h2 className="eyebrow mb-4">Nearby in {d.state?.name}</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {d.nearby.map(n => (
                  <Link key={n.id} to={`/destinations/${n.slug}`}
                        className="card !rounded-xl p-4 flex gap-4 items-center hover:border-char/40 transition">
                    <img src={n.hero_image} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0"/>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-lg leading-tight truncate">{n.name}</div>
                      <div className="text-xs text-char-soft capitalize">{n.category}</div>
                    </div>
                    <ArrowRight size={14} className="text-char-soft shrink-0"/>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Reviews */}
          <section className="pt-4">
            <Reviews
              destinationSlug={d.slug}
              destinationId={d.id}
              avgRating={d.avg_rating}
              reviewCount={d.review_count}
            />
          </section>
        </div>

        {/* Sidebar */}
        <aside className="md:col-span-4 space-y-4 md:sticky md:top-28 self-start">
          <div className="card p-6">
            <div className="eyebrow mb-4">Plan this trip</div>
            <Link to={`/plan?destination=${d.slug}`} className="btn-primary w-full justify-center">
              Start trip planner <ArrowRight size={14}/>
            </Link>
            <button onClick={toggleWishlist}
                    className={`btn-outline w-full justify-center mt-3 ${saved ? '!bg-char !text-cream-50 !border-char' : ''}`}>
              <Heart size={14}/> {saved ? 'Saved to wishlist' : 'Save to wishlist'}
            </button>
          </div>

          <div className="card p-6">
            <div className="eyebrow mb-3 flex items-center gap-2"><Sun size={14}/> Weather now</div>
            {weather?.current_weather ? (
              <div>
                <div className="flex items-baseline gap-3">
                  <div className="font-display text-5xl">{Math.round(weather.current_weather.temperature)}°</div>
                  <div className="text-2xl">{WEATHER_ICONS[weather.current_weather.weathercode] || '🌤️'}</div>
                </div>
                <div className="text-xs text-char-soft mt-1">Wind {Math.round(weather.current_weather.windspeed)} km/h</div>
              </div>
            ) : (
              <div className="text-xs text-char-soft">Open-Meteo forecast unavailable.</div>
            )}
          </div>

          <div className="card p-4">
            <div className="eyebrow mb-3 px-2"><MapPin size={14} className="inline"/> {d.state?.name}</div>
            {d.latitude && d.longitude ? (
              <>
                <MiniMap lat={d.latitude} lon={d.longitude} label={d.name} height={240} zoom={10}/>
                <a target="_blank" rel="noreferrer"
                   href={`https://www.openstreetmap.org/?mlat=${d.latitude}&mlon=${d.longitude}#map=11/${d.latitude}/${d.longitude}`}
                   className="btn-ghost w-full justify-center mt-3 !px-3 !py-2 text-xs">
                  Open in OpenStreetMap ↗
                </a>
              </>
            ) : (
              <div className="text-xs text-char-soft px-2">Map coordinates unavailable.</div>
            )}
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
