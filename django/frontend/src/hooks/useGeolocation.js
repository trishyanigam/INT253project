import { useEffect, useState, useCallback } from 'react'

const CACHE_KEY = 'beyond_geoloc'
const CACHE_TTL = 15 * 60 * 1000 // 15 min

function loadCached() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const obj = JSON.parse(raw)
    if (Date.now() - obj.ts > CACHE_TTL) return null
    return obj
  } catch { return null }
}

/**
 * Returns {coords, status, error, request()} where
 *   coords: {lat, lon} | null
 *   status: 'idle' | 'prompt' | 'granted' | 'denied' | 'unavailable' | 'loading'
 */
export default function useGeolocation({ auto = true } = {}) {
  const [coords, setCoords] = useState(() => loadCached()?.coords || null)
  const [status, setStatus] = useState(coords ? 'granted' : 'idle')
  const [error, setError] = useState(null)

  const request = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setStatus('unavailable'); return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lon: pos.coords.longitude }
        setCoords(c); setStatus('granted'); setError(null)
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ coords: c, ts: Date.now() })) } catch {}
      },
      (err) => {
        setError(err?.message || 'denied')
        setStatus(err?.code === 1 ? 'denied' : 'unavailable')
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: CACHE_TTL },
    )
  }, [])

  useEffect(() => {
    if (auto && !coords && status === 'idle') request()
  }, [auto, coords, status, request])

  return { coords, status, error, request }
}
