// 前端 API 客户端：只调自己的后端，Key 永远不进浏览器。
const KEY = 'wyposter_token'
export const token = () => localStorage.getItem(KEY) || ''
export const setToken = t => t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY)
export const isAuthed = () => !!token()

// 支持部署在子路径下（例如 /wy-poster/），base 由 Vite 构建时注入
const API_BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '') + '/api'

async function req(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token()) headers.Authorization = 'Bearer ' + token()
  const r = await fetch(API_BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  let data = {}
  try { data = await r.json() } catch (e) { /* 空响应 */ }
  if (r.status === 401 && path !== '/auth/login') {
    setToken('')
  }
  if (!r.ok) throw new Error(data.error || ('HTTP ' + r.status))
  return data
}

export const api = {
  health: () => req('/health'),
  register: (email, password, displayName = '') => req('/auth/register', { method: 'POST', body: { email, password, display_name: displayName } }),
  login: (email, password) => req('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => req('/auth/me'),
  updateProfile: payload => req('/auth/profile', { method: 'PATCH', body: payload }),
  generateStatus: () => req('/generate/status'),
  generate: prompt => req('/generate', { method: 'POST', body: { prompt } }),

  listWorks: () => req('/works').then(d => d.works),
  createWork: (name, source, thumbnail) => req('/works', { method: 'POST', body: { name, source, thumbnail } }),
  getWork: id => req('/works/' + id).then(d => d.work),
  deleteWork: id => req('/works/' + id, { method: 'DELETE' }),

  listConvs: () => req('/conversations').then(d => d.conversations),
  saveConv: (id, title, messages) => req('/conversations', { method: 'POST', body: { id, title, messages } }),
  deleteConv: id => req('/conversations/' + id, { method: 'DELETE' })
}
