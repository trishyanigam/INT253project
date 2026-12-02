import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import useGeolocation from '../hooks/useGeolocation.js'
import { haversineKm, fmtKm } from '../utils/geo.js'

const pin = (color = '#2A2825') => L.divIcon({
  className: 'beyond-pin',
  html: `
    <div style="transform: translate(-50%,-100%); width:22px; height:28px;">
      <svg viewBox="0 0 26 32" width="22" height="28" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 0C5.8 0 0 5.6 0 12.5 0 22 13 32 13 32s13-10 13-19.5C26 5.6 20.2 0 13 0z" fill="${color}"/>
        <circle cx="13" cy="12" r="5" fill="#FBF7EF"/>
      </svg>
    </div>`,
  iconSize: [22, 28],
  iconAnchor: [11, 28],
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

function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    const bounds = L.latLngBounds(points.map(p => [p.lat, p.lon]))
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 7 })
  }, [points, map])
  return null
}

export default function DestinationsMap({ destinations, height = 560 }) {
  const { coords, status, request } = useGeolocation({ auto: true })

  const points = useMemo(
    () => destinations
      .filter(d => d.latitude && d.longitude)
      .map(d => ({ ...d, lat: d.latitude, lon: d.longitude })),
    [destinations]
  )
  const allForBounds = useMemo(
    () => coords ? [...points, { id: 'me', lat: coords.lat, lon: coords.lon }] : points,
    [points, coords]
  )
  const center = points.length ? [points[0].lat, points[0].lon] : [21.1458, 79.0882]

  return (
    <div className="rounded-2xl overflow-hidden border border-sand/40 bg-cream-100 relative" style={{ height }}>
      <MapContainer center={center} zoom={5} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={allForBounds}/>
        {coords && (
          <Marker position={[coords.lat, coords.lon]} icon={meIcon}>
            <Popup>You are here</Popup>
          </Marker>
        )}
        {points.map(p => {
          const km = coords ? haversineKm(coords, { lat: p.lat, lon: p.lon }) : null
          return (
            <Marker key={p.id} position={[p.lat, p.lon]}
                    icon={pin(p.is_hidden_gem ? '#8B5E3C' : p.is_featured ? '#4A5733' : '#2A2825')}>
              <Popup>
                <div style={{ minWidth: 190 }}>
                  <img src={p.hero_image} alt="" style={{ width:'100%', height:100, objectFit:'cover', borderRadius:8, marginBottom:8 }}/>
                  <div style={{ fontFamily:'Playfair Display, serif', fontSize:18, lineHeight:1.1 }}>{p.name}</div>
                  <div style={{ fontSize:11, color:'#4A4742', textTransform:'uppercase', letterSpacing:1 }}>
                    {p.state_name} · {p.category}
                  </div>
                  {km != null && (
                    <div style={{ fontSize:12, color:'#4A5733', marginTop:6 }}>
                      <b>{fmtKm(km)}</b> from you (straight line)
                    </div>
                  )}
                  <Link to={`/destinations/${p.slug}`}
                        style={{ display:'inline-block', marginTop:8, fontSize:12, textDecoration:'underline' }}>
                    View destination →
                  </Link>
                </div>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>

      {/* floating control: top-right to avoid Leaflet zoom controls */}
      <div className="absolute top-3 right-3 z-[1000]">
        {coords ? (
          <div className="bg-white/95 backdrop-blur-sm border border-white rounded-full px-4 py-2 text-xs flex items-center gap-2 shadow-pill">
            <span className="w-2 h-2 rounded-full bg-olive-dark"/>
            Your location — click any pin for distance
          </div>
        ) : status === 'loading' ? (
          <div className="bg-white/95 border border-white rounded-full px-4 py-2 text-xs shadow-pill">Finding you…</div>
        ) : (
          <button onClick={request}
                  className="bg-char text-cream-50 rounded-full px-4 py-2 text-xs hover:bg-earth-dark shadow-pill">
            Show distance from me
          </button>
        )}
      </div>
    </div>
  )
}
