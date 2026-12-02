import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import { StarDisplay, StarPicker } from './StarRating.jsx'
import { BadgeCheck, Trash2 } from 'lucide-react'

export default function Reviews({ listingSlug, destinationSlug, listingId, destinationId, avgRating, reviewCount }) {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [rating, setRating] = useState(0)
  const [form, setForm] = useState({ title: '', body: '' })
  const [status, setStatus] = useState('')

  const filter = listingSlug ? `listing__slug=${listingSlug}` : `destination__slug=${destinationSlug}`
  const load = () => {
    setLoading(true)
    api.get(`/reviews/?${filter}&ordering=-created_at&page_size=20`)
      .then(r => setItems(r.data.results || []))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [listingSlug, destinationSlug])

  const submit = async (e) => {
    e.preventDefault()
    if (!user) return window.location.assign('/login')
    if (!rating) { setStatus('Please pick a star rating.'); return }
    try {
      await api.post('/reviews/', {
        listing: listingId || null,
        destination: destinationId || null,
        rating, title: form.title, body: form.body,
      })
      setForm({ title:'', body:'' }); setRating(0); setStatus('Thanks — your review is live.')
      load()
      setTimeout(() => setStatus(''), 3000)
    } catch (err) {
      setStatus(err?.response?.data ? JSON.stringify(err.response.data) : 'Could not post.')
    }
  }

  const remove = async (id) => {
    if (!confirm('Delete this review?')) return
    await api.delete(`/reviews/${id}/`); load()
  }

  return (
    <div>
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="eyebrow mb-2">Reviews</div>
          <h3 className="font-display text-3xl">
            {avgRating ? (
              <>
                <span className="tabular-nums">{Number(avgRating).toFixed(1)}</span>
                <span className="text-char-soft text-xl"> / 5</span>
              </>
            ) : 'No reviews yet'}
          </h3>
        </div>
        {reviewCount != null && (
          <StarDisplay value={avgRating || 0} count={reviewCount} size={16} showCount={true}/>
        )}
      </div>

      <form onSubmit={submit} className="card p-6 mb-8 space-y-3">
        <div className="eyebrow">Leave a review</div>
        {user ? (
          <>
            <StarPicker value={rating} onChange={setRating}/>
            <input placeholder="Headline (optional)" className="input"
                   value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
            <textarea required placeholder="Tell other travellers how it went…" rows="3" className="input !rounded-2xl"
                      value={form.body} onChange={e=>setForm({...form,body:e.target.value})}/>
            <div className="flex items-center justify-between">
              <button className="btn-primary">Post review</button>
              {status && <span className="text-xs text-char-soft">{status}</span>}
            </div>
          </>
        ) : (
          <p className="text-sm text-char-soft">
            <Link to="/login" className="underline">Log in</Link> to post a review.
          </p>
        )}
      </form>

      {loading ? (
        <p className="text-char-soft text-sm">Loading reviews…</p>
      ) : items.length === 0 ? (
        <p className="text-char-soft text-sm">Be the first to review this.</p>
      ) : (
        <ul className="space-y-5">
          {items.map(r => (
            <li key={r.id} className="border-b border-sand/40 pb-5 last:border-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StarDisplay value={r.rating} size={13} showCount={false}/>
                    {r.is_verified_booking && (
                      <span className="chip !bg-olive !text-cream-50 !border-olive"><BadgeCheck size={11}/> verified stay</span>
                    )}
                  </div>
                  {r.title && <div className="font-display text-lg leading-tight">{r.title}</div>}
                  <div className="text-xs text-char-soft">@{r.author_username} · {(r.created_at || '').slice(0,10)}</div>
                </div>
                {user && user.id === r.author && (
                  <button onClick={()=>remove(r.id)} className="text-xs text-char-soft hover:text-earth flex items-center gap-1">
                    <Trash2 size={13}/>
                  </button>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed">{r.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
