// app/(picker)/_layout.tsx
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { Tabs, router } from 'expo-router'
import { getAuthUser, hasRole } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { Colors } from '../../constants/theme'

export default function PickerLayout() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const user = await getAuthUser()
      if (cancelled) return
      if (!hasRole(user, 'PICKER')) {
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
        <ActivityIndicator color={Colors.pickerAccent} size="large" />
      </View>
    )
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.pickerAccent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.borderLight,
          paddingBottom: 4,
        },
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.pickerAccent,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="browse"
        options={{
          title: 'Browse',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🔍</Text>,
        }}
      />
      <Tabs.Screen
        name="propose"
        options={{
          title: 'Propose',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>✨</Text>,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>,
        }}
      />
      <Tabs.Screen name="setup" options={{ href: null }} />
      <Tabs.Screen name="[userId]" options={{ href: null, title: 'Dater Profile' }} />
    </Tabs>
  )
}
