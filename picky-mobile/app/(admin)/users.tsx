// app/(admin)/users.tsx
import { useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, RefreshControl,
  Modal, TouchableOpacity, Alert, TextInput
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { AdminUserDto } from '../../types'
import { Card, Button, Screen } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

const STATUS_COLOR: Record<string, string> = {
  ACTIVE:    Colors.success,
  SUSPENDED: Colors.warning,
  BANNED:    Colors.error,
}

function UserCard({
  item,
  onAction,
}: {
  item: AdminUserDto
  onAction: (user: AdminUserDto) => void
}) {
  return (
    <Card>
      <View style={styles.userHeader}>
        <View>
          <Text style={styles.email}>{item.email}</Text>
          <Text style={styles.roles}>{item.roles.join(', ')}</Text>
        </View>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLOR[item.status] ?? '#999' }]} />
      </View>
      <Text style={[styles.status, { color: STATUS_COLOR[item.status] }]}>{item.status}</Text>
      {item.suspendedUntil && (
        <Text style={styles.until}>
          Until: {new Date(item.suspendedUntil).toLocaleDateString()}
        </Text>
      )}
      <Text style={styles.id}>{item.id}</Text>
      <Button
        label="Moderate"
        variant="secondary"
        onPress={() => onAction(item)}
        small
        style={{ marginTop: Spacing.sm }}
      />
    </Card>
  )
}

export default function AdminUsers() {
  const qc = useQueryClient()
  const [selected, setSelected] = useState<AdminUserDto | null>(null)
  const [suspendUntil, setSuspendUntil] = useState('')

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminApi.listUsers().then((r) => r.data as AdminUserDto[]),
  })

  const invalidate = () => qc.invalidateQueries({ queryKey: ['admin-users'] })

  const suspend = useMutation({
    mutationFn: () =>
      adminApi.suspend(selected!.id, suspendUntil ? new Date(suspendUntil).toISOString() : undefined),
    onSuccess: () => { setSelected(null); setSuspendUntil(''); invalidate() },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed'),
  })

  const ban = useMutation({
    mutationFn: () => adminApi.ban(selected!.id),
    onSuccess: () => { setSelected(null); invalidate() },
  })

  const lift = useMutation({
    mutationFn: () => adminApi.liftRestriction(selected!.id),
    onSuccess: () => { setSelected(null); invalidate() },
  })

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(u) => u.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.error} />
        }
        ListHeaderComponent={<Text style={styles.title}>Users</Text>}
        renderItem={({ item }) => (
          <UserCard item={item} onAction={setSelected} />
        )}
      />

      <Modal visible={!!selected} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Moderate User</Text>
          {selected && (
            <>
              <Text style={styles.modalEmail}>{selected.email}</Text>
              <Text style={[styles.modalStatus, { color: STATUS_COLOR[selected.status] }]}>
                {selected.status}
              </Text>

              {selected.status === 'ACTIVE' && (
                <>
                  <TextInput
                    style={styles.dateInput}
                    placeholder="Suspend until (YYYY-MM-DD) — blank = indefinite"
                    placeholderTextColor={Colors.textMuted}
                    value={suspendUntil}
                    onChangeText={setSuspendUntil}
                  />
                  <Button
                    label="Suspend"
                    variant="secondary"
                    onPress={() => suspend.mutate()}
                    loading={suspend.isPending}
                    style={{ marginBottom: Spacing.sm }}
                  />
                  <Button
                    label="Ban Permanently"
                    variant="danger"
                    onPress={() =>
                      Alert.alert('Ban user?', 'This cannot be auto-reversed.', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Ban', style: 'destructive', onPress: () => ban.mutate() },
                      ])
                    }
                    style={{ marginBottom: Spacing.sm }}
                  />
                </>
              )}

              {(selected.status === 'SUSPENDED' || selected.status === 'BANNED') && (
                <Button
                  label="Lift Restriction → Active"
                  onPress={() => lift.mutate()}
                  loading={lift.isPending}
                  style={{ marginBottom: Spacing.sm }}
                />
              )}

              <Button
                label="Cancel"
                variant="ghost"
                onPress={() => setSelected(null)}
              />
            </>
          )}
        </View>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  userHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  email: { fontSize: 15, fontWeight: '700', color: Colors.text },
  roles: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  statusDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  status: { fontSize: 13, fontWeight: '700', marginTop: 4 },
  until: { fontSize: 12, color: Colors.textMuted },
  id: { fontSize: 10, color: Colors.textMuted, fontFamily: 'monospace', marginTop: 4 },
  modal: { flex: 1, padding: Spacing.xl, backgroundColor: Colors.background },
  modalTitle: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  modalEmail: { fontSize: 17, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  modalStatus: { fontSize: 15, fontWeight: '700', marginBottom: Spacing.xl },
  dateInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
})
