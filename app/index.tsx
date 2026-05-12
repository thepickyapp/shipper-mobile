// app/index.tsx
import { useEffect } from 'react'
import { View, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { isAxiosError } from 'axios'
import { authApi } from '../services/api'
import { getAuthUser, updateAuthUserFromMe } from '../store/auth'
import { getHomeRouteForUser } from '../utils/auth-routes'
import { Colors } from '../constants/theme'

export default function Index() {
  useEffect(() => {
    let cancelled = false

    ;(async () => {
      let user = await getAuthUser()
      if (cancelled) return
      if (!user) {
        router.replace('/(auth)/welcome')
        return
      }

      try {
        const { data: me } = await authApi.me()
        if (cancelled) return
        await updateAuthUserFromMe(me)
        user = await getAuthUser()
      } catch (e: unknown) {
        if (cancelled) return
        if (isAxiosError(e) && e.response?.status === 401) return
        // Offline or server error: keep cached session and route from stored user.
      }

      if (cancelled) return
      user = await getAuthUser()
      if (!user) {
        router.replace('/(auth)/welcome')
        return
      }
      router.replace(getHomeRouteForUser(user))
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
      <ActivityIndicator color={Colors.primary} size="large" />
    </View>
  )
}
