// app/(admin)/_layout.tsx
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { Tabs, router } from 'expo-router'
import { getAuthUser, hasRole } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { Colors } from '../../constants/theme'

export default function AdminLayout() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const user = await getAuthUser()
      if (cancelled) return
      if (!hasRole(user, 'ADMIN')) {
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
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: Colors.background,
        }}
      >
        <ActivityIndicator color={Colors.error} size="large" />
      </View>
    )
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.error,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: { backgroundColor: Colors.surface, borderTopColor: Colors.borderLight },
        headerStyle: { backgroundColor: '#1A0A12' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="reports"
        options={{
          title: 'Reports',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🚨</Text>,
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: 'Users',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text>,
        }}
      />
    </Tabs>
  )
}
