// app/(admin)/reports.tsx
import { useState } from 'react'
import {
  View, Text, FlatList, StyleSheet, RefreshControl,
  Modal, TouchableOpacity, TextInput, Alert
} from 'react-native'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminApi } from '../../services/api'
import { ReportDto } from '../../types'
import { Card, Button, Screen } from '../../components/ui'
import { Colors, Spacing, Radii } from '../../constants/theme'

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  OPEN:      { bg: '#FFF7E6', text: '#B7791F' },
  RESOLVED:  { bg: '#E8F8EF', text: '#276749' },
  DISMISSED: { bg: '#EEE',    text: '#666' },
}

function ReportCard({ item, onResolve }: { item: ReportDto; onResolve: (r: ReportDto) => void }) {
  const sc = STATUS_COLORS[item.status] ?? { bg: '#EEE', text: '#555' }
  return (
    <Card>
      <View style={styles.cardHeader}>
        <Text style={styles.category}>{item.category}</Text>
        <View style={[styles.badge, { backgroundColor: sc.bg }]}>
          <Text style={[styles.badgeText, { color: sc.text }]}>{item.status}</Text>
        </View>
      </View>

      <Text style={styles.ids}>
        Reporter: {item.reporterId.slice(0, 8)}… → Reported: {item.reportedId.slice(0, 8)}…
      </Text>

      {item.description && (
        <Text style={styles.description}>{item.description}</Text>
      )}

      {item.internalNotes && (
        <View style={styles.notesBox}>
          <Text style={styles.notesLabel}>Admin Notes</Text>
          <Text style={styles.notes}>{item.internalNotes}</Text>
        </View>
      )}

      <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>

      {item.status === 'OPEN' && (
        <Button
          label="Review & Resolve"
          onPress={() => onResolve(item)}
          style={{ marginTop: Spacing.sm }}
          small
        />
      )}
    </Card>
  )
}

export default function AdminReports() {
  const qc = useQueryClient()
  const [selectedReport, setSelectedReport] = useState<ReportDto | null>(null)
  const [notes, setNotes] = useState('')

  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: () => adminApi.listReports().then((r) => r.data as ReportDto[]),
  })

  const resolve = useMutation({
    mutationFn: (resolution: string) =>
      adminApi.resolveReport(selectedReport!.id, resolution, notes),
    onSuccess: () => {
      setSelectedReport(null)
      setNotes('')
      qc.invalidateQueries({ queryKey: ['admin-reports'] })
    },
    onError: (e: any) => Alert.alert('Error', e.response?.data?.message ?? 'Failed'),
  })

  return (
    <Screen>
      <FlatList
        data={data}
        keyExtractor={(r) => r.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={Colors.error} />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Report Queue</Text>
            <Text style={styles.sub}>
              {data?.filter((r) => r.status === 'OPEN').length ?? 0} open
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ReportCard item={item} onResolve={setSelectedReport} />
        )}
      />

      {/* Resolve modal */}
      <Modal visible={!!selectedReport} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Resolve Report</Text>
          <Text style={styles.modalSub}>{selectedReport?.category}</Text>
          {selectedReport?.description && (
            <Text style={styles.modalDesc}>{selectedReport.description}</Text>
          )}

          <TextInput
            style={styles.notesInput}
            placeholder="Internal notes (optional)"
            placeholderTextColor={Colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={4}
          />

          <Button
            label="Mark Resolved"
            onPress={() => resolve.mutate('RESOLVED')}
            loading={resolve.isPending}
            style={{ marginBottom: Spacing.sm }}
          />
          <Button
            label="Dismiss"
            variant="secondary"
            onPress={() => resolve.mutate('DISMISSED')}
          />
          <Button
            label="Cancel"
            variant="ghost"
            onPress={() => setSelectedReport(null)}
            style={{ marginTop: Spacing.sm }}
          />
        </View>
      </Modal>
    </Screen>
  )
}

const styles = StyleSheet.create({
  list: { padding: Spacing.md },
  header: { marginBottom: Spacing.md },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  sub: { fontSize: 14, color: Colors.error, fontWeight: '600' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  category: { fontSize: 15, fontWeight: '700', color: Colors.text, flex: 1 },
  badge: { borderRadius: Radii.full, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  ids: { fontSize: 12, color: Colors.textMuted, marginBottom: 6, fontFamily: 'monospace' },
  description: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  notesBox: { backgroundColor: Colors.background, borderRadius: Radii.sm, padding: Spacing.sm, marginTop: Spacing.sm },
  notesLabel: { fontSize: 11, fontWeight: '700', color: Colors.textMuted, textTransform: 'uppercase' },
  notes: { fontSize: 14, color: Colors.text, marginTop: 3 },
  date: { fontSize: 12, color: Colors.textMuted, marginTop: Spacing.sm },
  modal: { flex: 1, padding: Spacing.xl, backgroundColor: Colors.background },
  modalTitle: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  modalSub: { fontSize: 15, color: Colors.textSecondary, marginBottom: Spacing.sm },
  modalDesc: { fontSize: 15, color: Colors.text, marginBottom: Spacing.md, lineHeight: 22 },
  notesInput: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.md,
    padding: Spacing.md,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    minHeight: 100,
    textAlignVertical: 'top',
  },
})
