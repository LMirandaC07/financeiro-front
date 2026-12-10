import axios from 'axios'
export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'https://financeapp-api-jriu.onrender.com',
  timeout: 90000,
})
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token && !config.url?.startsWith('/api/auth/')) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('nome')
}
export function errorMessage(error, fallback) {
  if (!error.response)
    return 'Não foi possível conectar ao servidor. Tente novamente.'
  return typeof error.response.data?.message === 'string'
    ? error.response.data.message
    : fallback
}
