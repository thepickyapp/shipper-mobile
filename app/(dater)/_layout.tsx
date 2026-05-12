// app/(dater)/_layout.tsx
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import { Tabs, router } from 'expo-router'
import { getAuthUser, hasRole } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { Colors } from '../../constants/theme'

function TabIcon({ label, emoji }: { label: string; emoji: string }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>
}

export default function DaterLayout() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const user = await getAuthUser()
      if (cancelled) return
      if (!hasRole(user, 'DATER')) {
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
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.borderLight,
          paddingBottom: 4,
        },
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.primary,
        headerTitleStyle: { fontWeight: '700' },
      }}
    >
      <Tabs.Screen
        name="browse"
        options={{
          title: 'Browse',
          tabBarIcon: ({ focused }) => <TabIcon emoji="🔍" label="Browse" />,
        }}
      />
      <Tabs.Screen
        name="proposals"
        options={{
          title: 'Proposals',
          tabBarIcon: () => <TabIcon emoji="💌" label="Proposals" />,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: () => <TabIcon emoji="💑" label="Matches" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: () => <TabIcon emoji="👤" label="Profile" />,
        }}
      />
      <Tabs.Screen name="setup" options={{ href: null }} />
      <Tabs.Screen name="[userId]" options={{ href: null, title: 'Profile' }} />
    </Tabs>
  )
}
