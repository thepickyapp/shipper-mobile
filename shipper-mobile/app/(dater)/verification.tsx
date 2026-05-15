// app/(dater)/verification.tsx
import { Alert, Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { subscriberApi } from '../../services/api'
import {
  PurchaseProvider,
  StartIdentityVerificationResponse,
  StartSubscriptionPurchaseResponse,
  SubscriberState,
  SubscriberStatusResponse,
} from '../../types'
import { Button, Card, Screen } from '../../components/ui'
import { Colors, Radii, Spacing } from '../../constants/theme'

const SUBSCRIPTION_PRODUCT_ID =
  process.env.EXPO_PUBLIC_VERIFIED_SUBSCRIBER_PRODUCT_ID ?? 'verified_subscriber_monthly'

function storeProvider(): PurchaseProvider | null {
  if (Platform.OS === 'ios') return 'APPLE'
  if (Platform.OS === 'android') return 'GOOGLE'
  return null
}

function statusCopy(state?: SubscriberState) {
  switch (state) {
    case 'ACTIVE':
      return {
        title: 'You are verified and subscribed',
        body: 'Your active subscriber entitlement keeps verification enabled, so your profile shows a verified badge.',
        badge: 'Active',
        cta: 'Active',
      }
    case 'COMPLETE_VERIFICATION':
      return {
        title: 'Complete identity verification',
        body: 'Your subscription payment is confirmed. Start Stripe Identity verification to activate your verified subscriber badge.',
        badge: 'Payment complete',
        cta: 'Start Verification',
      }
    case 'COMPLETE_PAYMENT':
      return {
        title: 'Finish your store purchase',
        body: 'The backend created a subscriber purchase intent. Complete and confirm the Apple/Google in-app purchase to unlock identity verification.',
        badge: 'Payment needed',
        cta: 'Waiting for Store Purchase',
      }
    case 'AWAITING_PROVIDER_CONFIGURATION':
      return {
        title: 'Verification is unavailable',
        body: 'Stripe Identity is not configured on the backend yet. Your subscription can continue once verification is available.',
        badge: 'Config needed',
        cta: 'Refresh Status',
      }
    case 'FREE':
    default:
      return {
        title: 'Subscribe to get verified',
        body: 'Verification and payment are tied together. Subscribe first, then complete identity verification to activate the verified badge.',
        badge: 'Free',
        cta: 'Start Store Purchase',
      }
  }
}

export default function DaterVerification() {
  const qc = useQueryClient()
  const provider = storeProvider()

  const { data, isFetching, refetch } = useQuery({
    queryKey: ['subscriber-status'],
    queryFn: () => subscriberApi.getStatus().then((r) => r.data as SubscriberStatusResponse),
  })

  const invalidateSubscriberState = () => {
    qc.invalidateQueries({ queryKey: ['subscriber-status'] })
    qc.invalidateQueries({ queryKey: ['my-dater-profile'] })
    qc.invalidateQueries({ queryKey: ['daters'] })
    qc.invalidateQueries({ queryKey: ['shipper-daters'] })
  }

  const startPurchase = useMutation({
    mutationFn: () => {
      if (!provider) throw new Error('Subscriptions are available only on iOS and Android.')
      return subscriberApi
        .startPurchase(provider, SUBSCRIPTION_PRODUCT_ID)
        .then((r) => r.data as StartSubscriptionPurchaseResponse)
    },
    onSuccess: (result) => {
      invalidateSubscriberState()
      refetch()
      Alert.alert(
        'Purchase intent created',
        result.nextAction || 'Complete the store purchase and confirm it with the backend.'
      )
    },
    onError: (e: any) => {
      Alert.alert('Error', e.response?.data?.message ?? e.message ?? 'Could not start subscription purchase')
    },
  })

  const startVerification = useMutation({
    mutationFn: () =>
      subscriberApi
        .startVerification()
        .then((r) => r.data as StartIdentityVerificationResponse),
    onSuccess: async (result) => {
      invalidateSubscriberState()
      refetch()
      const verificationUrl = result.identityVerification.verificationUrl
      if (verificationUrl) {
        await Linking.openURL(verificationUrl)
        return
      }
      Alert.alert('Verification started', result.nextAction)
    },
    onError: (e: any) => {
      Alert.alert('Error', e.response?.data?.message ?? 'Could not start identity verification')
    },
  })

  const copy = statusCopy(data?.state)
  const isActive = data?.state === 'ACTIVE'
  const canStartPurchase = data?.state === undefined || data.state === 'FREE'
  const canStartVerification = data?.state === 'COMPLETE_VERIFICATION'
  const canRefreshOnly =
    isActive ||
    data?.state === 'COMPLETE_PAYMENT' ||
    data?.state === 'AWAITING_PROVIDER_CONFIGURATION'

  const handlePrimary = () => {
    if (canStartPurchase) {
      startPurchase.mutate()
      return
    }
    if (canStartVerification) {
      startVerification.mutate()
      return
    }
    if (canRefreshOnly) {
      invalidateSubscriberState()
      refetch()
    }
  }

  const primaryLoading = startPurchase.isPending || startVerification.isPending || isFetching
  const primaryDisabled = isActive || data?.state === 'COMPLETE_PAYMENT' || !provider

  return (
    <Screen>
      <View style={styles.container}>
        <Text style={styles.title}>Verified Subscriber</Text>
        <Text style={styles.sub}>
          Subscriber status requires both store payment and identity verification.
        </Text>

        <Card style={styles.heroCard}>
          <View style={[styles.statusPill, isActive && styles.statusPillVerified]}>
            <Text style={[styles.statusText, isActive && styles.statusTextVerified]}>
              {copy.badge}
            </Text>
          </View>
          <Text style={styles.cardTitle}>{copy.title}</Text>
          <Text style={styles.cardBody}>{copy.body}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Backend state</Text>
            <Text style={styles.metaValue}>{data?.state?.replaceAll('_', ' ') ?? 'Loading'}</Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Product</Text>
            <Text style={styles.metaValue}>{SUBSCRIPTION_PRODUCT_ID}</Text>
          </View>

          {data?.purchase && (
            <>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Purchase provider</Text>
                <Text style={styles.metaValue}>{data.purchase.provider}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Purchase status</Text>
                <Text style={styles.metaValue}>{data.purchase.status.replaceAll('_', ' ')}</Text>
              </View>
              {data.purchase.currentPeriodEndsAt && (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Renews through</Text>
                  <Text style={styles.metaValue}>
                    {new Date(data.purchase.currentPeriodEndsAt).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </>
          )}

          {data?.identityVerification && (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Verification status</Text>
              <Text style={styles.metaValue}>
                {data.identityVerification.status.replaceAll('_', ' ')}
              </Text>
            </View>
          )}

          {data?.nextAction && (
            <View style={styles.notice}>
              <Text style={styles.noticeLabel}>Next action</Text>
              <Text style={styles.noticeText}>{data.nextAction}</Text>
            </View>
          )}

          {!provider && (
            <View style={styles.notice}>
              <Text style={styles.noticeLabel}>Native purchase required</Text>
              <Text style={styles.noticeText}>
                Apple/Google subscriptions are available from iOS or Android builds, not web.
              </Text>
            </View>
          )}

          <Button
            label={copy.cta}
            onPress={handlePrimary}
            loading={primaryLoading}
            disabled={primaryDisabled}
            style={styles.primaryButton}
          />
        </Card>

        <Card style={styles.infoCard}>
          <Text style={styles.infoTitle}>How subscription verification works</Text>
          <Text style={styles.infoItem}>1. Create a backend subscriber purchase intent.</Text>
          <Text style={styles.infoItem}>2. Complete and confirm the Apple/Google in-app purchase.</Text>
          <Text style={styles.infoItem}>3. Start Stripe Identity verification after payment is confirmed.</Text>
          <Text style={styles.infoItem}>4. Backend activates the verified subscriber entitlement after both pass.</Text>
        </Card>

        <Button
          label="Refresh Status"
          variant="ghost"
          onPress={() => {
            invalidateSubscriberState()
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
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  metaLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
  metaValue: { fontSize: 13, color: Colors.text, fontWeight: '800', textTransform: 'capitalize' },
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
