// app/(dater)/browse.tsx
import { View, FlatList, StyleSheet, Text, RefreshControl } from 'react-native'
import { router } from 'expo-router'
import { useQuery } from '@tanstack/react-query'
import { browseApi } from '../../services/api'
import { DaterProfileDto } from '../../types'
import { ProfileCard, EmptyState, Screen } from '../../components/ui'
import { Colors, Spacing } from '../../constants/theme'

export default function Browse() {
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['daters'],
    queryFn: () => browseApi.listDaters().then((r) => r.data as DaterProfileDto[]),
  })

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(item) => item.userId}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.primary} />
        }
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.header}>Discover People</Text>
        }
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState message="No daters yet" sub="Check back soon" />
          ) : null
        }
        renderItem={({ item }) => (
          <ProfileCard
            displayName={item.displayName}
            bio={item.bio}
            photos={item.photos}
            badge={item.verificationStatus === 'VERIFIED' ? 'Verified' : undefined}
            badgeColor={Colors.success}
            onPress={() => router.push(`/(dater)/${item.userId}`)}
          />
        )}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  header: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
})
