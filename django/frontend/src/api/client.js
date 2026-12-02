import axios from 'axios'

const baseURL = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api'

export const api = axios.create({ baseURL, timeout: 15000 })

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('beyond_access')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    if (err?.response?.status === 401 && !err.config._retried) {
      const refresh = localStorage.getItem('beyond_refresh')
      if (refresh) {
        try {
          const r = await axios.post(`${baseURL}/auth/refresh/`, { refresh })
          localStorage.setItem('beyond_access', r.data.access)
          err.config._retried = true
          err.config.headers.Authorization = `Bearer ${r.data.access}`
          return api(err.config)
        } catch {
          localStorage.removeItem('beyond_access')
          localStorage.removeItem('beyond_refresh')
        }
      }
    }
    return Promise.reject(err)
  }
)
