// app/(picker)/setup.tsx
import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native'
import { router } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { pickerProfileApi } from '../../services/api'
import { Button, Input, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function PickerSetup() {
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () => pickerProfileApi.upsert({ displayName, bio }),
    onSuccess: () => router.replace('/(picker)/browse'),
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to save'),
  })

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Picker</Text>
        </View>
        <Text style={styles.title}>Your Picker Profile</Text>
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
    backgroundColor: Colors.pickerLight,
    borderRadius: 99,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: Spacing.md,
  },
  badgeText: { color: Colors.pickerAccent, fontWeight: '700', fontSize: 13 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.xl, lineHeight: 22 },
})
