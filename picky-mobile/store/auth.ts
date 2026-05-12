// store/auth.ts
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { AuthResponse, UserRole } from '../types'

const TOKEN_KEY = 'jwt_token'
const USER_KEY = 'auth_user'

export interface AuthUser {
  userId: string
  roles: UserRole[]
  hasProfile: boolean
}

// ── Cross-platform storage shim ───────────────────────────────
// SecureStore works on iOS and Android.
// On web it is a no-op, so we fall back to localStorage.

const storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key)
    }
    return SecureStore.getItemAsync(key)
  },

  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value)
      return
    }
    await SecureStore.setItemAsync(key, value)
  },

  async remove(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key)
      return
    }
    await SecureStore.deleteItemAsync(key)
  },
}

// ── Public API ────────────────────────────────────────────────

export async function saveAuth(response: AuthResponse): Promise<void> {
  await storage.set(TOKEN_KEY, response.token)
  await storage.set(
    USER_KEY,
    JSON.stringify({
      userId: response.userId,
      roles: response.roles,
      hasProfile: response.hasProfile,
    })
  )
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const raw = await storage.get(USER_KEY)
  if (!raw) return null
  return JSON.parse(raw)
}

export async function getToken(): Promise<string | null> {
  return storage.get(TOKEN_KEY)
}

export async function clearAuth(): Promise<void> {
  await storage.remove(TOKEN_KEY)
  await storage.remove(USER_KEY)
}

export function hasRole(user: AuthUser | null, role: UserRole): boolean {
  return user?.roles.includes(role) ?? false
}
