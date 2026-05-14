// app/(dater)/profile.tsx
import { View, Text, StyleSheet, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { daterProfileApi, daterVerificationApi } from '../../services/api'
import { clearAuth } from '../../store/auth'
import { Card, Button, Screen, Divider } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'
import { DaterProfileDto, DaterVerificationDto, DaterVerificationStatus } from '../../types'

function verificationLabel(status?: DaterVerificationStatus) {
  switch (status) {
    case 'VERIFIED':
      return 'Verified'
    case 'PENDING_REVIEW':
      return 'In review'
    case 'PENDING_PAYMENT':
      return 'Payment pending'
    case 'REJECTED':
      return 'Needs attention'
    case 'PAYMENT_REQUIRED':
    case 'UNVERIFIED':
    default:
      return 'Not verified'
  }
}

export default function DaterProfile() {
  const { data } = useQuery({
    queryKey: ['my-dater-profile'],
    queryFn: () => daterProfileApi.getOwn().then((r) => r.data as DaterProfileDto),
  })

  const { data: verification } = useQuery({
    queryKey: ['dater-verification'],
    queryFn: () => daterVerificationApi.getStatus().then((r) => r.data as DaterVerificationDto),
  })

  const logout = async () => {
    await clearAuth()
    router.replace('/(auth)/welcome')
  }

  const verificationStatus = verification?.status ?? data?.verificationStatus
  const isVerified = verificationStatus === 'VERIFIED'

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

        <Card style={isVerified ? styles.verifiedCard : undefined}>
          <View style={styles.verificationHeader}>
            <View>
              <Text style={styles.verificationTitle}>Dater Verification</Text>
              <Text style={styles.verificationSub}>
                {isVerified
                  ? 'Your subscription is active and your verified badge is showing.'
                  : 'Subscribe to start verification. Subscription requires approval.'}
              </Text>
            </View>
            <View style={[styles.statusPill, isVerified && styles.statusPillVerified]}>
              <Text style={[styles.statusText, isVerified && styles.statusTextVerified]}>
                {verificationLabel(verificationStatus)}
              </Text>
            </View>
          </View>
          <Button
            label={isVerified ? 'View Subscription' : 'Subscribe to Verify'}
            variant={isVerified ? 'secondary' : 'primary'}
            onPress={() => router.push('/(dater)/verification')}
          />
        </Card>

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
  verifiedCard: { borderWidth: 1.5, borderColor: Colors.success },
  verificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  verificationTitle: { fontSize: 17, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  verificationSub: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, maxWidth: 180 },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    backgroundColor: Colors.surfaceRaised,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusPillVerified: { backgroundColor: '#E7F8EF' },
  statusText: { fontSize: 11, color: Colors.primary, fontWeight: '800', textTransform: 'uppercase' },
  statusTextVerified: { color: Colors.success },
})
