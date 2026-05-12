// app/(dater)/profile.tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { daterProfileApi } from '../../services/api'
import { clearAuth } from '../../store/auth'
import { Card, Button, Screen, Divider } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function DaterProfile() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['my-dater-profile'],
    queryFn: () => daterProfileApi.getOwn().then((r) => r.data),
  })

  const logout = async () => {
    await clearAuth()
    qc.clear()
    router.replace('/(auth)/welcome')
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>My Profile</Text>

        {data && (
          <Card>
            <Text style={styles.name}>{data.displayName}</Text>
            {data.location && <Text style={styles.sub}>{data.location}</Text>}
            {data.bio && <Text style={styles.bio}>{data.bio}</Text>}
          </Card>
        )}

        <Button
          label="Edit Profile"
          variant="secondary"
          onPress={() => router.push('/(dater)/setup')}
          style={{ marginBottom: Spacing.md }}
        />

        <Divider />

        <Button
          label="Sign Out"
          variant="ghost"
          onPress={logout}
        />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.lg },
  name: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  sub: { fontSize: 14, color: Colors.textSecondary, marginBottom: Spacing.sm },
  bio: { fontSize: 15, color: Colors.text, lineHeight: 22 },
})
