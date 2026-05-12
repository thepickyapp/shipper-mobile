// store/auth.ts
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'
import { AuthResponse, MeResponse, UserRole } from '../types'

const TOKEN_KEY = 'jwt_token'
const USER_KEY = 'auth_user'

export interface AuthUser {
  userId: string
  roles: UserRole[]
  hasProfile: boolean
}

// ── Cross-platform storage shim ───────────────────────────────
// SecureStore on iOS/Android. Web: sessionStorage (tab-scoped; still XSS-sensitive — prefer httpOnly cookies for production web).

const storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      const next = sessionStorage.getItem(key)
      if (next != null) return next
      const legacy = localStorage.getItem(key)
      if (legacy != null) {
        sessionStorage.setItem(key, legacy)
        localStorage.removeItem(key)
        return legacy
      }
      return null
    }
    return SecureStore.getItemAsync(key)
  },

  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      sessionStorage.setItem(key, value)
      return
    }
    await SecureStore.setItemAsync(key, value)
  },

  async remove(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      sessionStorage.removeItem(key)
      localStorage.removeItem(key)
      return
    }
    await SecureStore.deleteItemAsync(key)
  },
}

function authUserFromMe(me: MeResponse): AuthUser {
  let hasProfile = false
  if (me.roles.includes('DATER')) hasProfile = me.hasDaterProfile
  else if (me.roles.includes('PICKER')) hasProfile = me.hasPickerProfile
  return {
    userId: me.id,
    roles: me.roles,
    hasProfile,
  }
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

/** Overwrite stored user fields from `/auth/me` (authoritative roles / profile flags). */
export async function updateAuthUserFromMe(me: MeResponse): Promise<void> {
  await storage.set(USER_KEY, JSON.stringify(authUserFromMe(me)))
}

export async function getAuthUser(): Promise<AuthUser | null> {
  const raw = await storage.get(USER_KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as AuthUser
    if (
      typeof parsed?.userId !== 'string' ||
      !Array.isArray(parsed?.roles) ||
      typeof parsed?.hasProfile !== 'boolean'
    ) {
      await clearAuth()
      return null
    }
    return parsed
  } catch {
    await clearAuth()
    return null
  }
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
