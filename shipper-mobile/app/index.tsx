// app/index.tsx
import { useEffect } from 'react'
import { View, ActivityIndicator } from 'react-native'
import { router } from 'expo-router'
import { getAuthUser } from '../store/auth'
import { Colors } from '../constants/theme'

export default function Index() {
  useEffect(() => {
    getAuthUser().then((user) => {
      if (!user) {
        router.replace('/(auth)/welcome')
      } else if (user.roles.includes('ADMIN')) {
        router.replace('/(admin)/reports')
      } else if (user.roles.includes('DATER')) {
        router.replace(user.hasProfile ? '/(dater)/browse' : '/(dater)/setup')
      } else if (user.roles.includes('SHIPPER')) {
        router.replace(user.hasProfile ? '/(shipper)/browse' : '/(shipper)/setup')
      } else {
        router.replace('/(auth)/welcome')
      }
    })
  }, [])

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
      <ActivityIndicator color={Colors.primary} size="large" />
    </View>
  )
}
