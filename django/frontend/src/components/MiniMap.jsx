import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect, useState } from 'react'
import { Navigation, Loader2 } from 'lucide-react'
import useGeolocation from '../hooks/useGeolocation.js'
import { haversineKm, fmtKm, fmtDuration, fetchRoute } from '../utils/geo.js'

const destPin = (color = '#4A5733') => L.divIcon({
  className: 'beyond-pin',
  html: `
    <div style="transform: translate(-50%,-100%); width:26px; height:32px; position:relative;">
      <svg viewBox="0 0 26 32" width="26" height="32" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 0C5.8 0 0 5.6 0 12.5 0 22 13 32 13 32s13-10 13-19.5C26 5.6 20.2 0 13 0z" fill="${color}"/>
        <circle cx="13" cy="12" r="5" fill="#FBF7EF"/>
      </svg>
    </div>`,
  iconSize: [26, 32],
  iconAnchor: [13, 32],
})

const meIcon = L.divIcon({
  className: 'beyond-me',
  html: `
    <div style="width:18px; height:18px; position:relative;">
      <span style="position:absolute; inset:-6px; border-radius:50%; background:rgba(74,87,51,0.25); animation: mepulse 2s ease-out infinite;"></span>
      <span style="position:absolute; inset:0; border-radius:50%; background:#2A2825; border:3px solid #FBF7EF; box-shadow:0 2px 6px rgba(0,0,0,0.25);"></span>
    </div>
    <style>@keyframes mepulse { 0%{transform:scale(.6);opacity:.6} 100%{transform:scale(1.8);opacity:0} }</style>`,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function Fit({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) { map.setView(points[0], 10); return }
    map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 11 })
  }, [points.map(p => p.join(',')).join('|')]) // eslint-disable-line
  return null
}

export default function MiniMap({ lat, lon, label, height = 260, zoom = 10 }) {
  if (lat == null || lon == null) return null
  const dest = { lat, lon }
  const { coords, status, request } = useGeolocation({ auto: true })
  const [route, setRoute] = useState(null)
  const [routing, setRouting] = useState(false)

  const straightKm = coords ? haversineKm(coords, dest) : null

  useEffect(() => {
    if (!coords) { setRoute(null); return }
    let cancelled = false
    setRouting(true)
    fetchRoute(coords, dest).then(r => {
      if (!cancelled) { setRoute(r); setRouting(false) }
    })
    return () => { cancelled = true }
  }, [coords?.lat, coords?.lon, lat, lon])

  const pts = coords ? [[coords.lat, coords.lon], [lat, lon]] : [[lat, lon]]
  const polyline = route?.coordinates.map(([lo, la]) => [la, lo])

  return (
    <div className="rounded-xl overflow-hidden border border-sand/40 relative" style={{ height }}>
      <MapContainer center={[lat, lon]} zoom={zoom} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Fit points={pts}/>
        <Marker position={[lat, lon]} icon={destPin('#4A5733')}>
          {label && <Popup>{label}</Popup>}
        </Marker>
        {coords && (
          <Marker position={[coords.lat, coords.lon]} icon={meIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}
        {polyline && polyline.length > 1 && (
          <Polyline positions={polyline} pathOptions={{ color: '#2A2825', weight: 4, opacity: 0.85 }}/>
        )}
        {coords && !polyline && (
          <Polyline positions={pts} pathOptions={{ color: '#8B5E3C', weight: 2, opacity: 0.7, dashArray: '6,8' }}/>
        )}
      </MapContainer>

      {/* floating badge · distance + enable-location button (top-right, above tiles) */}
      <div className="absolute top-3 right-3 z-[1000] pointer-events-none">
        {coords ? (
          <div className="pointer-events-auto bg-white/95 backdrop-blur-sm border border-white rounded-full px-4 py-2 text-xs flex items-center gap-2 shadow-pill">
            <Navigation size={13} className="text-olive-dark"/>
            {routing ? <Loader2 size={12} className="animate-spin text-char-soft"/> : null}
            <span>
              {route
                ? <><b className="text-char">{fmtKm(route.distanceKm)}</b> · <span className="text-char-soft">{fmtDuration(route.durationSec)} drive</span></>
                : <><b className="text-char">{fmtKm(straightKm)}</b> <span className="text-char-soft">straight line</span></>}
            </span>
          </div>
        ) : status === 'loading' ? (
          <div className="pointer-events-auto bg-white/95 border border-white rounded-full px-4 py-2 text-xs flex items-center gap-2 shadow-pill">
            <Loader2 size={12} className="animate-spin"/> Finding you…
          </div>
        ) : (
          <button onClick={request}
                  className="pointer-events-auto bg-char text-cream-50 rounded-full px-4 py-2 text-xs flex items-center gap-2 hover:bg-earth-dark shadow-pill">
            <Navigation size={12}/> Show distance from me
          </button>
        )}
      </div>
    </div>
  )
}
