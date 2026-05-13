// app/(shipper)/history.tsx
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native'
import { useQuery } from '@tanstack/react-query'
import { suggestionApi } from '../../services/api'
import { SuggestionDto } from '../../types'
import { Card, Screen, EmptyState } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  PENDING:  { bg: '#FFF7E6', text: '#B7791F' },
  MATCHED:  { bg: '#E8F8EF', text: '#276749' },
  REJECTED: { bg: '#FEE8E8', text: '#C53030' },
}

function HistoryCard({ item }: { item: SuggestionDto }) {
  const sc = STATUS_COLORS[item.status] ?? { bg: '#EEE', text: '#555' }
  return (
    <Card>
      <View style={styles.cardHeader}>
        <Text style={styles.pair}>
          {item.daterA.displayName} × {item.daterB.displayName}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.statusText, { color: sc.text }]}>{item.status}</Text>
        </View>
      </View>
      {item.note && <Text style={styles.note}>"{item.note}"</Text>}

      <View style={styles.responsesRow}>
        <View style={styles.responseItem}>
          <Text style={styles.respLabel}>{item.daterA.displayName}</Text>
          <Text style={[
            styles.respValue,
            item.responseA === 'ACCEPTED' && { color: Colors.success },
            item.responseA === 'REJECTED' && { color: Colors.error },
          ]}>
            {item.responseA ?? 'Pending'}
          </Text>
        </View>
        <View style={styles.responseItem}>
          <Text style={styles.respLabel}>{item.daterB.displayName}</Text>
          <Text style={[
            styles.respValue,
            item.responseB === 'ACCEPTED' && { color: Colors.success },
            item.responseB === 'REJECTED' && { color: Colors.error },
          ]}>
            {item.responseB ?? 'Pending'}
          </Text>
        </View>
      </View>

      <Text style={styles.date}>
        {new Date(item.createdAt).toLocaleDateString()}
      </Text>
    </Card>
  )
}

export default function History() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['shipper-history'],
    queryFn: () => suggestionApi.listSent().then((r) => r.data as SuggestionDto[]),
  })

  const sorted = [...(data ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  return (
    <Screen>
      <FlatList
        data={sorted}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.shipperAccent} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Proposal History</Text>
            <View style={styles.legend}>
              {Object.entries(STATUS_COLORS).map(([status, { bg, text }]) => (
                <View key={status} style={[styles.legendBadge, { backgroundColor: bg }]}>
                  <Text style={[styles.legendText, { color: text }]}>{status}</Text>
                </View>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState message="No proposals yet" sub="Go to Propose to start introducing people" />
          ) : null
        }
        renderItem={({ item }) => <HistoryCard item={item} />}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  header: { marginBottom: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  legend: { flexDirection: 'row', gap: Spacing.sm },
  legendBadge: { borderRadius: Radii.full, paddingHorizontal: 10, paddingVertical: 3 },
  legendText: { fontSize: 11, fontWeight: '700' },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: Spacing.xs,
  },
  pair: { fontSize: 16, fontWeight: '700', color: Colors.text, flex: 1 },
  statusBadge: { borderRadius: Radii.full, paddingHorizontal: 10, paddingVertical: 3, marginLeft: Spacing.sm },
  statusText: { fontSize: 12, fontWeight: '700' },
  note: { fontSize: 14, color: Colors.textSecondary, fontStyle: 'italic', marginBottom: Spacing.sm },
  responsesRow: { flexDirection: 'row', gap: Spacing.lg, marginTop: Spacing.sm },
  responseItem: {},
  respLabel: { fontSize: 12, color: Colors.textMuted, fontWeight: '600' },
  respValue: { fontSize: 14, fontWeight: '700', color: Colors.text },
  date: { fontSize: 12, color: Colors.textMuted, marginTop: Spacing.sm },
})
