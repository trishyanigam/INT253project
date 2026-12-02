import { useEffect, useMemo, useState } from 'react'
import { NavLink, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext.jsx'
import { setTheme, getTheme } from '../utils/theme'
import {
  User as UserIcon, Mail, Phone, Home, Heart, Wallet, Image as ImageIcon,
  Save, Lock, Eye, EyeOff, Loader2, Check, AlertTriangle, Trash2, Shield,
  Camera, MapPin, Edit3, Sun, Moon, Monitor,
} from 'lucide-react'

const INTEREST_CHIPS = [
  'heritage', 'adventure', 'nature', 'beach', 'hills',
  'spiritual', 'food', 'wildlife', 'nightlife', 'photography',
  'yoga', 'trekking', 'culture', 'art', 'offbeat',
]
const BUDGET_OPTIONS = [
  { k: 'budget', label: 'Budget · under ₹2,500/day' },
  { k: 'mid',    label: 'Mid-range · ₹2,500–₹7,000/day' },
  { k: 'lux',    label: 'Luxury · above ₹7,000/day' },
]

const tabs = [
  { to: 'profile',  label: 'Profile',  Icon: UserIcon },
  { to: 'account',  label: 'Account',  Icon: Shield },
  { to: 'preferences', label: 'Preferences', Icon: Edit3 },
]

export default function Profile() {
  const { user, loading } = useAuth()
  if (loading) return <div className="pt-32 section text-char-soft">Loading…</div>
  if (!user) return <Navigate to="/login?next=/profile" replace/>
  return (
    <div className="pt-28 pb-20 section">
      <div className="eyebrow mb-3">Profile &amp; settings</div>
      <h1 className="font-display text-5xl mb-2">Hey, {user.first_name || user.username}.</h1>
      <p className="text-char-soft mb-10">Edit how you show up on BEYOND and tune your account.</p>

      <div className="grid md:grid-cols-12 gap-10">
        {/* Side nav */}
        <aside className="md:col-span-3">
          <nav className="flex md:flex-col gap-1 sticky top-28">
            {tabs.map(t => (
              <NavLink key={t.to} to={t.to}
                className={({isActive}) => `flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition
                  ${isActive ? 'bg-char text-cream-50' : 'text-char-soft hover:bg-cream-100 hover:text-char'}`}>
                <t.Icon size={14}/> {t.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="md:col-span-9">
          <Routes>
            <Route index element={<Navigate to="profile" replace/>}/>
            <Route path="profile" element={<ProfilePanel user={user}/>}/>
            <Route path="account" element={<AccountPanel user={user}/>}/>
            <Route path="preferences" element={<PreferencesPanel/>}/>
          </Routes>
        </main>
      </div>
    </div>
  )
}

/* ─── Profile tab ─── */
function ProfilePanel({ user }) {
  const [form, setForm] = useState({
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    phone: user.phone || '',
    avatar: user.avatar || '',
  })
  const [profile, setProfile] = useState({
    bio: user.profile?.bio || '',
    home_city: user.profile?.home_city || '',
    interests: user.profile?.interests || [],
    preferred_budget: user.profile?.preferred_budget || '',
  })
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/auth/profile/').then(r => setProfile({
      bio: r.data.bio || '', home_city: r.data.home_city || '',
      interests: r.data.interests || [], preferred_budget: r.data.preferred_budget || '',
    })).catch(()=>{})
  }, [])

  const toggleInterest = (chip) => {
    setProfile(p => ({
      ...p,
      interests: p.interests.includes(chip)
        ? p.interests.filter(x => x !== chip)
        : [...p.interests, chip],
    }))
  }

  const save = async (e) => {
    e.preventDefault()
    setStatus(''); setSaving(true)
    try {
      await Promise.all([
        api.patch('/auth/me/', form),
        api.patch('/auth/profile/', profile),
      ])
      setStatus('Saved!')
      setTimeout(() => setStatus(''), 2000)
    } catch (err) {
      setStatus(err?.response?.data?.detail || 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  const initials = ((form.first_name || user.username) + ' ' + (form.last_name || ''))
    .split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase()

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Avatar + identity card */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Camera size={12}/> Avatar &amp; identity</h3>
        <div className="flex items-start gap-5">
          <div className="shrink-0">
            {form.avatar
              ? <img src={form.avatar} alt="" className="w-20 h-20 rounded-full object-cover border-4 border-cream-100"/>
              : <div className="w-20 h-20 rounded-full bg-char text-cream-50 grid place-items-center font-display text-2xl border-4 border-cream-100">{initials}</div>}
          </div>
          <div className="flex-1 min-w-0">
            <label className="label">Avatar URL</label>
            <input className="input" type="url" placeholder="https://… (leave blank for initials)"
                   value={form.avatar} onChange={e=>setForm({...form, avatar:e.target.value})}/>
            <p className="text-[11px] text-char-soft mt-1">Paste a link to a square photo. Initials show if left blank.</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          <div>
            <label className="label">First name</label>
            <input className="input" value={form.first_name} onChange={e=>setForm({...form, first_name:e.target.value})}/>
          </div>
          <div>
            <label className="label">Last name</label>
            <input className="input" value={form.last_name} onChange={e=>setForm({...form, last_name:e.target.value})}/>
          </div>
        </div>
        <div className="mt-2 text-[11px] text-char-soft">@{user.username} <span className="text-char-soft/70">· username can't be changed</span></div>
      </div>

      {/* Contact */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Mail size={12}/> Contact</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" type="tel" placeholder="+91 …" value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><UserIcon size={12}/> About you</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Short bio</label>
            <textarea className="input !rounded-2xl" rows="4" placeholder="A few words about your travel style…"
                      value={profile.bio} onChange={e=>setProfile({...profile, bio:e.target.value})}/>
          </div>
          <div>
            <label className="label flex items-center gap-2"><Home size={11}/> Home city</label>
            <input className="input" placeholder="e.g. Delhi" value={profile.home_city}
                   onChange={e=>setProfile({...profile, home_city:e.target.value})}/>
          </div>
        </div>
      </div>

      {/* Travel style */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Heart size={12}/> Travel style</h3>
        <div className="mb-5">
          <label className="label mb-2">Interests (pick as many as you like)</label>
          <div className="flex flex-wrap gap-2">
            {INTEREST_CHIPS.map(c => {
              const on = profile.interests.includes(c)
              return (
                <button type="button" key={c} onClick={()=>toggleInterest(c)}
                        className={`chip capitalize transition
                                    ${on ? '!bg-char !text-cream-50 !border-char' : 'hover:border-char/40'}`}>
                  {on && <Check size={11}/>} {c}
                </button>
              )
            })}
          </div>
        </div>
        <div>
          <label className="label mb-2 flex items-center gap-2"><Wallet size={11}/> Preferred daily budget</label>
          <div className="grid sm:grid-cols-3 gap-2">
            {BUDGET_OPTIONS.map(b => {
              const on = profile.preferred_budget === b.k
              return (
                <button type="button" key={b.k} onClick={()=>setProfile({...profile, preferred_budget: b.k})}
                        className={`rounded-xl border-2 p-3 text-sm text-left transition
                                    ${on ? 'border-char bg-char text-cream-50' : 'border-sand bg-white hover:border-char/40'}`}>
                  {b.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 sticky bottom-4 bg-cream-50/80 backdrop-blur border border-sand/50 rounded-full px-5 py-3">
        <div className="text-xs text-char-soft">
          {status === 'Saved!' ? <span className="text-olive-dark flex items-center gap-1"><Check size={12}/> Saved</span>
            : status || 'Click save when you\'re done'}
        </div>
        <button disabled={saving} className="btn-primary disabled:opacity-60">
          {saving ? <><Loader2 size={14} className="animate-spin"/> Saving…</> : <><Save size={14}/> Save profile</>}
        </button>
      </div>
    </form>
  )
}

/* ─── Account tab ─── */
function AccountPanel({ user }) {
  const { logout } = useAuth()
  const nav = useNavigate()
  const [pw, setPw] = useState({ current_password:'', new_password:'' })
  const [show, setShow] = useState(false)
  const [pwMsg, setPwMsg] = useState('')
  const [pwSaving, setPwSaving] = useState(false)

  const [del, setDel] = useState({ confirm:'', open:false })
  const [delMsg, setDelMsg] = useState('')
  const [delSaving, setDelSaving] = useState(false)

  const changePw = async (e) => {
    e.preventDefault()
    setPwMsg(''); setPwSaving(true)
    try {
      await api.post('/auth/password/', pw)
      setPwMsg('Password updated.')
      setPw({ current_password:'', new_password:'' })
      setTimeout(() => setPwMsg(''), 2500)
    } catch (err) {
      setPwMsg(err?.response?.data?.detail || JSON.stringify(err?.response?.data || 'error'))
    } finally { setPwSaving(false) }
  }

  const deleteAccount = async (e) => {
    e.preventDefault()
    if (del.confirm !== user.username) { setDelMsg('Type your username exactly to confirm.'); return }
    setDelSaving(true); setDelMsg('')
    try {
      await api.post('/auth/delete/', { confirm: del.confirm })
      logout(); nav('/', { replace: true })
    } catch (err) {
      setDelMsg(err?.response?.data?.detail || 'Could not delete the account.')
    } finally { setDelSaving(false) }
  }

  return (
    <div className="space-y-6">
      {/* Account summary */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4">Signed-in account</h3>
        <dl className="grid sm:grid-cols-3 gap-y-3 text-sm">
          <dt className="text-char-soft">Username</dt>
          <dd className="sm:col-span-2">@{user.username}</dd>
          <dt className="text-char-soft">Email</dt>
          <dd className="sm:col-span-2">{user.email || <span className="text-char-soft italic">not set</span>}</dd>
          <dt className="text-char-soft">Phone</dt>
          <dd className="sm:col-span-2">{user.phone || <span className="text-char-soft italic">not set</span>}</dd>
          <dt className="text-char-soft">Member ID</dt>
          <dd className="sm:col-span-2 font-mono text-xs">#{user.id}</dd>
        </dl>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Lock size={12}/> Change password</h3>
        <form onSubmit={changePw} className="space-y-4 max-w-md">
          <div>
            <label className="label">Current password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} required className="input !pr-10"
                     value={pw.current_password}
                     onChange={e=>setPw({...pw, current_password:e.target.value})}/>
              <button type="button" onClick={()=>setShow(s=>!s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-char-soft hover:text-char">
                {show ? <EyeOff size={14}/> : <Eye size={14}/>}
              </button>
            </div>
          </div>
          <div>
            <label className="label">New password</label>
            <input type={show ? 'text' : 'password'} required minLength={8} className="input"
                   value={pw.new_password}
                   onChange={e=>setPw({...pw, new_password:e.target.value})}/>
            <p className="text-[11px] text-char-soft mt-1">At least 8 characters, with letters and numbers.</p>
          </div>
          {pwMsg && (
            <div className={`text-xs rounded-lg px-4 py-2 ${
              pwMsg.includes('updated') ? 'bg-olive/10 text-olive-dark' : 'bg-earth/10 text-earth'}`}>
              {pwMsg}
            </div>
          )}
          <button disabled={pwSaving} className="btn-primary disabled:opacity-60">
            {pwSaving ? <><Loader2 size={14} className="animate-spin"/> Updating…</> : 'Update password'}
          </button>
        </form>
      </div>

      {/* Sign out */}
      <div className="card p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg">Sign out</h3>
          <p className="text-xs text-char-soft">You can sign back in anytime.</p>
        </div>
        <button onClick={() => { logout(); nav('/') }} className="btn-outline">Sign out</button>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border-earth/40 bg-earth/5">
        <h3 className="eyebrow mb-3 flex items-center gap-2 !text-earth"><AlertTriangle size={12}/> Danger zone</h3>
        <p className="text-sm text-char-soft mb-4">
          Deleting your account removes your bookings, itineraries, wishlist, stamps and reviews. This cannot be undone.
        </p>
        {!del.open ? (
          <button onClick={()=>setDel({...del, open:true})} className="btn-outline !border-earth !text-earth hover:!bg-earth hover:!text-cream-50">
            <Trash2 size={14}/> Delete my account
          </button>
        ) : (
          <form onSubmit={deleteAccount} className="space-y-3 max-w-md">
            <label className="label">Type <span className="font-mono">{user.username}</span> to confirm</label>
            <input autoFocus className="input" value={del.confirm}
                   onChange={e=>setDel({...del, confirm:e.target.value})}/>
            {delMsg && <div className="text-xs text-earth bg-earth/10 rounded-lg px-4 py-2">{delMsg}</div>}
            <div className="flex gap-2">
              <button type="button" onClick={()=>setDel({ confirm:'', open:false })} className="btn-ghost">Cancel</button>
              <button disabled={delSaving || del.confirm !== user.username}
                      className="btn-outline !border-earth !text-earth hover:!bg-earth hover:!text-cream-50 disabled:opacity-40">
                {delSaving ? <><Loader2 size={14} className="animate-spin"/> Deleting…</> : <><Trash2 size={14}/> Delete forever</>}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

/* ─── Preferences tab (local only) ─── */
function PreferencesPanel() {
  const [prefs, setPrefs] = useState(() => {
    try { return JSON.parse(localStorage.getItem('beyond_prefs') || '{}') } catch { return {} }
  })
  const [saved, setSaved] = useState(false)

  const update = (k, v) => {
    const next = { ...prefs, [k]: v }
    setPrefs(next)
    localStorage.setItem('beyond_prefs', JSON.stringify(next))
    if (k === 'theme') setTheme(v)
    setSaved(true); setTimeout(() => setSaved(false), 1500)
  }

  const Toggle = ({ k, label, hint }) => {
    const on = !!prefs[k]
    return (
      <div className="flex items-center justify-between py-3 border-b border-sand/40 last:border-0">
        <div>
          <div className="text-sm">{label}</div>
          {hint && <div className="text-[11px] text-char-soft">{hint}</div>}
        </div>
        <button onClick={()=>update(k, !on)}
                className={`w-11 h-6 rounded-full transition relative ${on ? 'bg-char' : 'bg-sand'}`}>
          <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-cream-50 transition ${on ? 'left-5' : 'left-0.5'}`}/>
        </button>
      </div>
    )
  }

  const Radio = ({ k, label, options }) => (
    <div className="py-3 border-b border-sand/40 last:border-0">
      <div className="text-sm mb-2">{label}</div>
      <div className="flex gap-2 flex-wrap">
        {options.map(o => (
          <button key={o.k} onClick={()=>update(k, o.k)}
                  className={`chip ${prefs[k] === o.k ? '!bg-char !text-cream-50 !border-char' : ''}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )

  const themeNow = prefs.theme || 'light'
  const THEME_OPTS = [
    { k:'light',  label:'Light',  Icon: Sun },
    { k:'dark',   label:'Dark',   Icon: Moon },
    { k:'system', label:'System', Icon: Monitor },
  ]

  return (
    <div className="space-y-6">
      {/* Theme — big visual picker */}
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Moon size={12}/> Theme</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {THEME_OPTS.map(t => {
            const on = themeNow === t.k
            return (
              <button key={t.k} onClick={()=>update('theme', t.k)}
                      className={`rounded-xl border-2 p-4 flex items-center gap-3 transition text-left
                                  ${on ? 'border-char bg-char text-cream-50' : 'border-sand bg-white hover:border-char/40'}`}>
                <div className={`w-10 h-10 rounded-lg grid place-items-center shrink-0
                                ${on ? 'bg-cream-50/15 text-cream-50' : 'bg-cream-100 text-char-soft'}`}>
                  <t.Icon size={16}/>
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base leading-tight">{t.label}</div>
                  <div className={`text-[11px] ${on ? 'text-cream-100/80' : 'text-char-soft'}`}>
                    {t.k==='light' ? 'Warm cream & char' :
                     t.k==='dark'  ? 'Deep warm charcoal' :
                                     'Follow your OS'}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><Edit3 size={12}/> Display</h3>
        <Radio k="units" label="Distance units"
               options={[{k:'km',label:'Kilometres'},{k:'mi',label:'Miles'}]}/>
      </div>
      <div className="card p-6">
        <h3 className="eyebrow mb-4 flex items-center gap-2"><MapPin size={12}/> Travel tools</h3>
        <Toggle k="auto_location" label="Auto-detect my location" hint="Used for 'distance from you' on maps."/>
        <Toggle k="show_weather" label="Show weather on destination pages" hint="Uses Open-Meteo, no account needed."/>
        <Toggle k="ai_planner_default" label="Default to AI planner" hint="Use Gemini instead of rule-based for new trips."/>
      </div>
      <div className="card p-6">
        <h3 className="eyebrow mb-4">Privacy</h3>
        <Toggle k="public_passport" label="Make my travel passport public" hint="Other travellers can see your stamps and badges."/>
        <Toggle k="show_in_reviews" label="Show my first name on reviews" hint="Instead of just my username."/>
      </div>
      <p className="text-[11px] text-char-soft text-center">
        {saved ? '✓ Saved · stored on this device' : 'Preferences are saved to this browser only.'}
      </p>
    </div>
  )
}
