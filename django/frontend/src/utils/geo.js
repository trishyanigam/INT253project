/** Haversine distance in km between two {lat, lon} points. */
export function haversineKm(a, b) {
  if (!a || !b) return null
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLon = toRad(b.lon - a.lon)
  const s1 = Math.sin(dLat / 2) ** 2
  const s2 = Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(s1 + s2))
}

export function fmtKm(km) {
  if (km == null) return ''
  if (km < 1) return `${Math.round(km * 1000)} m`
  if (km < 100) return `${km.toFixed(1)} km`
  return `${Math.round(km).toLocaleString('en-IN')} km`
}

export function fmtDuration(sec) {
  if (!sec) return ''
  const h = Math.floor(sec / 3600)
  const m = Math.round((sec % 3600) / 60)
  if (h === 0) return `${m} min`
  if (h < 24) return `${h} h ${m} min`
  const d = Math.floor(h / 24)
  return `${d} d ${h % 24} h`
}

/**
 * Fetch a driving route from OSRM's public demo server.
 * Returns { coordinates: [[lon,lat],...], distanceKm, durationSec } or null.
 * The public endpoint is rate-limited — use sparingly and cache per-pair.
 */
const ROUTE_CACHE = new Map()
export async function fetchRoute(from, to, profile = 'driving') {
  if (!from || !to) return null
  const key = `${profile}|${from.lat.toFixed(3)},${from.lon.toFixed(3)}|${to.lat.toFixed(3)},${to.lon.toFixed(3)}`
  if (ROUTE_CACHE.has(key)) return ROUTE_CACHE.get(key)
  try {
    const url = `https://router.project-osrm.org/route/v1/${profile}/`
              + `${from.lon},${from.lat};${to.lon},${to.lat}`
              + `?overview=full&geometries=geojson`
    const ctrl = new AbortController()
    const to_ = setTimeout(() => ctrl.abort(), 7000)
    const r = await fetch(url, { signal: ctrl.signal })
    clearTimeout(to_)
    if (!r.ok) throw new Error('osrm ' + r.status)
    const data = await r.json()
    const route = data?.routes?.[0]
    if (!route) throw new Error('no route')
    const out = {
      coordinates: route.geometry.coordinates,          // [[lon,lat], ...]
      distanceKm: route.distance / 1000,
      durationSec: route.duration,
    }
    ROUTE_CACHE.set(key, out)
    return out
  } catch (_err) {
    return null
  }
}
