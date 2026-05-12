// app/(admin)/account.tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { useQueryClient } from '@tanstack/react-query'
import { clearAuth } from '../../store/auth'
import { Button, Screen, Divider } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function AdminAccount() {
  const qc = useQueryClient()

  const logout = async () => {
    await clearAuth()
    qc.clear()
    router.replace('/(auth)/welcome')
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Account</Text>
        <Text style={styles.sub}>Administrator session</Text>

        <Divider />

        <Button label="Sign Out" variant="ghost" onPress={logout} />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.xl },
})
