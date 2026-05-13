// app/(dater)/proposals.tsx
import { View, Text, FlatList, StyleSheet, Alert, RefreshControl } from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { suggestionApi } from '../../services/api'
import { SuggestionDto } from '../../types'
import { Card, Button, ProfileCard, EmptyState, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

function ProposalCard({ item, onRespond }: { item: SuggestionDto; onRespond: (id: string, r: 'ACCEPTED' | 'REJECTED') => void }) {
  const isPending = item.status === 'PENDING' && !item.myResponse
  const myResponse = item.myResponse

  return (
    <Card>
      <Text style={styles.shipperName}>From {item.shipperName}</Text>
      {item.note && <Text style={styles.note}>"{item.note}"</Text>}

      <Text style={styles.pairLabel}>Your potential match</Text>
      <ProfileCard
        displayName={item.daterA.displayName}
        bio={item.daterA.bio}
        photos={item.daterA.photos}
      />
      <ProfileCard
        displayName={item.daterB.displayName}
        bio={item.daterB.bio}
        photos={item.daterB.photos}
      />

      {myResponse ? (
        <View style={[styles.statusBadge, { backgroundColor: myResponse === 'ACCEPTED' ? '#E8F8EF' : '#FEE8E8' }]}>
          <Text style={{ color: myResponse === 'ACCEPTED' ? Colors.success : Colors.error, fontWeight: '700' }}>
            You {myResponse === 'ACCEPTED' ? 'accepted' : 'declined'} this proposal
          </Text>
        </View>
      ) : item.status !== 'PENDING' ? (
        <View style={styles.statusBadge}>
          <Text style={{ color: Colors.textMuted }}>{item.status}</Text>
        </View>
      ) : (
        <View style={styles.actions}>
          <Button
            label="Accept"
            onPress={() => onRespond(item.id, 'ACCEPTED')}
            style={{ flex: 1, marginRight: Spacing.sm }}
          />
          <Button
            label="Decline"
            variant="secondary"
            onPress={() => onRespond(item.id, 'REJECTED')}
            style={{ flex: 1 }}
          />
        </View>
      )}
    </Card>
  )
}

export default function Proposals() {
  const qc = useQueryClient()

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['proposals'],
    queryFn: () => suggestionApi.listReceived().then((r) => r.data as SuggestionDto[]),
  })

  const respond = useMutation({
    mutationFn: ({ id, response }: { id: string; response: 'ACCEPTED' | 'REJECTED' }) =>
      suggestionApi.respond(id, response),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['proposals'] })
      qc.invalidateQueries({ queryKey: ['matches'] })
    },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed to respond'),
  })

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />}
        ListHeaderComponent={<Text style={styles.title}>Proposals</Text>}
        ListEmptyComponent={!isLoading ? <EmptyState message="No proposals yet" sub="A shipper will send you one soon" /> : null}
        renderItem={({ item }) => (
          <ProposalCard
            item={item}
            onRespond={(id, response) => respond.mutate({ id, response })}
          />
        )}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  shipperName: { fontSize: 13, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  note: { fontSize: 15, color: Colors.textSecondary, fontStyle: 'italic', marginBottom: Spacing.md },
  pairLabel: { fontSize: 12, fontWeight: '600', color: Colors.textMuted, marginBottom: Spacing.sm, textTransform: 'uppercase' },
  actions: { flexDirection: 'row', marginTop: Spacing.sm },
  statusBadge: { marginTop: Spacing.sm, padding: Spacing.sm, borderRadius: 8, alignItems: 'center' },
})
