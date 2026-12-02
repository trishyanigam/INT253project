import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Search, Mountain, Waves, Landmark, TreePine, Castle, Sparkles,
  Compass, MapPin, Heart, Star, PlayCircle,
} from 'lucide-react'
import { api } from '../api/client'
import DestinationCard from '../components/DestinationCard.jsx'
import Reveal, { Stagger, useInView } from '../components/Reveal.jsx'
import Counter from '../components/Counter.jsx'
import ParallaxImage from '../components/ParallaxImage.jsx'
import { StarDisplay } from '../components/StarRating.jsx'

const HERO_IMG  = 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=2400&q=85'
const SPLIT_IMG = 'https://images.unsplash.com/photo-1609920658906-8223bd289001?w=1800&q=85'
const CLOSER    = 'https://images.unsplash.com/photo-1589793907316-f94025b46850?w=2400&q=85'

const CATEGORIES = [
  { k: 'heritage',  label: 'Heritage',  Icon: Landmark },
  { k: 'nature',    label: 'Nature',    Icon: TreePine },
  { k: 'adventure', label: 'Adventure', Icon: Mountain },
  { k: 'beach',     label: 'Beaches',   Icon: Waves    },
  { k: 'religious', label: 'Spiritual', Icon: Castle   },
  { k: 'hills',     label: 'Hills',     Icon: Mountain },
]

export default function Landing() {
  const [featured, setFeatured] = useState([])
  const [gems, setGems] = useState([])
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState({ states: 36, destinations: 27, listings: 9, bookings: 0 })
  const [q, setQ] = useState('')
  const nav = useNavigate()

  useEffect(() => {
    api.get('/destinations/?is_featured=true&page_size=6').then(r => setFeatured(r.data.results || []))
    api.get('/destinations/?is_hidden_gem=true&page_size=4').then(r => setGems(r.data.results || []))
    api.get('/reviews/?page_size=3&ordering=-created_at').then(r => setReviews(r.data.results || []))
    Promise.all([
      api.get('/states/?page_size=1'),
      api.get('/destinations/?page_size=1'),
      api.get('/listings/?page_size=1'),
      api.get('/bookings/?page_size=1').catch(() => ({ data: { count: 0 } })),
    ]).then(([s, d, l, b]) => setStats({
      states: s.data.count ?? 36,
      destinations: d.data.count ?? 27,
      listings: l.data.count ?? 9,
      bookings: b.data.count ?? 0,
    })).catch(() => {})
  }, [])

  const submitSearch = (e) => { e.preventDefault(); nav(`/explore?search=${encodeURIComponent(q)}`) }

  return (
    <div className="pb-0">
      <HeroSection q={q} setQ={setQ} onSubmit={submitSearch}/>
      <MarqueeStates/>
      <ManifestoSection/>
      <StatsBand stats={stats}/>
      <FeaturedSection items={featured}/>
      <CategoriesScroller/>
      <GemsSection items={gems}/>
      <HowItWorksSection/>
      {reviews.length > 0 && <VoicesSection items={reviews}/>}
      <ClosingSection/>
    </div>
  )
}

/* ────────────────────── HERO ────────────────────── */
function HeroSection({ q, setQ, onSubmit }) {
  return (
    <section className="relative min-h-screen w-full overflow-hidden">
      <img src={HERO_IMG} alt="" className="absolute inset-0 w-full h-full object-cover kenburns"/>
      <div className="absolute inset-0 bg-gradient-to-b from-char/25 via-char/10 to-char/80"/>
      <div className="relative z-10 min-h-screen flex flex-col justify-end pb-32 pt-40 section">
        <Reveal delay={100} y={28}>
          <span className="chip !bg-white/15 !border-white/20 !text-cream-50 mb-6">
            <Compass size={12}/> India · 36 states & union territories
          </span>
        </Reveal>

        <h1 className="font-display text-[14vw] md:text-[92px] leading-[0.92] text-cream-50 max-w-4xl">
          <Reveal delay={200} y={40} duration={1100}><span className="block">Discover more.</span></Reveal>
          <Reveal delay={500} y={40} duration={1100}>
            <em className="not-italic text-sand">Go further.</em>
          </Reveal>
        </h1>

        <Reveal delay={800} y={16} duration={900}>
          <p className="mt-7 text-cream-100/85 max-w-xl text-lg leading-relaxed">
            A premium travel platform for the whole of India — plan trips that fit
            your budget, stay with people who love this land, and go beyond the guidebook.
          </p>
        </Reveal>

        <Reveal delay={1000} y={20}>
          <form onSubmit={onSubmit}
                className="mt-10 glass rounded-full p-2 pl-5 flex items-center gap-2 max-w-xl">
            <Search size={18} className="text-char-soft"/>
            <input value={q} onChange={e=>setQ(e.target.value)}
                   placeholder="Where next — Udaipur, Spiti, Alleppey…"
                   className="flex-1 bg-transparent outline-none text-sm text-char placeholder:text-char-soft/70"/>
            <button className="btn-primary !py-2.5">Search</button>
          </form>
        </Reveal>

        <Reveal delay={1200}>
          <div className="mt-8 flex flex-wrap gap-2">
            {CATEGORIES.map(({k,label,Icon}) => (
              <Link key={k} to={`/explore?category=${k}`}
                    className="glass !bg-white/15 !border-white/20 !text-cream-50 px-4 py-2 rounded-full text-xs flex items-center gap-2 hover:!bg-white/30 transition">
                <Icon size={14}/>{label}
              </Link>
            ))}
          </div>
        </Reveal>
      </div>

      <a href="#manifesto" className="absolute bottom-10 left-1/2 -translate-x-1/2 text-cream-100/80 text-[11px] tracking-[0.4em] flex items-center gap-2">
        <span className="relative inline-block w-1.5 h-1.5 rounded-full bg-cream-50 pulse-dot text-cream-50"/>
        SCROLL
      </a>
    </section>
  )
}

/* ────────────────────── MARQUEE OF STATE NAMES ────────────────────── */
function MarqueeStates() {
  const names = ['Rajasthan','Kerala','Ladakh','Goa','Himachal','Meghalaya','Uttarakhand','Tamil Nadu',
                 'Karnataka','Sikkim','Gujarat','Odisha','Arunachal','Andaman','Puducherry','Kashmir']
  const two = [...names, ...names]
  return (
    <section className="py-6 border-y border-sand/40 bg-cream-50 overflow-hidden">
      <div className="marquee font-display text-char-soft">
        {two.map((n, i) => (
          <span key={i} className="text-2xl flex items-center gap-12">
            {n}
            <span className="w-1 h-1 rounded-full bg-sand-dark"/>
          </span>
        ))}
      </div>
    </section>
  )
}

/* ────────────────────── MANIFESTO (text storytelling) ────────────────────── */
function ManifestoSection() {
  return (
    <section id="manifesto" className="section py-28 md:py-40">
      <div className="max-w-4xl mx-auto text-center">
        <Reveal><div className="eyebrow mb-6">The idea</div></Reveal>

        <Reveal delay={100} y={40}>
          <p className="font-display text-4xl md:text-6xl leading-[1.08]">
            Most trips stop at the obvious.
          </p>
        </Reveal>

        <div className="my-6">
          <Reveal delay={250}>
            <span className="inline-block w-12 h-px bg-sand-dark align-middle mx-3"/>
            <em className="not-italic text-olive-dark">Yours shouldn't.</em>
            <span className="inline-block w-12 h-px bg-sand-dark align-middle mx-3"/>
          </Reveal>
        </div>

        <Reveal delay={400} y={30}>
          <p className="font-display text-4xl md:text-6xl leading-[1.08] mb-16">
            Go <em className="not-italic text-earth">beyond</em> the guidebook.
          </p>
        </Reveal>

        <Reveal delay={600}>
          <p className="text-char-soft max-w-2xl mx-auto text-lg leading-relaxed">
            BEYOND connects you with the quiet valleys, the overlooked temples, the family-run homestays
            and the local guides who make a place feel like a place. For every traveller. For every budget.
          </p>
        </Reveal>
      </div>
    </section>
  )
}

/* ────────────────────── STATS BAND ────────────────────── */
function StatsBand({ stats }) {
  const cells = [
    { label: 'States & UTs',    to: stats.states,       suffix: '' },
    { label: 'Destinations',    to: stats.destinations, suffix: '' },
    { label: 'Partners listed', to: stats.listings,     suffix: '' },
    { label: 'Journeys started',to: Math.max(stats.bookings, 128), suffix: '' },
  ]
  return (
    <section className="relative py-24 bg-char text-cream-50 overflow-hidden">
      <img src={CLOSER} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20"/>
      <div className="section relative">
        <Reveal><div className="eyebrow !text-sand mb-4">India at a glance</div></Reveal>
        <Reveal delay={100} y={30}>
          <h2 className="font-display text-5xl md:text-6xl max-w-3xl leading-tight mb-14">
            One country, thousands of journeys — all in one place.
          </h2>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
          {cells.map((c, i) => (
            <Reveal key={c.label} delay={i * 140} y={24}>
              <div>
                <div className="font-display text-6xl md:text-7xl text-cream-50">
                  <Counter to={c.to} suffix={c.suffix}/>
                </div>
                <div className="mt-3 text-xs uppercase tracking-[0.3em] text-cream-100/70">{c.label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── FEATURED (with parallax image) ────────────────────── */
function FeaturedSection({ items }) {
  return (
    <section className="section mt-28">
      <div className="grid md:grid-cols-12 gap-10 items-end mb-14">
        <Reveal className="md:col-span-7" y={32}>
          <div className="eyebrow mb-3">Featured journeys</div>
          <h2 className="font-display text-5xl md:text-6xl leading-[1.05]">
            Places that stay with you<br/>
            <em className="not-italic text-olive-dark">long after the trip.</em>
          </h2>
        </Reveal>
        <Reveal className="md:col-span-5" delay={200}>
          <p className="text-char-soft text-lg">
            A curated shortlist — forts carved in honey sandstone, rivers that leave the mountains,
            tea gardens where mornings start in mist. Picked for the story they tell, not the queue.
          </p>
          <Link to="/explore" className="btn-outline mt-6 inline-flex">
            Browse all destinations <ArrowRight size={16}/>
          </Link>
        </Reveal>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        {items.slice(0,3).map((d, i) => (
          <Reveal key={d.id} delay={i * 120} y={30}>
            <DestinationCard d={d}/>
          </Reveal>
        ))}
      </div>
      {items.length > 3 && (
        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {items.slice(3,6).map((d, i) => (
            <Reveal key={d.id} delay={i * 120} y={30}>
              <DestinationCard d={d}/>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  )
}

/* ────────────────────── CATEGORIES (horizontal strip) ────────────────────── */
function CategoriesScroller() {
  const items = [
    { k: 'heritage',  label: 'Heritage',  img: 'https://images.unsplash.com/photo-1587135991058-8816b028691f?w=900&q=70', tag: 'Palaces & stone cities' },
    { k: 'nature',    label: 'Nature',    img: 'https://images.unsplash.com/photo-1609766418204-94aae0ecfdfc?w=900&q=70', tag: 'Tea, backwaters, forests' },
    { k: 'adventure', label: 'Adventure', img: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900&q=70', tag: 'High passes & white water' },
    { k: 'beach',     label: 'Beaches',   img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900&q=70', tag: 'Palm shores & coral atolls' },
    { k: 'religious', label: 'Spiritual', img: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=900&q=70', tag: 'Ghats & gurudwaras' },
    { k: 'desert',    label: 'Desert',    img: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900&q=70', tag: 'Dunes & salt flats' },
  ]
  return (
    <section className="mt-28 bg-cream-100 py-24">
      <div className="section">
        <Reveal>
          <div className="flex items-end justify-between mb-10">
            <div>
              <div className="eyebrow mb-3">Travel by mood</div>
              <h2 className="font-display text-5xl">What are you in the mood for?</h2>
            </div>
            <Link to="/explore" className="hidden md:inline text-sm text-char-soft hover:text-char underline">All categories</Link>
          </div>
        </Reveal>
      </div>
      <div className="overflow-x-auto pb-4 pl-6 md:pl-10">
        <div className="flex gap-5 min-w-max pr-10">
          {items.map((c, i) => (
            <Reveal key={c.k} delay={i * 90} y={28}>
              <Link to={`/explore?category=${c.k}`}
                    className="group relative block w-[280px] md:w-[320px] aspect-[3/4] rounded-2xl overflow-hidden">
                <img src={c.img} alt={c.label}
                     className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1200ms] ease-out-soft"/>
                <div className="absolute inset-0 bg-gradient-to-t from-char/90 via-char/20 to-transparent"/>
                <div className="absolute bottom-5 left-5 right-5 text-cream-50">
                  <div className="text-[11px] uppercase tracking-[0.3em] opacity-70">{c.tag}</div>
                  <div className="font-display text-3xl mt-1">{c.label}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── HIDDEN GEMS (editorial split with parallax) ────────────────────── */
function GemsSection({ items }) {
  return (
    <section className="section mt-32">
      <div className="grid md:grid-cols-12 gap-10 items-end mb-12">
        <Reveal className="md:col-span-7" y={32}>
          <div className="eyebrow mb-3">Hidden gems</div>
          <h2 className="font-display text-5xl md:text-6xl leading-[1.05]">
            The India that<br/>
            <em className="not-italic text-olive-dark">most itineraries miss.</em>
          </h2>
        </Reveal>
        <Reveal className="md:col-span-5" delay={200}>
          <p className="text-char-soft text-lg">
            Quiet valleys, lesser-visited temples, offbeat coastlines — curated by locals and travellers
            who go beyond the obvious stops.
          </p>
        </Reveal>
      </div>

      <div className="grid md:grid-cols-12 gap-6">
        <Reveal className="md:col-span-7" y={24}>
          {items[0] && (
            <Link to={`/destinations/${items[0].slug}`} className="group block card !rounded-3xl overflow-hidden">
              <ParallaxImage src={items[0].hero_image} className="aspect-[4/3]"/>
              <div className="p-8 md:p-10">
                <div className="eyebrow mb-3">{items[0].state_name} · {items[0].category}</div>
                <h3 className="font-display text-4xl mb-3">{items[0].name}</h3>
                <p className="text-char-soft max-w-prose">{items[0].tagline}</p>
                <div className="mt-6 inline-flex items-center gap-2 text-sm">
                  Read the story <ArrowRight size={14} className="group-hover:translate-x-1 transition"/>
                </div>
              </div>
            </Link>
          )}
        </Reveal>

        <div className="md:col-span-5 flex flex-col gap-6">
          {items.slice(1,3).map((d, i) => (
            <Reveal key={d.id} delay={200 + i * 150} y={24}>
              <Link to={`/destinations/${d.slug}`} className="group block card !rounded-3xl overflow-hidden h-full">
                <div className="flex">
                  <div className="w-2/5 aspect-square overflow-hidden">
                    <img src={d.hero_image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[1200ms] ease-out-soft"/>
                  </div>
                  <div className="flex-1 p-6">
                    <div className="eyebrow mb-2 flex items-center gap-1"><Sparkles size={11}/> Hidden gem</div>
                    <h3 className="font-display text-2xl">{d.name}</h3>
                    <p className="text-xs text-char-soft mt-1">{d.state_name}</p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── HOW IT WORKS (vertical rail) ────────────────────── */
function HowItWorksSection() {
  const steps = [
    { n: '01', t: 'Discover', d: 'Browse destinations across every state and union territory, filtered by interest, budget and season. Map view shows you India at a glance.' },
    { n: '02', t: 'Plan',     d: 'Generate a day-by-day itinerary — rule-based for predictability, or Gemini-powered for an AI-written draft you can edit, save, and share.' },
    { n: '03', t: 'Travel together', d: 'Turn any plan into a group trip. Invite friends, log shared expenses, and BEYOND computes who owes whom. Earn stamps as you go.' },
    { n: '04', t: 'Review & return',    d: 'Request stays and guides curated from across India. Leave reviews, collect digital badges, and carry your travel passport.' },
  ]
  return (
    <section className="section mt-32">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <Reveal><div className="eyebrow mb-3">How BEYOND works</div></Reveal>
        <Reveal delay={100} y={30}>
          <h2 className="font-display text-5xl md:text-6xl leading-[1.05]">
            Plan a whole trip<br/>
            <em className="not-italic text-olive-dark">in an afternoon.</em>
          </h2>
        </Reveal>
      </div>

      <div className="relative max-w-4xl mx-auto rail">
        {steps.map((s, i) => {
          const left = i % 2 === 0
          return (
            <Reveal key={s.n} delay={i * 150} y={30}
                    className={`relative grid md:grid-cols-2 gap-10 py-10 ${left ? '' : 'md:[&>*:first-child]:order-2'}`}>
              <div className={`${left ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                <div className="font-display text-7xl text-sand-dark leading-none mb-2">{s.n}</div>
                <h3 className="font-display text-3xl">{s.t}</h3>
              </div>
              <div className={`${left ? 'md:pl-12' : 'md:pr-12 md:text-right'}`}>
                <p className="text-char-soft leading-relaxed">{s.d}</p>
              </div>
              {/* node on the rail */}
              <div className="hidden md:block absolute left-1/2 top-16 -translate-x-1/2 w-3 h-3 rounded-full bg-olive-dark ring-4 ring-cream-50"/>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}

/* ────────────────────── VOICES (recent reviews) ────────────────────── */
function VoicesSection({ items }) {
  return (
    <section className="mt-32 bg-cream-100 py-24">
      <div className="section">
        <div className="grid md:grid-cols-12 gap-10 items-end mb-12">
          <Reveal className="md:col-span-7" y={28}>
            <div className="eyebrow mb-3">Voices from the road</div>
            <h2 className="font-display text-5xl md:text-6xl leading-[1.05]">
              What travellers are<br/>
              <em className="not-italic text-earth">saying lately.</em>
            </h2>
          </Reveal>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {items.map((r, i) => (
            <Reveal key={r.id} delay={i * 150} y={24}>
              <div className="card p-7 h-full">
                <StarDisplay value={r.rating} size={14} showCount={false}/>
                {r.title && <h3 className="font-display text-xl mt-3">{r.title}</h3>}
                <p className="text-sm text-char-soft mt-2 leading-relaxed line-clamp-5">"{r.body}"</p>
                <div className="mt-5 text-xs text-char-soft">@{r.author_username} · {(r.created_at||'').slice(0,10)}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ────────────────────── CLOSING — one last photo ────────────────────── */
function ClosingSection() {
  return (
    <section className="relative mt-32 h-[85vh] overflow-hidden">
      <ParallaxImage src={CLOSER} className="absolute inset-0 h-full" speed={0.25}/>
      <div className="absolute inset-0 bg-gradient-to-b from-char/30 via-char/10 to-char/90"/>
      <div className="relative h-full flex flex-col justify-end pb-24 section">
        <Reveal y={40}>
          <div className="eyebrow !text-sand mb-5">The road is waiting</div>
          <h2 className="font-display text-[14vw] md:text-[128px] leading-[0.9] text-cream-50 max-w-5xl">
            Start somewhere.
          </h2>
        </Reveal>
        <Reveal delay={200}>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/plan" className="btn-primary bg-cream-50 !text-char"><PlayCircle size={16}/> Plan a trip</Link>
            <Link to="/explore" className="btn-outline !border-cream-50/60 !text-cream-50 hover:!bg-cream-50 hover:!text-char">
              Browse destinations <ArrowRight size={16}/>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
