// app/(auth)/register.tsx
import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../../services/api'
import { getAuthUser, saveAuth, updateAuthUserFromMe } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { registrationErrorMessage } from '../../utils/auth-errors'
import { Button, Input } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'DATER' | 'PICKER' | null>(null)
  const [error, setError] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () => authApi.register(email, password, role!),
    onSuccess: async (res) => {
      await saveAuth(res.data)
      try {
        const { data: me } = await authApi.me()
        await updateAuthUserFromMe(me)
      } catch {
        // Continue with registration response in storage.
      }
      const user = await getAuthUser()
      router.replace(getHomeRouteForUser(user))
    },
    onError: () => {
      setError(registrationErrorMessage())
    },
  })

  const canSubmit = email && password.length >= 8 && role

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.sub}>Choose how you want to use Picky</Text>

      <View style={styles.roleRow}>
        {(['DATER', 'PICKER'] as const).map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.roleCard, role === r && styles.roleCardSelected]}
            onPress={() => setRole(r)}
          >
            <Text style={styles.roleEmoji}>{r === 'DATER' ? '💝' : '🤝'}</Text>
            <Text style={[styles.roleLabel, role === r && { color: Colors.primary }]}>
              {r === 'DATER' ? 'Dater' : 'Picker'}
            </Text>
            <Text style={styles.roleDesc}>
              {r === 'DATER'
                ? 'I want to be introduced'
                : 'I want to introduce people'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Input
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholder="you@example.com"
      />
      <Input
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Min. 8 characters"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        label="Create Account"
        onPress={() => mutate()}
        loading={isPending}
        disabled={!canSubmit}
      />

      <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
        <Text style={styles.backLinkText}>Already have an account? Sign in</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    paddingTop: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  sub: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  roleRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  roleCard: {
    flex: 1,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center',
  },
  roleCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.surfaceRaised,
  },
  roleEmoji: {
    fontSize: 32,
    marginBottom: Spacing.xs,
  },
  roleLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  roleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  error: {
    color: Colors.error,
    marginBottom: Spacing.md,
    fontSize: 14,
  },
  backLink: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  backLinkText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
})
