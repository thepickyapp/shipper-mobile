// app/(shipper)/browse.tsx
import { useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, RefreshControl,
  TouchableOpacity, TextInput
} from 'react-native'
import { router } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { shipperBrowseApi } from '../../services/api'
import { DaterProfileShipperDto } from '../../types'
import { Card, Screen, FlagChip, EmptyState } from '../../components/ui'
import { Colors, Spacing, Radii, Shadow } from '../../constants/theme'

function DaterShipperCard({
  item,
  onPress,
}: {
  item: DaterProfileShipperDto
  onPress: () => void
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={styles.card}>
        {/* Header row */}
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.displayName[0]?.toUpperCase()}</Text>
          </View>
          <View style={styles.cardInfo}>
            <View style={styles.cardNameRow}>
              <Text style={styles.cardName}>{item.displayName}</Text>
              {item.verificationStatus === 'VERIFIED' && (
                <View style={styles.verifiedPill}>
                  <Text style={styles.verifiedText}>Verified</Text>
                </View>
              )}
            </View>
            {item.location && <Text style={styles.cardSub}>{item.location}</Text>}
          </View>
          {/* Flag score pill */}
          <View style={styles.scorePill}>
            <Text style={styles.scoreNum}>{item.incomingFlagCount}</Text>
            <Text style={styles.scoreLabel}>flags</Text>
          </View>
        </View>

        {/* Bio */}
        {item.bio && (
          <Text style={styles.cardBio} numberOfLines={2}>{item.bio}</Text>
        )}

        {/* Incoming flags (shipper-only) */}
        {item.incomingFlags.length > 0 && (
          <View style={styles.flagRow}>
            {item.incomingFlags.slice(0, 5).map((t) => (
              <FlagChip key={t.id} label={t.name} variant="shipper" />
            ))}
            {item.incomingFlags.length > 5 && (
              <Text style={styles.flagMore}>+{item.incomingFlags.length - 5}</Text>
            )}
          </View>
        )}

        {/* Quick stats */}
        <View style={styles.statsRow}>
          <Text style={styles.stat}>{item.seeking ? `Seeking: ${item.seeking}` : ''}</Text>
          <Text style={styles.stat}>{item.relationshipGoal ?? ''}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function ShipperBrowse() {
  const [search, setSearch] = useState('')

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['shipper-daters'],
    queryFn: () => shipperBrowseApi.listDaters().then((r) => r.data as DaterProfileShipperDto[]),
  })

  // Sort by incoming flag count descending (interest signal for shipper)
  const sorted = [...(data ?? [])]
    .sort((a, b) => b.incomingFlagCount - a.incomingFlagCount)
    .filter((d) =>
      !search || d.displayName.toLowerCase().includes(search.toLowerCase())
    )

  return (
    <Screen>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.userId}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.shipperAccent} />
        }
        ListHeaderComponent={
          <View>
            <Text style={styles.title}>Browse Daters</Text>
            <TextInput
              style={styles.search}
              placeholder="Search by name..."
              placeholderTextColor={Colors.textMuted}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        }
        ListEmptyComponent={
          !isLoading ? <EmptyState message="No daters yet" sub="They'll show up once they complete their profiles" /> : null
        }
        renderItem={({ item }) => (
          <DaterShipperCard
            item={item}
            onPress={() => router.push(`/(shipper)/${item.userId}`)}
          />
        )}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  search: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: Radii.full,
    backgroundColor: Colors.shipperLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.shipperAccent,
  },
  cardInfo: { flex: 1 },
  cardNameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.xs },
  cardName: { fontSize: 17, fontWeight: '700', color: Colors.text },
  verifiedPill: {
    borderRadius: Radii.full,
    backgroundColor: '#E7F8EF',
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  verifiedText: { fontSize: 9, color: Colors.success, fontWeight: '800', textTransform: 'uppercase' },
  cardSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 2 },
  scorePill: {
    alignItems: 'center',
    backgroundColor: Colors.shipperLight,
    borderRadius: Radii.md,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  scoreNum: { fontSize: 18, fontWeight: '800', color: Colors.shipperAccent },
  scoreLabel: { fontSize: 10, color: Colors.shipperAccent, textTransform: 'uppercase' },
  cardBio: { fontSize: 14, color: Colors.textSecondary, lineHeight: 20, marginBottom: Spacing.sm },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.sm },
  flagMore: { fontSize: 13, color: Colors.textMuted, alignSelf: 'center', marginLeft: 4 },
  statsRow: { flexDirection: 'row', gap: Spacing.md },
  stat: { fontSize: 12, color: Colors.textMuted },
})
