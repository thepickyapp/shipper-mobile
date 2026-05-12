// services/api.ts
import axios from 'axios'
import { router } from 'expo-router'
import { clearAuth, getToken } from '../store/auth'

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

function isPublicAuthRequest(config: { url?: string }): boolean {
  const path = (config.url ?? '').split('?')[0]
  return path === '/auth/login' || path === '/auth/register'
}

// JWT on authenticated routes only (avoid sending stale tokens to login/register).
api.interceptors.request.use(async (config) => {
  if (isPublicAuthRequest(config)) {
    delete config.headers.Authorization
    return config
  }
  const token = await getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status
    const cfg = error.config
    if (status === 401 && cfg && !isPublicAuthRequest(cfg)) {
      await clearAuth()
      router.replace('/(auth)/welcome')
    }
    return Promise.reject(error)
  }
)

// ── Auth ────────────────────────────────────────────────────

export const authApi = {
  register: (email: string, password: string, role: 'DATER' | 'PICKER') =>
    api.post('/auth/register', { email, password, role }),
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
}

// ── Dater Profile ────────────────────────────────────────────

export const daterProfileApi = {
  upsert: (data: object) => api.put('/dater/profile', data),
  getOwn: () => api.get('/dater/profile'),
  uploadPhoto: (formData: FormData) =>
    api.post('/dater/profile/photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deletePhoto: (photoId: string) => api.delete(`/dater/profile/photos/${photoId}`),
}

// ── Browse (dater-safe) ──────────────────────────────────────

export const browseApi = {
  listDaters: () => api.get('/daters'),
  getDater: (userId: string) => api.get(`/daters/${userId}`),
}

// ── Picker Profile ───────────────────────────────────────────

export const pickerProfileApi = {
  upsert: (data: object) => api.put('/picker/profile', data),
  getOwn: () => api.get('/picker/profile'),
  uploadPhoto: (formData: FormData) =>
    api.post('/picker/profile/photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

// ── Picker browse (enriched) ─────────────────────────────────

export const pickerBrowseApi = {
  listDaters: () => api.get('/picker/daters'),
  getDater: (userId: string) => api.get(`/picker/daters/${userId}`),
}

// ── Tags ─────────────────────────────────────────────────────

export const tagApi = {
  getDictionary: () => api.get('/tags/dictionary'),
  getMyOutgoing: () => api.get('/tags/my'),
  getBankStatus: () => api.get('/tags/bank'),
  placeTag: (toUserId: string, tagId: string) =>
    api.post(`/tags/${toUserId}`, { tagId }),
  removeTag: (toUserId: string, tagId: string) =>
    api.delete(`/tags/${toUserId}/${tagId}`),
}

// ── Suggestions ──────────────────────────────────────────────

export const suggestionApi = {
  create: (daterAId: string, daterBId: string, note?: string) =>
    api.post('/suggestions', { daterAId, daterBId, note }),
  listSent: () => api.get('/suggestions/sent'),
  listReceived: () => api.get('/suggestions/received'),
  respond: (suggestionId: string, response: 'ACCEPTED' | 'REJECTED') =>
    api.post(`/suggestions/${suggestionId}/respond`, { response }),
}

// ── Matches & Messages ───────────────────────────────────────

export const matchApi = {
  listMatches: () => api.get('/matches'),
  getMessages: (matchId: string, afterId?: string) =>
    api.get(`/matches/${matchId}/messages`, {
      params: afterId ? { afterId } : undefined,
    }),
  sendMessage: (matchId: string, body: string) =>
    api.post(`/matches/${matchId}/messages`, { body }),
}

// ── Reports ──────────────────────────────────────────────────

export const reportApi = {
  file: (data: object) => api.post('/reports', data),
}

// ── Admin ────────────────────────────────────────────────────

export const adminApi = {
  listUsers: () => api.get('/admin/users'),
  getUser: (userId: string) => api.get(`/admin/users/${userId}`),
  suspend: (userId: string, suspendedUntil?: string) =>
    api.post(`/admin/users/${userId}/suspend`, { suspendedUntil }),
  ban: (userId: string) => api.post(`/admin/users/${userId}/ban`),
  liftRestriction: (userId: string) =>
    api.post(`/admin/users/${userId}/lift-restriction`),
  listReports: () => api.get('/admin/reports'),
  getReport: (reportId: string) => api.get(`/admin/reports/${reportId}`),
  resolveReport: (reportId: string, resolution: string, internalNotes?: string) =>
    api.patch(`/admin/reports/${reportId}`, { resolution, internalNotes }),
}
