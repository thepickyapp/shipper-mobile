// app/(picker)/profile.tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { pickerProfileApi } from '../../services/api'
import { clearAuth } from '../../store/auth'
import { Card, Button, Screen, Divider } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function PickerProfile() {
  const qc = useQueryClient()
  const { data } = useQuery({
    queryKey: ['my-picker-profile'],
    queryFn: () => pickerProfileApi.getOwn().then((r) => r.data),
  })

  const logout = async () => {
    await clearAuth()
    qc.clear()
    router.replace('/(auth)/welcome')
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Picker</Text>
        </View>
        <Text style={styles.title}>My Profile</Text>

        {data && (
          <Card>
            <Text style={styles.name}>{data.displayName}</Text>
            {data.bio && <Text style={styles.bio}>{data.bio}</Text>}
          </Card>
        )}

        <Button
          label="Edit Profile"
          variant="secondary"
          onPress={() => router.push('/(picker)/setup')}
          style={{ marginBottom: Spacing.md }}
        />

        <Divider />

        <Button label="Sign Out" variant="ghost" onPress={logout} />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.xl },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.pickerLight,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: Spacing.sm,
  },
  badgeText: { color: Colors.pickerAccent, fontWeight: '700', fontSize: 13 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.lg },
  name: { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 4 },
  bio: { fontSize: 15, color: Colors.text, lineHeight: 22, marginTop: Spacing.sm },
})
