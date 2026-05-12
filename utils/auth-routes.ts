// utils/auth-routes.ts
import { AuthUser, hasRole } from '../store/auth'

/** Default home route after sign-in or session restore (must match server-side roles). */
export function getHomeRouteForUser(user: AuthUser | null): string {
  if (!user) return '/(auth)/welcome'
  if (hasRole(user, 'ADMIN')) return '/(admin)/reports'
  if (hasRole(user, 'DATER')) return user.hasProfile ? '/(dater)/browse' : '/(dater)/setup'
  if (hasRole(user, 'PICKER')) return user.hasProfile ? '/(picker)/browse' : '/(picker)/setup'
  return '/(auth)/welcome'
}
