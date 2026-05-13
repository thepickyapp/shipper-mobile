// app/(shipper)/_layout.tsx
import { Tabs } from 'expo-router'
import { Text } from 'react-native'
import { Colors } from '../../constants/theme'

export default function ShipperLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.shipperAccent,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.borderLight,
          paddingBottom: 4,
        },
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.shipperAccent,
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
