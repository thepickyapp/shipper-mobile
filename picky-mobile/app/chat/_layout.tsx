// app/chat/_layout.tsx
import { Stack } from 'expo-router'
import { Colors } from '../../constants/theme'

export default function ChatLayout() {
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
