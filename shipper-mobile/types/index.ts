// types/index.ts

export type UserRole = 'DATER' | 'SHIPPER' | 'ADMIN'
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'BANNED'
export type SuggestionStatus = 'PENDING' | 'MATCHED' | 'REJECTED'
export type DaterResponse = 'ACCEPTED' | 'REJECTED'
export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED'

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
