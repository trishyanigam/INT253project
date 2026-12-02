import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import {
  Compass, Eye, EyeOff, ArrowRight, Loader2, Check,
} from 'lucide-react'

const REG_IMG = 'https://images.unsplash.com/photo-1589793907316-f94025b46850?w=2000&q=85'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({
    username:'', email:'', password:'', first_name:'', last_name:'',
  })
  const [showPw, setShowPw] = useState(false)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const pwStrength = useMemo(() => strength(form.password), [form.password])
  const checks = useMemo(() => ({
    len: form.password.length >= 8,
    letter: /[a-zA-Z]/.test(form.password),
    number: /\d/.test(form.password),
    username: form.username.length >= 3,
  }), [form])
  const valid = checks.len && checks.letter && checks.username && form.email.includes('@')

  const submit = async (e) => {
    e.preventDefault()
    if (!valid || busy) return
    setErr(''); setBusy(true)
    try {
      await register(form)
      nav('/home', { replace: true })
    } catch (e) {
      const d = e?.response?.data
      setErr(formatErr(d))
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-5 bg-cream-50">
      <aside className="relative hidden lg:block lg:col-span-2 overflow-hidden">
        <img src={REG_IMG} alt="" className="absolute inset-0 w-full h-full object-cover kenburns"/>
        <div className="absolute inset-0 bg-gradient-to-b from-char/40 via-char/30 to-char/90"/>
        <div className="relative h-full flex flex-col justify-between p-12 text-cream-50">
          <Link to="/" className="flex items-center gap-2">
            <Compass size={18}/>
            <span className="font-display text-xl tracking-tightish">BEYOND</span>
          </Link>
          <div>
            <div className="eyebrow !text-sand mb-5">Join BEYOND</div>
            <h2 className="font-display text-5xl leading-[1.05] max-w-md">
              Start your <em className="not-italic text-sand">India trail.</em>
            </h2>
            <p className="mt-6 text-cream-100/80 max-w-sm leading-relaxed">
              Save destinations, plan group trips, split expenses and earn
              stamps as you cross states. Free, forever.
            </p>
          </div>
          <ul className="space-y-2 text-xs text-cream-100/70">
            {['36 states and union territories', 'Curated stays & guides',
              'Rule-based or AI trip planner', 'Digital passport & badges']
              .map(f => <li key={f} className="flex items-center gap-2"><Check size={12}/> {f}</li>)}
          </ul>
        </div>
      </aside>

      <main className="lg:col-span-3 flex flex-col">
        <div className="flex-1 flex items-start justify-center pt-28 pb-12 px-6 md:px-12">
          <div className="w-full max-w-xl">
            <div className="eyebrow mb-3 lg:hidden">Join BEYOND</div>
            <h1 className="font-display text-5xl md:text-6xl leading-[1.05] mb-2">Create account.</h1>
            <p className="text-char-soft mb-8">
              Already have one? <Link to="/login" className="text-char underline underline-offset-4">Log in</Link>
            </p>

            <form onSubmit={submit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <div><label className="label">First name</label>
                  <input className="input" value={form.first_name}
                         onChange={e=>setForm({...form,first_name:e.target.value})}/></div>
                <div><label className="label">Last name</label>
                  <input className="input" value={form.last_name}
                         onChange={e=>setForm({...form,last_name:e.target.value})}/></div>
              </div>

              <div><label className="label">Username</label>
                <input required className="input" value={form.username}
                       onChange={e=>setForm({...form,username:e.target.value.replace(/\s/g,'')})}/>
                {!checks.username && form.username.length > 0 && (
                  <div className="text-[11px] text-char-soft mt-1">At least 3 characters, no spaces.</div>
                )}
              </div>

              <div><label className="label">Email</label>
                <input type="email" required className="input" value={form.email}
                       onChange={e=>setForm({...form,email:e.target.value})}/></div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="label">Password</label>
                  <button type="button" onClick={()=>setShowPw(s=>!s)}
                          className="text-[11px] text-char-soft hover:text-char flex items-center gap-1 mb-2">
                    {showPw ? <EyeOff size={11}/> : <Eye size={11}/>} {showPw ? 'hide' : 'show'}
                  </button>
                </div>
                <input type={showPw ? 'text' : 'password'} required minLength={8}
                       className="input" value={form.password}
                       onChange={e=>setForm({...form,password:e.target.value})}/>
                {form.password && (
                  <>
                    <div className="mt-2 flex gap-1 h-1.5">
                      {[0,1,2,3].map(i => (
                        <div key={i}
                             className={`flex-1 rounded-full transition
                                         ${i < pwStrength.score
                                            ? pwStrength.score <= 1 ? 'bg-earth'
                                              : pwStrength.score === 2 ? 'bg-sand-dark'
                                              : 'bg-olive-dark'
                                            : 'bg-sand/40'}`}/>
                      ))}
                    </div>
                    <div className="text-[11px] text-char-soft mt-1">
                      {pwStrength.label} · {['8+ chars','a letter','a number'].map((t,i) => {
                        const ok = [checks.len, checks.letter, checks.number][i]
                        return <span key={t} className={ok ? 'text-olive-dark mr-2' : 'text-char-soft mr-2'}>{ok ? '✓' : '·'} {t}</span>
                      })}
                    </div>
                  </>
                )}
              </div>

              {err && <div className="text-xs text-earth bg-earth/10 rounded-lg px-4 py-2 whitespace-pre-wrap">{err}</div>}

              <button disabled={!valid || busy}
                      className="btn-primary w-full justify-center disabled:opacity-40">
                {busy ? <><Loader2 size={14} className="animate-spin"/> Creating…</>
                      : <>Create account <ArrowRight size={14}/></>}
              </button>

              <p className="text-[11px] text-char-soft text-center">
                By continuing you agree to BEYOND's{' '}
                <span className="underline">terms</span> and{' '}
                <span className="underline">privacy policy</span>.
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

function strength(pw) {
  let s = 0
  if (pw.length >= 8)  s++
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++
  if (/\d/.test(pw))   s++
  if (/[^a-zA-Z0-9]/.test(pw) || pw.length >= 12) s++
  return { score: s, label: ['Too short', 'Weak', 'Okay', 'Strong', 'Excellent'][s] || 'Weak' }
}

function formatErr(d) {
  if (!d) return 'Could not register.'
  if (typeof d === 'string') return d
  return Object.entries(d).map(([k,v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`).join('\n')
}
