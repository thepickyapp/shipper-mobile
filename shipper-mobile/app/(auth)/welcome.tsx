// app/(auth)/welcome.tsx
import { View, Text, StyleSheet, Image } from 'react-native'
import { router } from 'expo-router'
import { Button } from '../../components/ui'
import { Colors, Spacing, Typography } from '../../constants/theme'

export default function Welcome() {
  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>P</Text>
        </View>
        <Text style={styles.title}>Shipper</Text>
        <Text style={styles.subtitle}>
          Introductions made by people who know you best.
        </Text>
      </View>

      <View style={styles.cta}>
        <Button label="Create Account" onPress={() => router.push('/(auth)/register')} />
        <Button
          label="Sign In"
          variant="secondary"
          onPress={() => router.push('/(auth)/login')}
          style={{ marginTop: Spacing.sm }}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'space-between',
    padding: Spacing.xl,
    paddingTop: 80,
    paddingBottom: 60,
  },
  hero: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
  logoText: {
    fontSize: 52,
    fontWeight: '800',
    color: '#fff',
    fontFamily: Typography.display,
  },
  title: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -1,
    marginBottom: Spacing.md,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 28,
    maxWidth: 280,
  },
  cta: {
    gap: Spacing.sm,
  },
})
