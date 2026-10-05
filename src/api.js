import axios from 'axios'
export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'https://financeiro-api-production-aa9b.up.railway.app',
  timeout: 20000,
})
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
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
