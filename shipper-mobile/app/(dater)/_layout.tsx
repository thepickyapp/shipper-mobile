// app/(dater)/_layout.tsx
import { Tabs } from 'expo-router'
import { Text } from 'react-native'
import { Colors } from '../../constants/theme'

function TabIcon({ label, emoji }: { label: string; emoji: string }) {
  return <Text style={{ fontSize: 20 }}>{emoji}</Text>
}

export default function DaterLayout() {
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
      <Tabs.Screen name="verification" options={{ href: null, title: 'Verification' }} />
      <Tabs.Screen name="[userId]" options={{ href: null, title: 'Profile' }} />
    </Tabs>
  )
}
