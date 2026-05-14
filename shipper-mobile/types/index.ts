// types/index.ts

export type UserRole = 'DATER' | 'SHIPPER' | 'ADMIN'
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED'
export type SuggestionStatus = 'PENDING' | 'MATCHED' | 'REJECTED'
export type DaterResponse = 'ACCEPTED' | 'REJECTED'
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED'
export type DaterVerificationStatus =
  | 'UNVERIFIED'
  | 'PAYMENT_REQUIRED'
  | 'PENDING_PAYMENT'
  | 'PENDING_REVIEW'
  | 'VERIFIED'
  | 'REJECTED'
export type DaterSubscriptionStatus =
  | 'INACTIVE'
  | 'INCOMPLETE'
  | 'ACTIVE'
  | 'PAST_DUE'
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
  verificationStatus?: DaterVerificationStatus
  verifiedAt?: string | null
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

export interface DaterVerificationDto {
  status: DaterVerificationStatus
  subscriptionStatus?: DaterSubscriptionStatus | null
  checkoutUrl?: string | null
  verifiedAt?: string | null
  submittedAt?: string | null
  paidAt?: string | null
  currentPeriodEnd?: string | null
  rejectedAt?: string | null
  rejectionReason?: string | null
  priceLabel?: string | null
  subscriptionLabel?: string | null
}

export interface VerificationCheckoutResponse {
  checkoutUrl?: string | null
  url?: string | null
  sessionId?: string | null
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
