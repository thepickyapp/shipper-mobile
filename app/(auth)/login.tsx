// app/(auth)/login.tsx
import { useState } from 'react'
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../../services/api'
import { getAuthUser, saveAuth, updateAuthUserFromMe } from '../../store/auth'
import { getHomeRouteForUser } from '../../utils/auth-routes'
import { loginErrorMessage } from '../../utils/auth-errors'
import { Button, Input } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () => authApi.login(email, password),
    onSuccess: async (res) => {
      const auth = res.data
      await saveAuth(auth)
      try {
        const { data: me } = await authApi.me()
        await updateAuthUserFromMe(me)
      } catch {
        // Use login payload for routing if /me is temporarily unavailable.
      }
      const user = await getAuthUser()
      router.replace(getHomeRouteForUser(user))
    },
    onError: () => {
      setError(loginErrorMessage())
    },
  })

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Welcome back</Text>
      <Text style={styles.sub}>Sign in to Picky</Text>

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
        placeholder="Your password"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button
        label="Sign In"
        onPress={() => mutate()}
        loading={isPending}
        disabled={!email || !password}
      />

      <TouchableOpacity onPress={() => router.replace('/(auth)/register')} style={styles.link}>
        <Text style={styles.linkText}>Don't have an account? Sign up</Text>
      </TouchableOpacity>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.xl,
    paddingTop: 80,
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
  error: {
    color: Colors.error,
    marginBottom: Spacing.md,
    fontSize: 14,
  },
  link: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  linkText: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
})
