// services/api.ts
import axios from 'axios'
import { getToken } from '../store/auth'

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080'

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Inject JWT on every request using the cross-platform storage shim
api.interceptors.request.use(async (config) => {
  const token = await getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ── Auth ────────────────────────────────────────────────────

export const authApi = {
  register: (email: string, password: string, role: string) =>
    api.post('/auth/register', { email, password, role }),
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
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

// ── Paid Subscriber Verification ───────────────────────────────

export const subscriberApi = {
  getStatus: () => api.get('/subscriber/status'),
  startPurchase: (provider: 'APPLE' | 'GOOGLE', productId: string) =>
    api.post('/subscriber/purchase-intents', { provider, productId }),
  confirmPurchase: (data: object) => api.post('/subscriber/purchases/confirm', data),
  startVerification: () => api.post('/subscriber/verification-sessions'),
}

// ── Browse (dater-safe) ──────────────────────────────────────

export const browseApi = {
  listDaters: () => api.get('/daters'),
  getDater: (userId: string) => api.get(`/daters/${userId}`),
}

// ── Shipper Profile ───────────────────────────────────────────

export const shipperProfileApi = {
  upsert: (data: object) => api.put('/shipper/profile', data),
  getOwn: () => api.get('/shipper/profile'),
  uploadPhoto: (formData: FormData) =>
    api.post('/shipper/profile/photos', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
}

// ── Shipper browse (enriched) ─────────────────────────────────

export const shipperBrowseApi = {
  listDaters: () => api.get('/shipper/daters'),
  getDater: (userId: string) => api.get(`/shipper/daters/${userId}`),
}

// ── Flags ─────────────────────────────────────────────────────

export const flagApi = {
  getDictionary: () => api.get('/flags/dictionary'),
  getMyOutgoing: () => api.get('/flags/my'),
  getBankStatus: () => api.get('/flags/bank'),
  placeFlag: (toUserId: string, flagId: string) =>
    api.post(`/flags/${toUserId}`, { flagId }),
  removeFlag: (toUserId: string, flagId: string) =>
    api.delete(`/flags/${toUserId}/${flagId}`),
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
