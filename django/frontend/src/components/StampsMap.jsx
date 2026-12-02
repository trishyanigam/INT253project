import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet'
import L from 'leaflet'
import { useMemo } from 'react'

const pin = (filled) => L.divIcon({
  className: 'stamp-pin',
  html: `
    <div style="transform: translate(-50%,-100%); width:18px; height:22px;">
      <svg viewBox="0 0 26 32" width="18" height="22" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 0C5.8 0 0 5.6 0 12.5 0 22 13 32 13 32s13-10 13-19.5C26 5.6 20.2 0 13 0z"
              fill="${filled ? '#4A5733' : '#C9B590'}" opacity="${filled ? 1 : 0.5}"/>
        <circle cx="13" cy="12" r="4.5" fill="#FBF7EF"/>
      </svg>
    </div>`,
  iconSize: [18, 22],
  iconAnchor: [9, 22],
})

export default function StampsMap({ stamps = [], destinations = {}, height = 320 }) {
  const points = useMemo(() => stamps.map(s => {
    const d = destinations[s.destination]
    if (!d?.latitude || !d?.longitude) return null
    return { lat: d.latitude, lon: d.longitude, name: d.name, state: d.state_name, visited_on: s.visited_on }
  }).filter(Boolean), [stamps, destinations])

  return (
    <div className="rounded-2xl overflow-hidden border border-sand/40 bg-cream-100" style={{ height }}>
      <MapContainer center={[22.5, 79]} zoom={4} scrollWheelZoom={false} zoomControl={false} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {points.map((p, i) => (
          <Marker key={i} position={[p.lat, p.lon]} icon={pin(true)}>
            <Tooltip direction="top" offset={[0, -16]} opacity={1}>
              <strong>{p.name}</strong><br/>
              <span style={{fontSize:11, color:'#4A4742'}}>{p.state} · {p.visited_on}</span>
            </Tooltip>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}
