// app/(shipper)/[userId].tsx
import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Image,
  Modal, FlatList, TouchableOpacity, Alert
} from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useQuery, useMutation } from '@tanstack/react-query'
import { shipperBrowseApi, shipperBrowseApi as pb, suggestionApi, reportApi } from '../../services/api'
import { DaterProfileShipperDto } from '../../types'
import { Button, FlagChip, Card, Divider, Screen } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

export default function ShipperDaterDetail() {
  const { userId } = useLocalSearchParams<{ userId: string }>()
  const [proposeModal, setProposeModal] = useState(false)
  const [selectedPairId, setSelectedPairId] = useState<string | null>(null)
  const [note, setNote] = useState('')

  const { data: profile } = useQuery({
    queryKey: ['shipper-dater', userId],
    queryFn: () => shipperBrowseApi.getDater(userId).then((r) => r.data as DaterProfileShipperDto),
  })

  const { data: allDaters } = useQuery({
    queryKey: ['shipper-daters'],
    queryFn: () => shipperBrowseApi.listDaters().then((r) => r.data as DaterProfileShipperDto[]),
    enabled: proposeModal,
  })

  const propose = useMutation({
    mutationFn: () => suggestionApi.create(userId, selectedPairId!, note || undefined),
    onSuccess: () => {
      setProposeModal(false)
      Alert.alert('Proposal sent!', 'Both daters will be notified.')
      router.push('/(shipper)/history')
    },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to send'),
  })

  const report = useMutation({
    mutationFn: () =>
      reportApi.file({ reportedUserId: userId, category: 'INAPPROPRIATE_PROFILE' }),
    onSuccess: () => Alert.alert('Report filed', 'Thank you.'),
  })

  if (!profile) return null

  const otherDaters = (allDaters ?? []).filter((d) => d.userId !== userId)

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Photo */}
        {profile.photos[0] ? (
          <Image source={{ uri: profile.photos[0].url }} style={styles.hero} resizeMode="cover" />
        ) : (
          <View style={[styles.hero, styles.heroPlaceholder]}>
            <Text style={styles.heroInitial}>{profile.displayName[0]?.toUpperCase()}</Text>
          </View>
        )}

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile.displayName}</Text>
            {profile.verificationStatus === 'VERIFIED' && (
              <View style={styles.verifiedPill}>
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>
          {profile.location && <Text style={styles.location}>📍 {profile.location}</Text>}
        </View>

        {/* Shipper-only stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{profile.incomingFlagCount}</Text>
            <Text style={styles.statLabel}>Flags on them</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{profile.outgoingFlagCount}</Text>
            <Text style={styles.statLabel}>Flags they placed</Text>
          </View>
        </View>

        {/* Incoming flags (shipper-only signal) */}
        {profile.incomingFlags.length > 0 && (
          <Card>
            <Text style={styles.sectionLabel}>Community Taste Flags</Text>
            <View style={styles.flagRow}>
              {profile.incomingFlags.map((t) => (
                <FlagChip key={t.id} label={t.name} variant="shipper" />
              ))}
            </View>
          </Card>
        )}

        {/* Bio & details */}
        {profile.bio && (
          <Card>
            <Text style={styles.sectionLabel}>About</Text>
            <Text style={styles.bio}>{profile.bio}</Text>
          </Card>
        )}

        <Card>
          {[
            ['Seeking', profile.seeking],
            ['Goal', profile.relationshipGoal],
            ['Occupation', profile.occupation],
            ['Education', profile.education],
            ['Gender', profile.gender],
          ]
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <View key={k} style={styles.detailRow}>
                <Text style={styles.detailKey}>{k}</Text>
                <Text style={styles.detailVal}>{v}</Text>
              </View>
            ))}
        </Card>

        <Button
          label={`Propose an intro for ${profile.displayName}`}
          onPress={() => setProposeModal(true)}
          style={{ marginBottom: Spacing.md }}
        />

        <Divider />

        <Button
          label="Report Profile"
          variant="ghost"
          onPress={() => report.mutate()}
          small
          style={{ marginBottom: Spacing.xl }}
        />
      </ScrollView>

      {/* Propose modal: pick second dater */}
      <Modal visible={proposeModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Pair with…</Text>
            <TouchableOpacity onPress={() => setProposeModal(false)}>
              <Text style={styles.modalClose}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={otherDaters}
            keyExtractor={(d) => d.userId}
            contentContainerStyle={{ padding: Spacing.md }}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.pairItem,
                  selectedPairId === item.userId && styles.pairItemSelected,
                ]}
                onPress={() =>
                  setSelectedPairId((prev) => (prev === item.userId ? null : item.userId))
                }
              >
                <View style={styles.pairAvatar}>
                  <Text style={styles.pairAvatarText}>{item.displayName[0]?.toUpperCase()}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.pairName}>{item.displayName}</Text>
                  {item.location && <Text style={styles.pairSub}>{item.location}</Text>}
                </View>
                {selectedPairId === item.userId && (
                  <Text style={styles.pairCheck}>✓</Text>
                )}
              </TouchableOpacity>
            )}
          />

          {selectedPairId && (
            <View style={styles.modalFooter}>
              <Button
                label="Send Proposal"
                onPress={() => propose.mutate()}
                loading={propose.isPending}
              />
            </View>
          )}
        </View>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { paddingBottom: 60 },
  hero: { width: '100%', height: 320 },
  heroPlaceholder: {
    backgroundColor: Colors.shipperLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroInitial: { fontSize: 80, fontWeight: '800', color: Colors.shipperAccent },
  header: { padding: Spacing.lg, paddingBottom: Spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.sm },
  name: { fontSize: 26, fontWeight: '800', color: Colors.text },
  verifiedPill: {
    borderRadius: Radii.full,
    backgroundColor: '#E7F8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  verifiedText: { fontSize: 11, color: Colors.success, fontWeight: '800', textTransform: 'uppercase' },
  location: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.shipperLight,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    alignItems: 'center',
  },
  statNum: { fontSize: 28, fontWeight: '800', color: Colors.shipperAccent },
  statLabel: { fontSize: 12, color: Colors.shipperAccent, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8 },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap' },
  bio: { fontSize: 15, color: Colors.text, lineHeight: 23 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  detailKey: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  detailVal: { fontSize: 14, color: Colors.text, maxWidth: '60%', textAlign: 'right' },
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.lg, borderBottomWidth: 1, borderColor: Colors.borderLight,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.text },
  modalClose: { fontSize: 16, fontWeight: '600', color: Colors.error },
  pairItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: Spacing.md, borderRadius: Radii.lg,
    marginBottom: Spacing.sm, backgroundColor: Colors.surface,
    borderWidth: 2, borderColor: 'transparent',
  },
  pairItemSelected: { borderColor: Colors.shipperAccent, backgroundColor: Colors.shipperLight },
  pairAvatar: {
    width: 44, height: 44, borderRadius: Radii.full,
    backgroundColor: Colors.shipperLight, alignItems: 'center',
    justifyContent: 'center', marginRight: Spacing.md,
  },
  pairAvatarText: { fontSize: 18, fontWeight: '700', color: Colors.shipperAccent },
  pairName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  pairSub: { fontSize: 13, color: Colors.textSecondary },
  pairCheck: { fontSize: 22, color: Colors.shipperAccent, fontWeight: '700' },
  modalFooter: { padding: Spacing.lg, borderTopWidth: 1, borderColor: Colors.borderLight },
})
