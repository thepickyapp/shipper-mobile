[README.md](https://github.com/user-attachments/files/27659991/README.md)
# picky-mobile

React Native (Expo) app for Picky — iOS, Android, and web from one codebase.

---

## Stack

- React Native · Expo SDK 51
- Expo Router v3 (file-based navigation)
- TanStack Query v5 (data fetching + caching)
- SecureStore (native) / localStorage (web) for JWT
- TypeScript throughout

---

## Prerequisites

- Node.js 20+
- npm
- [Expo Go](https://expo.dev/go) on your phone, or an iOS/Android simulator
- [picky-api](https://github.com/thepickyapp/picky-api) running locally

---

## Setup

```bash
npm install

# Point the app at your local API
cp .env.example .env
# edit .env → EXPO_PUBLIC_API_URL=http://localhost:8080
```

`.env.example`:
```
EXPO_PUBLIC_API_URL=http://localhost:8080
```

---

## Running

```bash
npx expo start
```

| Key | Action |
|---|---|
| `i` | Open iOS simulator |
| `a` | Open Android emulator |
| `w` | Open in web browser |
| Scan QR | Open in Expo Go on your phone |

> **Note:** When testing on a physical device, set `EXPO_PUBLIC_API_URL` to your machine's local network IP (e.g. `http://192.168.1.x:8080`), not `localhost`.

---

## Project structure

```
app/
├── _layout.tsx          Root layout (QueryClient provider)
├── index.tsx            Auth gate — redirects to correct tab group
├── (auth)/              Welcome, register, login
├── (dater)/             Browse, profile detail, proposals, matches, own profile
├── (picker)/            Enriched browse, dater detail, propose, history, own profile
├── (admin)/             Report queue, user moderation
└── chat/
    └── [matchId].tsx    1:1 chat (3 s polling)

components/
└── ui.tsx               Button, Input, Card, ProfileCard, TagChip, Screen, EmptyState

constants/
└── theme.ts             Colors, typography, spacing, radii, shadows

services/
└── api.ts               Axios client + all API call functions

store/
└── auth.ts              JWT storage shim (SecureStore on native, localStorage on web)

types/
└── index.ts             Shared TypeScript types
```

---

## Screens

### Dater
| Screen | Route |
|---|---|
| Browse daters | `/(dater)/browse` |
| Dater profile detail + tag UI | `/(dater)/[userId]` |
| Incoming proposals | `/(dater)/proposals` |
| Matches | `/(dater)/matches` |
| Own profile + settings | `/(dater)/profile` |
| Chat | `/chat/[matchId]` |

### Picker
| Screen | Route |
|---|---|
| Enriched dater browse | `/(picker)/browse` |
| Dater detail + propose | `/(picker)/[userId]` |
| Create proposal (pair selector) | `/(picker)/propose` |
| Proposal history | `/(picker)/history` |
| Own profile + settings | `/(picker)/profile` |

### Admin
| Screen | Route |
|---|---|
| Report queue | `/(admin)/reports` |
| User moderation | `/(admin)/users` |

---

## Auth & storage

JWT is stored via a platform-aware shim in `store/auth.ts`:
- **iOS / Android** → `expo-secure-store` (encrypted, hardware-backed where available)
- **Web** → `localStorage` (persists across page refreshes)

All API requests automatically attach the token via an Axios request interceptor.

---

## Chat polling

Chat uses REST polling (no WebSocket for MVP). `GET /matches/{id}/messages?afterId=` is called every 3 seconds via TanStack Query's `refetchInterval`. The `afterId` parameter lets the server return only new messages, keeping payloads small.
