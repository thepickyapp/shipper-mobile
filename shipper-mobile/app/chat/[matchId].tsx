// app/chat/[matchId].tsx
import { useState, useRef, useEffect } from 'react'
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform
} from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { matchApi } from '../../services/api'
import { MessageDto } from '../../types'
import { getAuthUser } from '../../store/auth'
import { Colors, Spacing, Radii } from '../../constants/theme'

export default function Chat() {
  const { matchId } = useLocalSearchParams<{ matchId: string }>()
  const [body, setBody] = useState('')
  const [myId, setMyId] = useState<string | null>(null)
  const qc = useQueryClient()
  const listRef = useRef<FlatList>(null)

  useEffect(() => {
    getAuthUser().then((u) => setMyId(u?.userId ?? null))
  }, [])

  const { data: messages } = useQuery({
    queryKey: ['messages', matchId],
    queryFn: () => matchApi.getMessages(matchId).then((r) => r.data as MessageDto[]),
    refetchInterval: 3000,   // Poll every 3 seconds
  })

  const send = useMutation({
    mutationFn: () => matchApi.sendMessage(matchId, body.trim()),
    onSuccess: () => {
      setBody('')
      qc.invalidateQueries({ queryKey: ['messages', matchId] })
    },
  })

  useEffect(() => {
    if (messages?.length) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [messages?.length])

  const canSend = body.trim().length > 0

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messageList}
        renderItem={({ item }) => {
          const isMine = item.senderId === myId
          return (
            <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
              <Text style={[styles.bubbleText, isMine && styles.bubbleTextMine]}>
                {item.body}
              </Text>
              <Text style={[styles.bubbleTime, isMine && { color: 'rgba(255,255,255,0.7)' }]}>
                {new Date(item.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          )
        }}
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          value={body}
          onChangeText={setBody}
          placeholder="Message..."
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={2000}
        />
        <TouchableOpacity
          onPress={() => send.mutate()}
          disabled={!canSend}
          style={[styles.sendBtn, !canSend && { opacity: 0.4 }]}
        >
          <Text style={styles.sendBtnText}>↑</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  messageList: { padding: Spacing.md, paddingBottom: 20 },
  bubble: {
    maxWidth: '75%',
    padding: Spacing.sm + 4,
    borderRadius: Radii.lg,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignSelf: 'flex-start',
  },
  bubbleMine: {
    alignSelf: 'flex-end',
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  bubbleTheirs: {
    alignSelf: 'flex-start',
  },
  bubbleText: { fontSize: 16, color: Colors.text, lineHeight: 22 },
  bubbleTextMine: { color: '#fff' },
  bubbleTime: { fontSize: 11, color: Colors.textMuted, marginTop: 2, alignSelf: 'flex-end' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: Radii.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 16,
    color: Colors.text,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: Radii.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: { color: '#fff', fontSize: 22, fontWeight: '700' },
})
