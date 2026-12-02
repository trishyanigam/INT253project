import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Compass, LogOut, User, Settings, Sun, Moon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getTheme, setTheme } from '../utils/theme'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  )
  const nav = useNavigate()
  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark'
    setTheme(next)
    setIsDark(next === 'dark')
  }
  const links = [
    { to: user ? '/home' : '/', label: 'Home' },
    { to: '/explore',     label: 'Explore' },
    { to: '/plan',        label: 'Plan Trip' },
    { to: '/stays',       label: 'Stays & Guides' },
  ]
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <div className="fixed top-0 inset-x-0 z-50 flex justify-center pointer-events-none">
      <div className={`mt-5 pointer-events-auto rounded-full transition-all duration-500 ease-out-soft
                       ${scrolled ? 'glass px-3 py-2' : 'bg-white/40 backdrop-blur-sm px-3 py-2 border border-white/30'}`}>
        <div className="flex items-center gap-2">
          <Link to="/" className="flex items-center gap-2 pl-3 pr-4">
            <Compass size={18} className="text-char" />
            <span className="font-display text-lg tracking-tightish">BEYOND</span>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end
                className={({isActive}) =>
                  `px-4 py-2 rounded-full text-sm transition-colors ${isActive ? 'bg-char text-cream-50' : 'text-char-soft hover:text-char'}`}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1 pl-1">
            <button onClick={toggleTheme}
                    className="btn btn-ghost !px-3 !py-2 text-xs"
                    title={isDark ? 'Switch to light' : 'Switch to dark'}
                    aria-label="Toggle theme">
              {isDark ? <Sun size={14}/> : <Moon size={14}/>}
            </button>
            {user ? (
              <>
                <Link to="/my-travel" className="btn btn-ghost !px-3 !py-2 text-xs"><User size={14}/> <span className="hidden sm:inline">{user.username}</span></Link>
                <Link to="/profile" className="btn btn-ghost !px-3 !py-2 text-xs" title="Profile & settings"><Settings size={14}/></Link>
                <button onClick={() => { logout(); nav('/') }} className="btn btn-outline !px-3 !py-2 text-xs"><LogOut size={14}/></button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost !px-4 !py-2 text-xs">Login</Link>
                <Link to="/register" className="btn btn-primary !px-4 !py-2 text-xs">Join</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
