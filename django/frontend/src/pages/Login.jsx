import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import {
  Compass, Eye, EyeOff, ArrowRight, LogIn, Loader2,
} from 'lucide-react'

const LOGIN_IMG = 'https://images.unsplash.com/photo-1609920658906-8223bd289001?w=2000&q=85'

const DEMOS = [
  { label: 'Tourist',        username: 'testuser',       password: 'TestingPass123!',
    note: 'Books stays, plans trips, splits expenses, collects stamps',
    Icon: Compass },
]

export default function Login() {
  const { login } = useAuth()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const [form, setForm] = useState({ username: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState('')
  const [showPw, setShowPw] = useState(false)

  const next = params.get('next')

  const doLogin = async (username, password, tag) => {
    setErr(''); setBusy(tag)
    try {
      await login(username, password)
      nav(next || '/home', { replace: true })
    } catch {
      setErr('Those credentials did not match.')
      setBusy('')
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-5 bg-cream-50">
      <aside className="relative hidden lg:block lg:col-span-2 overflow-hidden">
        <img src={LOGIN_IMG} alt="" className="absolute inset-0 w-full h-full object-cover kenburns"/>
        <div className="absolute inset-0 bg-gradient-to-b from-char/40 via-char/30 to-char/90"/>
        <div className="relative h-full flex flex-col justify-between p-12 text-cream-50">
          <Link to="/" className="flex items-center gap-2">
            <Compass size={18}/>
            <span className="font-display text-xl tracking-tightish">BEYOND</span>
          </Link>
          <div>
            <div className="eyebrow !text-sand mb-5">Welcome back</div>
            <h2 className="font-display text-5xl leading-[1.05] max-w-md">
              The road has been waiting — <em className="not-italic text-sand">right where you left it.</em>
            </h2>
            <p className="mt-6 text-cream-100/80 max-w-sm leading-relaxed">
              Pick up your itineraries, check on your bookings, and keep collecting stamps across India.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-cream-100/60">
            <span className="w-8 h-px bg-cream-100/40"/>
            Discover more. Go further.
          </div>
        </div>
      </aside>

      <main className="lg:col-span-3 flex flex-col">
        <div className="flex-1 flex items-start justify-center pt-28 pb-12 px-6 md:px-12">
          <div className="w-full max-w-xl">
            {next && (
              <div className="mb-6 text-xs text-char-soft bg-cream-100 rounded-full px-4 py-2 inline-flex items-center gap-2">
                <LogIn size={12}/> Sign in to continue to <code className="font-mono">{next}</code>
              </div>
            )}
            <div className="eyebrow mb-3 lg:hidden">Welcome back</div>
            <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mb-2">Log in.</h1>
            <p className="text-char-soft mb-10">
              Need an account? <Link to="/register" className="text-char underline underline-offset-4">Join BEYOND</Link>
            </p>

            <form onSubmit={(e)=>{e.preventDefault(); doLogin(form.username, form.password, 'form')}}
                  className="space-y-5">
              <div>
                <label className="label">Username</label>
                <input autoFocus className="input" value={form.username}
                       onChange={e=>setForm({...form,username:e.target.value})}/>
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Password</label>
                  <button type="button" onClick={()=>setShowPw(s=>!s)}
                          className="text-[11px] text-char-soft hover:text-char flex items-center gap-1 mb-2">
                    {showPw ? <EyeOff size={11}/> : <Eye size={11}/>} {showPw ? 'hide' : 'show'}
                  </button>
                </div>
                <input type={showPw ? 'text' : 'password'} className="input"
                       value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
              </div>
              {err && <div className="text-xs text-earth bg-earth/10 rounded-lg px-4 py-2">{err}</div>}
              <button disabled={busy==='form'} className="btn-primary w-full justify-center disabled:opacity-60">
                {busy==='form' ? <><Loader2 size={14} className="animate-spin"/> Signing in…</> : <>Log in <ArrowRight size={14}/></>}
              </button>
            </form>

            <div className="my-10 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-char-soft">
              <div className="flex-1 h-px bg-sand"/> or try the demo account <div className="flex-1 h-px bg-sand"/>
            </div>

            <div className="grid gap-3">
              {DEMOS.map(d => {
                const Active = busy === d.username
                return (
                  <button key={d.username} onClick={()=>doLogin(d.username, d.password, d.username)}
                          disabled={!!busy}
                          className="group text-left card !rounded-2xl p-4 flex items-center gap-4 hover:border-char/40 transition disabled:opacity-60">
                    <div className="w-11 h-11 rounded-full grid place-items-center shrink-0 bg-cream-100 group-hover:bg-char group-hover:text-cream-50 transition">
                      <d.Icon size={17}/>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-base leading-tight">{d.label}</div>
                      <div className="text-[11px] text-char-soft">@{d.username} · {d.note}</div>
                    </div>
                    <span className="text-xs text-char-soft whitespace-nowrap flex items-center gap-1">
                      {Active ? <><Loader2 size={12} className="animate-spin"/> Opening…</> : <>Log in <ArrowRight size={12}/></>}
                    </span>
                  </button>
                )
              })}
            </div>

            <p className="text-[11px] text-char-soft mt-6 leading-relaxed">
              Demo account is seeded by <code>python manage.py seed_users</code>.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
