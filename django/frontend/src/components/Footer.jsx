import { Compass, Instagram, Twitter, Github } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-24 bg-char text-cream-50">
      <div className="section py-16 grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Compass size={20}/>
            <span className="font-display text-2xl">BEYOND</span>
          </div>
          <p className="text-cream-100/70 max-w-sm text-sm leading-relaxed">
            Discover more. Go further. A platform for travellers across India —
            from the valleys of Ladakh to the atolls of Lakshadweep.
          </p>
        </div>
        <div>
          <h4 className="eyebrow mb-4 text-cream-100">Explore</h4>
          <ul className="space-y-2 text-sm text-cream-100/80">
            <li><Link to="/explore">Destinations</Link></li>
            <li><Link to="/plan">Plan a trip</Link></li>
            <li><Link to="/stays">Stays & guides</Link></li>
            <li><Link to="/explore?filter=hidden-gems">Hidden gems</Link></li>
          </ul>
          <div className="flex gap-3 mt-6 text-cream-100/70">
            <a href="#" aria-label="Instagram"><Instagram size={18}/></a>
            <a href="#" aria-label="Twitter"><Twitter size={18}/></a>
            <a href="#" aria-label="Github"><Github size={18}/></a>
          </div>
        </div>
      </div>
      <div className="border-t border-cream-100/10">
        <div className="section py-6 flex flex-col md:flex-row justify-between text-xs text-cream-100/60">
          <span>© {new Date().getFullYear()} BEYOND — a student innovation project.</span>
          <span>Crafted across India · Powered by Django & React</span>
        </div>
      </div>
    </footer>
  )
}
