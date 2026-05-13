// app/(shipper)/setup.tsx
import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native'
import { router } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { shipperProfileApi } from '../../services/api'
import { Button, Input, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function ShipperSetup() {
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () => shipperProfileApi.upsert({ displayName, bio }),
    onSuccess: () => router.replace('/(shipper)/browse'),
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to save'),
  })

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Shipper</Text>
        </View>
        <Text style={styles.title}>Your Shipper Profile</Text>
        <Text style={styles.sub}>
          Daters will see your name when you propose introductions.
        </Text>

        <Input
          label="Display Name *"
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="How daters will know you"
        />
        <Input
          label="About You"
          value={bio}
          onChangeText={setBio}
          multiline
          numberOfLines={4}
          placeholder="Tell daters a bit about who you are and why they should trust your taste..."
        />

        <Button
          label="Get Started"
          onPress={() => mutate()}
          loading={isPending}
          disabled={!displayName}
        />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.xl, paddingTop: 60 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.shipperLight,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: Spacing.md,
  },
  badgeText: { color: Colors.shipperAccent, fontWeight: '700', fontSize: 13 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.xl, lineHeight: 22 },
})
