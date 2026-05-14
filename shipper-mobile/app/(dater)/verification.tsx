// app/(dater)/verification.tsx
import { useEffect } from 'react'
import { Alert, Linking as NativeLinking, StyleSheet, Text, View } from 'react-native'
import * as Linking from 'expo-linking'
import { useLocalSearchParams } from 'expo-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { daterVerificationApi } from '../../services/api'
import { DaterVerificationDto, DaterVerificationStatus, VerificationCheckoutResponse } from '../../types'
import { Button, Card, Screen } from '../../components/ui'
import { Colors, Radii, Spacing } from '../../constants/theme'

const SUCCESS_URL = Linking.createURL('/verification', {
  queryParams: { verificationResult: 'success' },
})
const CANCEL_URL = Linking.createURL('/verification', {
  queryParams: { verificationResult: 'cancelled' },
})

function statusCopy(status?: DaterVerificationStatus) {
  switch (status) {
    case 'VERIFIED':
      return {
        title: 'You are verified',
        body: 'Your profile now shows a verified badge to other daters and shippers.',
        badge: 'Verified',
        cta: 'Verified',
      }
    case 'PENDING_REVIEW':
      return {
        title: 'Verification is in review',
        body: 'Payment is complete. We will update your profile once the review is finished.',
        badge: 'In review',
        cta: 'Refresh Status',
      }
    case 'PENDING_PAYMENT':
      return {
        title: 'Payment still pending',
        body: 'Finish checkout to start the verification review.',
        badge: 'Payment pending',
        cta: 'Continue to Payment',
      }
    case 'REJECTED':
      return {
        title: 'Verification needs attention',
        body: 'Your last verification attempt was not approved. You can restart the process when you are ready.',
        badge: 'Needs attention',
        cta: 'Restart Verification',
      }
    case 'PAYMENT_REQUIRED':
    case 'UNVERIFIED':
    default:
      return {
        title: 'Get verified',
        body: 'Verification is optional and requires a one-time payment. Checkout is handled securely before your profile is reviewed.',
        badge: 'Not verified',
        cta: 'Start Verification',
      }
  }
}

export default function DaterVerification() {
  const params = useLocalSearchParams<{ verificationResult?: string }>()
  const qc = useQueryClient()

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['dater-verification'],
    queryFn: () => daterVerificationApi.getStatus().then((r) => r.data as DaterVerificationDto),
  })

  useEffect(() => {
    if (params.verificationResult === 'success') {
      qc.invalidateQueries({ queryKey: ['my-dater-profile'] })
      qc.invalidateQueries({ queryKey: ['daters'] })
      qc.invalidateQueries({ queryKey: ['shipper-daters'] })
      refetch()
      Alert.alert('Payment received', 'We are refreshing your verification status.')
    } else if (params.verificationResult === 'cancelled') {
      Alert.alert('Checkout cancelled', 'You can restart verification whenever you are ready.')
    }
  }, [params.verificationResult, qc, refetch])

  const checkout = useMutation({
    mutationFn: () =>
      daterVerificationApi
        .createCheckout(SUCCESS_URL, CANCEL_URL)
        .then((r) => r.data as VerificationCheckoutResponse),
    onSuccess: async (result) => {
      const checkoutUrl = result.checkoutUrl ?? result.url
      if (!checkoutUrl) {
        Alert.alert('Verification unavailable', 'The server did not return a checkout link.')
        return
      }
      await NativeLinking.openURL(checkoutUrl)
    },
    onError: (e: any) => {
      Alert.alert('Error', e.response?.data?.message ?? 'Could not start verification')
    },
  })

  const copy = statusCopy(data?.status)
  const isVerified = data?.status === 'VERIFIED'
  const isInReview = data?.status === 'PENDING_REVIEW'
  const shouldRefresh = isVerified || isInReview

  const handlePrimary = () => {
    if (shouldRefresh) {
      refetch()
      return
    }
    checkout.mutate()
  }

  return (
    <Screen>
      <View style={styles.container}>
        <Text style={styles.title}>Profile Verification</Text>
        <Text style={styles.sub}>
          Add trust to your dater profile with a paid verification review.
        </Text>

        <Card style={styles.heroCard}>
          <View style={[styles.statusPill, isVerified && styles.statusPillVerified]}>
            <Text style={[styles.statusText, isVerified && styles.statusTextVerified]}>
              {copy.badge}
            </Text>
          </View>
          <Text style={styles.cardTitle}>{copy.title}</Text>
          <Text style={styles.cardBody}>{copy.body}</Text>

          {data?.priceLabel && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Verification fee</Text>
              <Text style={styles.priceValue}>{data.priceLabel}</Text>
            </View>
          )}

          {data?.rejectionReason && (
            <View style={styles.notice}>
              <Text style={styles.noticeLabel}>Reason</Text>
              <Text style={styles.noticeText}>{data.rejectionReason}</Text>
            </View>
          )}

          <Button
            label={copy.cta}
            onPress={handlePrimary}
            loading={checkout.isPending || isFetching}
            disabled={isVerified}
            style={styles.primaryButton}
          />
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>What happens next?</Text>
          <Text style={styles.infoItem}>1. Pay the verification fee through secure checkout.</Text>
          <Text style={styles.infoItem}>2. The backend confirms payment and starts the review.</Text>
          <Text style={styles.infoItem}>3. Approved daters show a verified badge on their profile.</Text>
        </Card>

        <Button
          label="Refresh Status"
          variant="ghost"
          onPress={() => {
            qc.invalidateQueries({ queryKey: ['dater-verification'] })
            refetch()
          }}
          disabled={isFetching}
        />
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.xl },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: Spacing.xs },
  sub: { fontSize: 15, color: Colors.textSecondary, lineHeight: 22, marginBottom: Spacing.lg },
  heroCard: { padding: Spacing.lg },
  statusPill: {
    alignSelf: 'flex-start',
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceRaised,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    marginBottom: Spacing.md,
  },
  statusPillVerified: { backgroundColor: '#E7F8EF' },
  statusText: { color: Colors.primary, fontSize: 12, fontWeight: '800', textTransform: 'uppercase' },
  statusTextVerified: { color: Colors.success },
  cardTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  cardBody: { fontSize: 15, color: Colors.textSecondary, lineHeight: 23, marginBottom: Spacing.md },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  priceLabel: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  priceValue: { fontSize: 18, color: Colors.text, fontWeight: '800' },
  notice: {
    backgroundColor: Colors.surfaceRaised,
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  noticeLabel: { fontSize: 12, color: Colors.primary, fontWeight: '800', marginBottom: 4 },
  noticeText: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  primaryButton: { marginTop: Spacing.sm },
  infoCard: { marginTop: Spacing.md },
  infoTitle: { fontSize: 16, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  infoItem: { fontSize: 14, color: Colors.textSecondary, lineHeight: 22, marginBottom: 6 },
})
