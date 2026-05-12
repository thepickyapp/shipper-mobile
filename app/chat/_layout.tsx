// app/chat/_layout.tsx
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Stack, router } from 'expo-router'
import { getAuthUser, hasRole } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { Colors } from '../../constants/theme'

export default function ChatLayout() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const user = await getAuthUser()
      if (cancelled) return
      if (!user || !hasRole(user, 'DATER') || !user.hasProfile) {
        router.replace(getHomeRouteForUser(user))
        return
      }
      setReady(true)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    )
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.primary,
        headerTitleStyle: { fontWeight: '700' },
        title: 'Chat',
      }}
    />
  )
}
