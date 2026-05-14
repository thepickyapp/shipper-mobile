// components/ui.tsx
import React from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Image,
} from 'react-native'
import { Colors, Spacing, Radii, Shadow, Typography } from '../constants/theme'

// ── Button ────────────────────────────────────────────────────

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  loading?: boolean
  disabled?: boolean
  style?: ViewStyle
  small?: boolean
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
  small,
}: ButtonProps) {
  const bgColor = {
    primary: Colors.primary,
    secondary: Colors.surfaceRaised,
    ghost: 'transparent',
    danger: Colors.error,
  }[variant]

  const textColor = {
    primary: Colors.textOnPrimary,
    secondary: Colors.primary,
    ghost: Colors.primary,
    danger: Colors.textOnPrimary,
  }[variant]

  const borderColor = variant === 'secondary' ? Colors.primary : 'transparent'

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === 'secondary' ? 1.5 : 0,
          opacity: disabled ? 0.5 : 1,
          paddingVertical: small ? Spacing.sm : Spacing.md,
          paddingHorizontal: small ? Spacing.md : Spacing.lg,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text style={[styles.buttonText, { color: textColor, fontSize: small ? 14 : 16 }]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  )
}

// ── Input ─────────────────────────────────────────────────────

interface InputProps {
  label?: string
  value: string
  onChangeText: (text: string) => void
  placeholder?: string
  secureTextEntry?: boolean
  multiline?: boolean
  numberOfLines?: number
  error?: string
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters'
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad'
  style?: ViewStyle
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  multiline,
  numberOfLines,
  error,
  autoCapitalize,
  keyboardType,
  style,
}: InputProps) {
  return (
    <View style={[{ marginBottom: Spacing.md }, style]}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={numberOfLines}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        style={[
          styles.input,
          multiline && { height: (numberOfLines ?? 3) * 24, textAlignVertical: 'top' },
          error ? { borderColor: Colors.error } : undefined,
        ]}
      />
      {error && <Text style={styles.inputError}>{error}</Text>}
    </View>
  )
}

// ── Card ──────────────────────────────────────────────────────

interface CardProps {
  children: React.ReactNode
  style?: ViewStyle
  onPress?: () => void
}

export function Card({ children, style, onPress }: CardProps) {
  const content = (
    <View style={[styles.card, style]}>{children}</View>
  )
  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        {content}
      </TouchableOpacity>
    )
  }
  return content
}

// ── ProfileCard ───────────────────────────────────────────────

interface ProfileCardProps {
  displayName: string
  bio?: string | null
  photos: { id: string; url: string; position: number }[]
  onPress?: () => void
  badge?: string
  badgeColor?: string
}

export function ProfileCard({ displayName, bio, photos, onPress, badge, badgeColor }: ProfileCardProps) {
  const photo = photos[0]
  return (
    <Card onPress={onPress} style={styles.profileCard}>
      <View style={styles.profilePhotoWrapper}>
        {photo ? (
          <Image
            source={{ uri: photo.url }}
            style={styles.profilePhoto}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.profilePhotoPlaceholder}>
            <Text style={styles.profileInitial}>{displayName[0]?.toUpperCase()}</Text>
          </View>
        )}
        {badge && (
          <View style={[styles.badge, { backgroundColor: badgeColor ?? Colors.primary }]}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <View style={styles.profileInfo}>
        <Text style={styles.profileName}>{displayName}</Text>
        {bio && (
          <Text style={styles.profileBio} numberOfLines={2}>
            {bio}
          </Text>
        )}
      </View>
    </Card>
  )
}

// ── Screen wrapper ────────────────────────────────────────────

export function Screen({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.screen, style]}>{children}</View>
}

// ── Flag chip ──────────────────────────────────────────────────

interface FlagChipProps {
  label: string
  onRemove?: () => void
  variant?: 'default' | 'shipper'
}

export function FlagChip({ label, onRemove, variant = 'default' }: FlagChipProps) {
  return (
    <View style={[styles.flagChip, variant === 'shipper' && styles.flagChipShipper]}>
      <Text style={[styles.flagChipText, variant === 'shipper' && styles.flagChipTextShipper]}>
        {label}
      </Text>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.flagChipRemove}>
          <Text style={styles.flagChipRemoveText}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

// ── Divider ───────────────────────────────────────────────────

export function Divider({ style }: { style?: ViewStyle }) {
  return <View style={[styles.divider, style]} />
}

// ── EmptyState ────────────────────────────────────────────────

export function EmptyState({ message, sub }: { message: string; sub?: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateMsg}>{message}</Text>
      {sub && <Text style={styles.emptyStateSub}>{sub}</Text>}
    </View>
  )
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const styles = StyleSheet.create({
  button: {
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
  },
  buttonText: {
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: 6,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    fontSize: 16,
    color: Colors.text,
  },
  inputError: {
    color: Colors.error,
    fontSize: 12,
    marginTop: 4,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radii.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadow.md,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  profilePhotoWrapper: {
    position: 'relative',
  },
  profilePhoto: {
    width: 72,
    height: 72,
    borderRadius: Radii.full,
    borderWidth: 2,
    borderColor: Colors.primaryLight,
  },
  profilePhotoPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: Radii.full,
    backgroundColor: Colors.surfaceRaised,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  profileInitial: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
  },
  badge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  badgeText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: '700',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 3,
  },
  profileBio: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceRaised,
    borderRadius: Radii.full,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs + 1,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  flagChipShipper: {
    backgroundColor: Colors.shipperLight,
    borderColor: Colors.shipperAccent,
  },
  flagChipText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
  flagChipTextShipper: {
    color: Colors.shipperAccent,
  },
  flagChipRemove: {
    marginLeft: 4,
  },
  flagChipRemoveText: {
    fontSize: 16,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: Spacing.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  emptyStateMsg: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  emptyStateSub: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
  },
})
