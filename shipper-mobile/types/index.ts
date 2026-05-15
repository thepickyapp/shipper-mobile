// types/index.ts

export type UserRole = 'DATER' | 'SHIPPER' | 'ADMIN'
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED'
export type SuggestionStatus = 'PENDING' | 'MATCHED' | 'REJECTED'
export type DaterResponse = 'ACCEPTED' | 'REJECTED'
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED'
export type SubscriberState =
  | 'FREE'
  | 'COMPLETE_PAYMENT'
  | 'COMPLETE_VERIFICATION'
  | 'AWAITING_PROVIDER_CONFIGURATION'
  | 'ACTIVE'
export type PurchaseProvider = 'APPLE' | 'GOOGLE'
export type PurchaseStatus =
  | 'PENDING_STORE_PURCHASE'
  | 'PENDING_PROVIDER_VALIDATION'
  | 'PAYMENT_CONFIRMED'
  | 'ACTIVE'
  | 'EXPIRED'
  | 'CANCELED'
  | 'REVOKED'
export type IdentityVerificationStatus =
  | 'REQUIRES_PAYMENT'
  | 'REQUIRES_PROVIDER_CONFIGURATION'
  | 'PENDING'
  | 'VERIFIED'
  | 'FAILED'
  | 'CANCELED'

export interface AuthResponse {
  token: string
  userId: string
  roles: UserRole[]
  hasProfile: boolean
}

export interface MeResponse {
  id: string
  email: string
  roles: UserRole[]
  status: AccountStatus
  hasDaterProfile: boolean
  hasShipperProfile: boolean
}

export interface PhotoDto {
  id: string
  url: string
  position: number
}

export interface DaterProfileDto {
  userId: string
  displayName: string
  birthDate: string
  gender: string | null
  seeking: string | null
  location: string | null
  bio: string | null
  relationshipGoal: string | null
  heightCm: number | null
  ethnicity: string | null
  religion: string | null
  education: string | null
  occupation: string | null
  photos: PhotoDto[]
  verifiedSubscriber: boolean
}

export interface DaterProfileShipperDto extends DaterProfileDto {
  outgoingFlagCount: number
  incomingFlagCount: number
  incomingFlags: FlagDto[]
  mutualFlagScore?: number
}

export interface ShipperProfileDto {
  userId: string
  displayName: string
  bio: string | null
}

export interface FlagDto {
  id: string
  name: string
  category: string | null
}

export interface FlagPlacementResponse {
  id: string
  toUserId: string
  flag: FlagDto
  createdAt: string
}

export interface FlagBankStatus {
  used: number
  max: number
  remaining: number
}

export interface SubscriptionPurchaseDto {
  id: string
  provider: PurchaseProvider
  productId: string
  providerTransactionId: string | null
  originalTransactionId: string | null
  status: PurchaseStatus
  currentPeriodEndsAt: string | null
  createdAt: string
  updatedAt: string
}

export interface IdentityVerificationDto {
  id: string
  provider: 'STRIPE'
  status: IdentityVerificationStatus
  providerSessionId: string | null
  clientSecret: string | null
  verificationUrl: string | null
  lastError: string | null
  createdAt: string
  updatedAt: string
}

export interface SubscriberStatusResponse {
  userId: string
  state: SubscriberState
  verifiedSubscriber: boolean
  purchase: SubscriptionPurchaseDto | null
  identityVerification: IdentityVerificationDto | null
  nextAction: string
}

export interface StartSubscriptionPurchaseResponse {
  purchase: SubscriptionPurchaseDto
  nextAction: string
}

export interface StartIdentityVerificationResponse {
  identityVerification: IdentityVerificationDto
  nextAction: string
}

export interface SuggestionDto {
  id: string
  shipperId: string
  shipperName: string
  daterA: DaterProfileDto
  daterB: DaterProfileDto
  note: string | null
  status: SuggestionStatus
  responseA: DaterResponse | null
  responseB: DaterResponse | null
  createdAt: string
  myResponse: DaterResponse | null
}

export interface MatchDto {
  id: string
  otherDater: DaterProfileDto
  createdAt: string
}

export interface MessageDto {
  id: string
  matchId: string
  senderId: string
  body: string
  sentAt: string
}

export interface ReportDto {
  id: string
  reporterId: string
  reportedId: string
  category: string
  description: string | null
  messageId: string | null
  proposalId: string | null
  status: ReportStatus
  internalNotes: string | null
  createdAt: string
  resolvedAt: string | null
}

export interface AdminUserDto {
  id: string
  email: string
  status: AccountStatus
  suspendedUntil: string | null
  roles: UserRole[]
  createdAt: string
}
