// app/(shipper)/propose.tsx
import { useState } from 'react'
import {
  View, Text, StyleSheet, ScrollView,
  FlatList, TouchableOpacity, TextInput, Alert
} from 'react-native'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { shipperBrowseApi, suggestionApi } from '../../services/api'
import { DaterProfileShipperDto } from '../../types'
import { Button, Screen, FlagChip } from '../../components/ui'
import { Colors, Spacing, Radii, Shadow } from '../../constants/theme'

function SelectableDaterCard({
  item,
  selected,
  onToggle,
  slot,
}: {
  item: DaterProfileShipperDto
  selected: boolean
  onToggle: () => void
  slot: 'A' | 'B' | null
}) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      style={[styles.daterCard, selected && styles.daterCardSelected]}
      activeOpacity={0.8}
    >
      <View style={styles.daterAvatar}>
        <Text style={styles.daterAvatarText}>{item.displayName[0]?.toUpperCase()}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.daterName}>{item.displayName}</Text>
        <Text style={styles.daterSub} numberOfLines={1}>
          {item.seeking ? `Seeking ${item.seeking}` : item.location ?? ''}
        </Text>
        <View style={styles.daterFlags}>
          {item.incomingFlags.slice(0, 3).map((t) => (
            <FlagChip key={t.id} label={t.name} variant="shipper" />
          ))}
        </View>
      </View>
      {selected && (
        <View style={styles.slotBadge}>
          <Text style={styles.slotBadgeText}>{slot}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

export default function Propose() {
  const [selectedA, setSelectedA] = useState<string | null>(null)
  const [selectedB, setSelectedB] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const qc = useQueryClient()

  const { data: daters } = useQuery({
    queryKey: ['shipper-daters'],
    queryFn: () => shipperBrowseApi.listDaters().then((r) => r.data as DaterProfileShipperDto[]),
  })

  const propose = useMutation({
    mutationFn: () => suggestionApi.create(selectedA!, selectedB!, note || undefined),
    onSuccess: () => {
      setSelectedA(null)
      setSelectedB(null)
      setNote('')
      qc.invalidateQueries({ queryKey: ['shipper-history'] })
      Alert.alert('Proposal sent! 🎉', 'Both daters will receive your introduction.')
    },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Could not send proposal'),
  })

  const handleToggle = (id: string) => {
    if (selectedA === id) { setSelectedA(null); return }
    if (selectedB === id) { setSelectedB(null); return }
    if (!selectedA) { setSelectedA(id); return }
    if (!selectedB) { setSelectedB(id); return }
    // Both slots full — swap B
    setSelectedB(id)
  }

  const daterA = daters?.find((d) => d.userId === selectedA)
  const daterB = daters?.find((d) => d.userId === selectedB)
  const canPropose = Boolean(selectedA && selectedB && selectedA !== selectedB)

  const sorted = [...(daters ?? [])].sort((a, b) => b.incomingFlagCount - a.incomingFlagCount)

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.container} stickyHeaderIndices={[0]}>
        {/* Sticky proposal builder */}
        <View style={styles.builder}>
          <Text style={styles.builderTitle}>New Proposal</Text>

          <View style={styles.pairPreview}>
            <View style={[styles.pairSlot, selectedA ? styles.pairSlotFilled : undefined]}>
              <Text style={styles.pairSlotLabel}>Person A</Text>
              <Text style={styles.pairSlotName} numberOfLines={1}>
                {daterA?.displayName ?? 'Select below'}
              </Text>
            </View>
            <Text style={styles.pairArrow}>💝</Text>
            <View style={[styles.pairSlot, selectedB ? styles.pairSlotFilled : undefined]}>
              <Text style={styles.pairSlotLabel}>Person B</Text>
              <Text style={styles.pairSlotName} numberOfLines={1}>
                {daterB?.displayName ?? 'Select below'}
              </Text>
            </View>
          </View>

          {canPropose && (
            <>
              <TextInput
                style={styles.noteInput}
                placeholder="Add a personal note for both daters... (optional)"
                placeholderTextColor={Colors.textMuted}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={2}
                maxLength={500}
              />
              <Button
                label="Send Proposal"
                onPress={() => propose.mutate()}
                loading={propose.isPending}
              />
            </>
          )}
        </View>

        <Text style={styles.listTitle}>
          {canPropose ? 'Swap a selection' : 'Select two daters'}
        </Text>

        {sorted.map((item) => {
          const slot =
            item.userId === selectedA ? 'A' : item.userId === selectedB ? 'B' : null
          return (
            <SelectableDaterCard
              key={item.userId}
              item={item}
              selected={!!slot}
              slot={slot}
              onToggle={() => handleToggle(item.userId)}
            />
          )
        })}
      </ScrollView>
    </Screen>
  )
}

const styles = StyleSheet.create({
  container: { padding: Spacing.md, paddingBottom: 60 },
  builder: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  builderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  pairPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  pairSlot: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    padding: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  pairSlotFilled: {
    borderStyle: 'solid',
    borderColor: Colors.shipperAccent,
    backgroundColor: Colors.shipperLight,
  },
  pairSlotLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pairSlotName: { fontSize: 14, fontWeight: '700', color: Colors.text, marginTop: 2 },
  pairArrow: { fontSize: 24 },
  noteInput: {
    backgroundColor: Colors.background,
    borderRadius: Radii.md,
    padding: Spacing.md,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  listTitle: {
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontSize: 12,
  },
  daterCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
    ...Shadow.sm,
  },
  daterCardSelected: {
    borderColor: Colors.shipperAccent,
    backgroundColor: Colors.shipperLight,
  },
  daterAvatar: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    backgroundColor: Colors.shipperLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  daterAvatarText: { fontSize: 18, fontWeight: '800', color: Colors.shipperAccent },
  daterName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  daterSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2, marginBottom: 6 },
  daterFlags: { flexDirection: 'row', flexWrap: 'wrap' },
  slotBadge: {
    width: 28,
    height: 28,
    borderRadius: Radii.full,
    backgroundColor: Colors.shipperAccent,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: Spacing.sm,
  },
  slotBadgeText: { color: '#fff', fontWeight: '800', fontSize: 14 },
})
