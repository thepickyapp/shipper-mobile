// app/(dater)/matches.tsx
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native'
import { router } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { matchApi } from '../../services/api'
import { MatchDto } from '../../types'
import { ProfileCard, EmptyState, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function Matches() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['matches'],
    queryFn: () => matchApi.listMatches().then((r) => r.data as MatchDto[]),
  })

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />}
        ListHeaderComponent={<Text style={styles.title}>Your Matches</Text>}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              message="No matches yet"
              sub="Accept a proposal from your inbox to start chatting"
            />
          ) : null
        }
        renderItem={({ item }) => (
          <ProfileCard
            displayName={item.otherDater.displayName}
            bio={item.otherDater.bio}
            photos={item.otherDater.photos}
            badge="Chat"
            badgeColor={Colors.success}
            onPress={() => router.push(`/chat/${item.id}`)}
          />
        )}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
})
