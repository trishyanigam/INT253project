import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="pt-40 pb-32 section text-center">
      <div className="eyebrow mb-3">404</div>
      <h1 className="font-display text-7xl mb-4">Lost the trail.</h1>
      <p className="text-char-soft mb-8">The page you were looking for doesn't exist on BEYOND.</p>
      <Link to="/" className="btn-primary">Back to home</Link>
    </div>
  )
}
