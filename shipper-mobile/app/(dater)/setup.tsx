// app/(dater)/setup.tsx
import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native'
import { router } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { daterProfileApi } from '../../services/api'
import { Button, Input, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function DaterSetup() {
  const [form, setForm] = useState({
    displayName: '',
    birthDate: '',
    gender: '',
    seeking: '',
    location: '',
    bio: '',
    relationshipGoal: '',
    occupation: '',
    education: '',
  })

  const set = (key: string) => (val: string) => setForm((f) => ({ ...f, [key]: val }))

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      daterProfileApi.upsert({
        ...form,
        birthDate: form.birthDate || undefined,
      }),
    onSuccess: () => router.replace('/(dater)/browse'),
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to save'),
  })

  const canSubmit = form.displayName && form.birthDate

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Your Profile</Text>
        <Text style={styles.sub}>Help us show you off to the right people</Text>

        <Input label="Display Name *" value={form.displayName} onChangeText={set('displayName')} placeholder="How you'll appear to others" />
        <Input label="Birth Date * (YYYY-MM-DD)" value={form.birthDate} onChangeText={set('birthDate')} placeholder="1995-06-15" />
        <Input label="Gender" value={form.gender} onChangeText={set('gender')} placeholder="e.g. Woman, Man, Non-binary" />
        <Input label="Looking For" value={form.seeking} onChangeText={set('seeking')} placeholder="e.g. Men, Women, Everyone" />
        <Input label="Location" value={form.location} onChangeText={set('location')} placeholder="City, State" />
        <Input
          label="Bio"
          value={form.bio}
          onChangeText={set('bio')}
          multiline
          numberOfLines={4}
          placeholder="Tell shippers something real about you..."
        />
        <Input label="Relationship Goal" value={form.relationshipGoal} onChangeText={set('relationshipGoal')} placeholder="e.g. Long-term, Casual, Marriage" />
        <Input label="Occupation" value={form.occupation} onChangeText={set('occupation')} placeholder="What do you do?" />
        <Input label="Education" value={form.education} onChangeText={set('education')} placeholder="Highest level or school" />

        <Button
          label="Save Profile"
          onPress={() => mutate()}
          loading={isPending}
          disabled={!canSubmit}
        />
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.xl },
})
