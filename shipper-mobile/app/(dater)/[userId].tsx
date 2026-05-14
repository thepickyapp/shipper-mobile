// app/(dater)/[userId].tsx
import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Modal, FlatList
} from 'react-native'
import { useLocalSearchParams, router } from 'expo-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { browseApi, flagApi, reportApi } from '../../services/api'
import { DaterProfileDto, FlagDto, FlagPlacementResponse } from '../../types'
import { Button, FlagChip, Card, Divider, Screen } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

export default function DaterDetail() {
  const { userId } = useLocalSearchParams<{ userId: string }>()
  const qc = useQueryClient()
  const [flagModalVisible, setFlagModalVisible] = useState(false)

  const { data: profile } = useQuery({
    queryKey: ['dater', userId],
    queryFn: () => browseApi.getDater(userId).then((r) => r.data as DaterProfileDto),
  })

  const { data: dictionary } = useQuery({
    queryKey: ['flag-dictionary'],
    queryFn: () => flagApi.getDictionary().then((r) => r.data as FlagDto[]),
    enabled: flagModalVisible,
  })

  const { data: outgoing } = useQuery({
    queryKey: ['my-flags'],
    queryFn: () => flagApi.getMyOutgoing().then((r) => r.data as FlagPlacementResponse[]),
  })

  const { data: bank } = useQuery({
    queryKey: ['flag-bank'],
    queryFn: () => flagApi.getBankStatus().then((r) => r.data),
  })

  const flagsOnThisUser = outgoing?.filter((t) => t.toUserId === userId) ?? []

  const placeMutation = useMutation({
    mutationFn: (flagId: string) => flagApi.placeFlag(userId, flagId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-flags'] })
      qc.invalidateQueries({ queryKey: ['flag-bank'] })
    },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to flag'),
  })

  const removeMutation = useMutation({
    mutationFn: (flagId: string) => flagApi.removeFlag(userId, flagId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-flags'] })
      qc.invalidateQueries({ queryKey: ['flag-bank'] })
    },
  })

  const reportMutation = useMutation({
    mutationFn: () =>
      reportApi.file({ reportedUserId: userId, category: 'INAPPROPRIATE_PROFILE', description: '' }),
    onSuccess: () => Alert.alert('Report filed', 'Thank you for keeping Shipper safe.'),
  })

  if (!profile) return null

  const hasFlagged = (flagId: string) => flagsOnThisUser.some((t) => t.flag.id === flagId)

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Photos */}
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

        {/* Bio */}
        {profile.bio && (
          <Card>
            <Text style={styles.bioLabel}>About</Text>
            <Text style={styles.bio}>{profile.bio}</Text>
          </Card>
        )}

        {/* Details */}
        <Card>
          {[
            ['Looking for', profile.seeking],
            ['Goal', profile.relationshipGoal],
            ['Occupation', profile.occupation],
            ['Education', profile.education],
          ]
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <View key={k} style={styles.detailRow}>
                <Text style={styles.detailKey}>{k}</Text>
                <Text style={styles.detailVal}>{v}</Text>
              </View>
            ))}
        </Card>

        {/* Taste flags */}
        <View style={styles.flagSection}>
          <View style={styles.flagHeader}>
            <Text style={styles.flagTitle}>Your Taste Flags</Text>
            {bank && (
              <Text style={styles.bankText}>
                {bank.remaining}/{bank.max} left
              </Text>
            )}
          </View>

          <View style={styles.flagRow}>
            {flagsOnThisUser.map((t) => (
              <FlagChip
                key={t.id}
                label={t.flag.name}
                onRemove={() => removeMutation.mutate(t.flag.id)}
              />
            ))}
            <TouchableOpacity
              onPress={() => setFlagModalVisible(true)}
              style={styles.addFlagBtn}
            >
              <Text style={styles.addFlagText}>+ Add flag</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Divider />

        <Button
          label="Report Profile"
          variant="ghost"
          onPress={() => reportMutation.mutate()}
          style={{ marginBottom: Spacing.xl }}
          small
        />
      </ScrollView>

      {/* Flag selector modal */}
      <Modal visible={flagModalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Taste Flag</Text>
            <TouchableOpacity onPress={() => setFlagModalVisible(false)}>
              <Text style={styles.modalClose}>Done</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={dictionary ?? []}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.modalList}
            renderItem={({ item }) => {
              const placed = hasFlagged(item.id)
              return (
                <TouchableOpacity
                  style={[styles.dictItem, placed && styles.dictItemPlaced]}
                  onPress={() => {
                    if (placed) {
                      removeMutation.mutate(item.id)
                    } else {
                      placeMutation.mutate(item.id)
                    }
                  }}
                >
                  <Text style={[styles.dictItemText, placed && { color: Colors.primary }]}>
                    {item.name}
                  </Text>
                  {item.category && (
                    <Text style={styles.dictItemCat}>{item.category}</Text>
                  )}
                  {placed && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              )
            }}
          />
        </View>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { paddingBottom: 60 },
  hero: { width: '100%', height: 360 },
  heroPlaceholder: { backgroundColor: Colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  heroInitial: { fontSize: 80, fontWeight: '800', color: Colors.primary },
  header: { padding: Spacing.lg, paddingBottom: Spacing.md },
  nameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.sm },
  name: { fontSize: 28, fontWeight: '800', color: Colors.text },
  verifiedPill: {
    borderRadius: Radii.full,
    backgroundColor: '#E7F8EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  verifiedText: { fontSize: 11, color: Colors.success, fontWeight: '800', textTransform: 'uppercase' },
  location: { fontSize: 15, color: Colors.textSecondary, marginTop: 4 },
  bioLabel: { fontSize: 12, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6 },
  bio: { fontSize: 16, color: Colors.text, lineHeight: 24 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  detailKey: { fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  detailVal: { fontSize: 14, color: Colors.text, maxWidth: '60%', textAlign: 'right' },
  flagSection: { paddingHorizontal: Spacing.md, marginBottom: Spacing.md },
  flagHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  flagTitle: { fontSize: 16, fontWeight: '700', color: Colors.text },
  bankText: { fontSize: 13, color: Colors.textMuted },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  addFlagBtn: {
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 1,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primaryLight,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  addFlagText: { fontSize: 13, color: Colors.primaryLight, fontWeight: '600' },
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, borderBottomWidth: 1, borderColor: Colors.borderLight },
  modalTitle: { fontSize: 20, fontWeight: '800', color: Colors.text },
  modalClose: { fontSize: 16, fontWeight: '600', color: Colors.primary },
  modalList: { padding: Spacing.md },
  dictItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.md, borderBottomWidth: 1, borderColor: Colors.borderLight },
  dictItemPlaced: { opacity: 0.8 },
  dictItemText: { fontSize: 16, color: Colors.text, fontWeight: '500', flex: 1 },
  dictItemCat: { fontSize: 12, color: Colors.textMuted, marginRight: Spacing.sm },
  checkmark: { fontSize: 18, color: Colors.primary },
})
