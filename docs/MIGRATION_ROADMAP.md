# Feelinz Backend Migration — Implementation Roadmap & Execution Plan

## 1. Roadmap Overview & Sequencing Strategy

This roadmap details the sequential and parallel tasks required to migrate `backend-feelinz-php` into the production NestJS backend on Hostinger VPS.

```mermaid
graph TD
    PhaseA["Phase A: Discovery & Documentation (DONE)"] --> PhaseB["Phase B: Project Foundation & ORM"]
    PhaseB --> PhaseC["Phase C: Auth, Users & RBAC"]
    PhaseC --> PhaseD["Phase D: Media & Profile Storage"]
    PhaseC --> PhaseE["Phase E: Discovery Engine & Sessions"]
    PhaseD --> PhaseF["Phase F: Chat, Hellos & Expiry Schedulers"]
    PhaseE --> PhaseF
    PhaseF --> PhaseG["Phase G: Explore, Channels & Views"]
    PhaseC --> PhaseH["Phase H: Notifications & Schedulers"]
    PhaseC --> PhaseI["Phase I: Payments & Lifetime Verification"]
    PhaseF --> PhaseJ["Phase J: Real-Time WebSockets (Soketi/Echo)"]
    PhaseG --> PhaseK["Phase K: Admin Moderation & Staff APIs"]
    PhaseH --> PhaseK
    PhaseI --> PhaseK
    PhaseJ --> PhaseL["Phase L: Contract Testing & Verification"]
    PhaseK --> PhaseL
    PhaseL --> PhaseM["Phase M: Hostinger VPS Deployment & Cutover"]
```

---

## 2. Execution Phases & Granular Task Breakdown

### Phase A: Discovery and Documentation (COMPLETED)

| Task ID | Task Name                             | Priority | Complexity | Dependencies | Deliverables & Acceptance Criteria                                                                |
| ------- | ------------------------------------- | -------- | ---------- | ------------ | ------------------------------------------------------------------------------------------------- |
| **A.1** | Product Rules & Invariants Extraction | P0       | Medium     | None         | Extracted all 29 product invariants from `FEELINZ_PRODUCT_CONTEXT.md` into `PROJECT_ANALYSIS.md`. |
| **A.2** | Legacy PHP Codebase Deep-Dive         | P0       | High       | None         | Inspected all controllers, models, migrations, repositories, middleware, events, and jobs.        |
| **A.3** | Frontend Integration Auditing         | P0       | High       | None         | Audited API consumption in `feelinz` and `feelingz-admin`, cataloging missing and alias routes.   |
| **A.4** | Complete Endpoint Inventory           | P0       | High       | A.2, A.3     | Produced 77-endpoint matrix with payloads and envelopes in `API_ENDPOINT_INVENTORY.md`.           |
| **A.5** | Hostinger Infrastructure Blueprints   | P0       | Medium     | None         | Authored server blueprint, Nginx configs, PM2 specs in `HOSTINGER_INFRASTRUCTURE.md`.             |

---

### Phase B: Infrastructure and Project Foundation

| Task ID | Task Name                             | Priority | Complexity | Dependencies | Target Modules   | Acceptance Criteria                                                                                                                        |
| ------- | ------------------------------------- | -------- | ---------- | ------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **B.1** | NestJS Project Scaffolding            | P0       | Low        | Phase A      | Core             | NestJS 10/11 scaffolded with TypeScript strict mode, ESLint, Prettier, and standard folder structure.                                      |
| **B.2** | ConfigModule & Environment Validation | P0       | Low        | B.1          | `ConfigModule`   | Joi/Zod validation schema for `.env` variables (Database URL, JWT secrets, Paystack keys, SMTP).                                           |
| **B.3** | Mongoose ODM & Database Schemas       | P0       | High       | B.2          | `DatabaseModule` | Mongoose schemas reflect 100% of the data models from Laravel migrations (UUIDs, enums, relationships, indexes).                           |
| **B.4** | Global Filters, Pipes & Envelopes     | P0       | Medium     | B.1          | `CommonModule`   | `TransformResponseInterceptor` wraps outputs in `{ message, status, data }`. `HttpExceptionFilter` catches errors with the exact envelope. |
| **B.5** | Swagger / OpenAPI Documentation       | P1       | Low        | B.1          | Core             | Swagger configured at `/docs` reflecting all groups and tag headers.                                                                       |

---

### Phase C: Authentication and Core User Functionality

| Task ID | Task Name                            | Priority | Complexity | Dependencies | Target Modules              | Acceptance Criteria                                                                                                                                                          |
| ------- | ------------------------------------ | -------- | ---------- | ------------ | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **C.1** | User Registration & Password Hashing | P0       | Medium     | B.3, B.4     | `AuthModule`                | `POST /auth/register` validates input, hashes password (12 bcrypt rounds), creates user, and assigns `User` role.                                                            |
| **C.2** | Email OTP Generation & Verification  | P0       | Medium     | C.1          | `AuthModule`, `EmailModule` | Generates 6-digit OTP, dispatches email, `POST /auth/email/verify` verifies token, sets `is_verified = true`, and returns JWT token.                                         |
| **C.3** | User Login & Role Identification     | P0       | Medium     | C.1          | `AuthModule`                | `POST /auth/login` validates credentials, checks status, returns `{ user, token, active_chats, [role, access_level] }`.                                                      |
| **C.4** | Password Reset Flow                  | P0       | Medium     | C.1          | `AuthModule`, `EmailModule` | `POST /auth/password/forgot`, `POST /auth/password/verify`, and `PUT /auth/password/reset` with single-use reset token.                                                      |
| **C.5** | Google OAuth ID Token Verification   | P0       | Medium     | C.1          | `AuthModule`                | `POST /auth/authenticate` verifies Google ID token via `google-auth-library`, finds/creates user, and issues JWT.                                                            |
| **C.6** | Rate Limiting (Throttler)            | P1       | Low        | B.1          | `AuthModule`                | Rate limiters configured: login (5/min), register (5/min), email/password (3/min).                                                                                           |
| **C.7** | Users & Preferences CRUD             | P0       | Medium     | C.1          | `UsersModule`               | `GET /user`, `PUT /user`, `PUT /onboarding/profile`, `POST /user/preference`, `PUT /user/preference`, `GET /user/preference`, `DELETE /user/delete`. Enforces 21+ age check. |

---

### Phase D: File Uploads & Media Storage

| Task ID | Task Name                        | Priority | Complexity | Dependencies | Target Modules | Acceptance Criteria                                                                                                                       |
| ------- | -------------------------------- | -------- | ---------- | ------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **D.1** | Multer Local Disk Storage Engine | P0       | Medium     | B.2          | `MediaModule`  | Disk storage driver writing to `/var/www/feelinz-storage/` with unique filenames and folder separation.                                   |
| **D.2** | Sharp Image Processing Pipeline  | P0       | Medium     | D.1          | `MediaModule`  | Resizes uploaded profile images and avatars to optimized WebP format with thumbnail generation.                                           |
| **D.3** | Media Invariant Enforcement      | P0       | Medium     | D.1          | `MediaModule`  | Enforces limit: avatar + cover_pic + media uploads <= 5 total items.                                                                      |
| **D.4** | Media CRUD & Profile Assignment  | P0       | Low        | D.1          | `MediaModule`  | `POST /user/media`, `GET /user/media`, `GET /user/media/{id}`, `DELETE /user/media/{id}`, `POST /user/media_profile` (sets avatar/cover). |

---

### Phase E: Discovery Engine & Sessions

| Task ID | Task Name                             | Priority | Complexity | Dependencies | Target Modules    | Acceptance Criteria                                                                                                                                                                            |
| ------- | ------------------------------------- | -------- | ---------- | ------------ | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **E.1** | Session State Machine & Status Engine | P0       | Medium     | C.7          | `DiscoveryModule` | `POST /matching/check-session` returns `{ status: "ready" \| "active" \| "expired", countdown: "HH:mm:ss" }`. Handles 30s session & 24h cooldown.                                              |
| **E.2** | Session Initiation                    | P0       | Low        | E.1          | `DiscoveryModule` | `POST /matching/session` initiates 30-second window, setting `session_start`, `session_end`, and `expired_time`.                                                                               |
| **E.3** | Discovery Matching Algorithm          | P0       | High       | E.1          | `DiscoveryModule` | `GET /matching/fabulous-five` selects candidates: opposite gender, active status, age/faith/state preferences, excludes popular (>10 hearts) and blocked users. Shows photo & occupation only. |
| **E.4** | Cute (Heart) Action                   | P0       | Low        | E.1          | `DiscoveryModule` | `POST /matching/heart/{matchedUserId}` toggles `Heart` record. Invariant: sends 0 notifications, consumes 0 slots, creates no chat.                                                            |
| **E.5** | Session Reset Compatibility Route     | P1       | Low        | E.1          | `DiscoveryModule` | `POST /session/reset` resets session for testing.                                                                                                                                              |

---

### Phase F: Chat, Hellos & Expiration Schedulers

| Task ID | Task Name                         | Priority | Complexity | Dependencies | Target Modules | Acceptance Criteria                                                                                                                                       |
| ------- | --------------------------------- | -------- | ---------- | ------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **F.1** | Ask Her Name (Connection Request) | P0       | High       | E.3, C.7     | `ChatModule`   | `POST /chat/know-more/{receiverId}` creates pending chat, reveals her name to him, immediately consumes 1 of his 2 slots, dispatches notification to her. |
| **F.2** | Two-Slot Active Chat Invariant    | P0       | High       | F.1          | `ChatModule`   | Enforces max 2 active chats. Warns woman when accepting third; auto-closes oldest if confirmed.                                                           |
| **F.3** | Opening Message & Message Gate    | P0       | Medium     | F.1          | `ChatModule`   | Man can send 1 opening message while chat is pending; subsequent messages return 204 or are blocked. Woman does not see opening message until acceptance. |
| **F.4** | Chat Acceptance Flow              | P0       | Medium     | F.1          | `ChatModule`   | `POST /chat/accept` marks chat `active`, unlocks mutual profiles, consumes 1 of her 2 slots, reveals opening message.                                     |
| **F.5** | Messaging Engine & Pagination     | P0       | Medium     | F.4          | `ChatModule`   | `POST /chat/send`, `GET /chat/messages/{chatId}` with cursor/offset pagination.                                                                           |
| **F.6** | Block, Unblock & Report Flow      | P0       | Medium     | F.5          | `ChatModule`   | `POST /chat/{id}/block`, `POST /chat/{id}/unblock`, `POST /chat/report`. Blocked users excluded from discovery and chat lists.                            |
| **F.7** | Fixed 47:59:59 Expiry Schedulers  | P0       | Medium     | F.1          | `ChatModule`   | `@Cron('* * * * *')`: notifies expiring chats at 2h and 1h. `@Cron('*/10 * * * *')`: permanently closes expired chats. Acceptance does not extend timer.  |

---

### Phase G: Explore, Content, Channels & Views

| Task ID | Task Name                    | Priority | Complexity | Dependencies | Target Modules  | Acceptance Criteria                                                                                                                                    |
| ------- | ---------------------------- | -------- | ---------- | ------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **G.1** | Channel Management           | P0       | Low        | B.3          | `ExploreModule` | `GET /channel/`, `GET /channel/{id}`, `POST /channel/favorite/{id}`, `GET /channel/favorite`.                                                          |
| **G.2** | Explore Feed & Pagination    | P0       | Medium     | G.1          | `ExploreModule` | `GET /explore/` paginated feed with channel metadata, reactions count, and user bookmark status.                                                       |
| **G.3** | Views & Reaction Engine      | P0       | Medium     | G.2          | `ExploreModule` | `POST /explore/react/{id}` (`like`, `unlike`, `Clear`). `GET /user/reactions` returns user's public Views. Invariant: Bookmarks never appear in Views. |
| **G.4** | Private Bookmarks            | P0       | Low        | G.2          | `ExploreModule` | `POST /explore/book-mark/{id}`, `DELETE /explore/book-mark/{id}`, `GET /explore/book-mark`.                                                            |
| **G.5** | Progressive Disclosure Guard | P0       | Medium     | F.4          | `CommonModule`  | `MustHaveChatGuard`: denies third-party profile, reactions, and media unless active chat exists (or pending where user is `user_two`).                 |

---

### Phase H: Real-Time WebSockets

| Task ID | Task Name                      | Priority | Complexity | Dependencies | Target Modules   | Acceptance Criteria                                                                                                                |
| ------- | ------------------------------ | -------- | ---------- | ------------ | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **H.1** | Soketi Setup on VPS            | P0       | Medium     | B.1          | `RealTimeModule` | Soketi daemon configured with app ID, key, and secret matching client's `.env.production`.                                         |
| **H.2** | Channel Authorization Endpoint | P0       | Medium     | H.1, C.3     | `RealTimeModule` | `POST /api/broadcasting/auth` validates Bearer token, checks user participation in `chat.{chatId}`, returns Pusher auth signature. |
| **H.3** | Message Event Broadcasting     | P0       | Medium     | H.2, F.5     | `RealTimeModule` | When `POST /chat/send` succeeds, triggers `ChatMessageSent` event broadcast on `private-chat.{chatId}` with exact payload.         |

---

### Phase I: Payments & Lifetime Verification

| Task ID | Task Name                           | Priority | Complexity | Dependencies | Target Modules   | Acceptance Criteria                                                                                                  |
| ------- | ----------------------------------- | -------- | ---------- | ------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| **I.1** | Paystack Transaction Initialization | P0       | Medium     | C.7          | `PaymentsModule` | `POST /payment/init` initializes ₦1,000 charge (100,000 kobo), returns authorization URL and reference.              |
| **I.2** | Payment Verification & Callback     | P0       | Medium     | I.1          | `PaymentsModule` | `GET /payment/callback` verifies reference, updates `user.paid = true`, redirects to frontend success/failure route. |
| **I.3** | Paystack Webhook Handler            | P0       | Medium     | I.1          | `PaymentsModule` | `POST /payment/webhook` validates HMAC SHA512 signature, processes `charge.success`, updates user payment state.     |
| **I.4** | Subscription Compatibility Stubs    | P1       | Low        | B.4          | `PaymentsModule` | `GET /subscription/my-plan`, `GET /subscription/plans`, `GET /subscription/cancel` return clean static payloads.     |

---

### Phase J: Admin Dashboard & Staff RBAC

| Task ID | Task Name                        | Priority | Complexity | Dependencies | Target Modules | Acceptance Criteria                                                                                                                                                                 |
| ------- | -------------------------------- | -------- | ---------- | ------------ | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **J.1** | Admin Authentication & Overview  | P0       | Medium     | C.3          | `AdminModule`  | Validates `Admin` role. `GET /admin/overview` returns user counts, chat counts, and signups.                                                                                        |
| **J.2** | User Moderation Actions          | P0       | Medium     | J.1          | `AdminModule`  | `GET /admin/`, `GET /admin/{id}/users`, `GET /admin/media/{id}`, `PUT /admin/action/{id}` (Approve, Suspend, Un-Suspend), `DELETE /admin/{id}`.                                     |
| **J.3** | Staff Management Endpoints       | P0       | Medium     | J.1          | `AdminModule`  | Implements missing routes: `GET /admin/staffs`, `GET /admin/staff/{id}`, `POST /admin/create`, `PUT /admin/activate-staff`, `PUT /admin/update-role`, `DELETE /admin/delete-staff`. |
| **J.4** | Channel & Content Administration | P0       | Low        | G.1, G.2     | `AdminModule`  | `POST /channel`, `PUT /channel/{id}`, `DELETE /channel/{id}`, `POST /explore`, `POST /explore/{id}`, `DELETE /explore/{id}`.                                                        |

---

### Phase K: Notifications & Transactional Email

| Task ID | Task Name                    | Priority | Complexity | Dependencies | Target Modules        | Acceptance Criteria                                                                                                                    |
| ------- | ---------------------------- | -------- | ---------- | ------------ | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **K.1** | Handlebars Email Templates   | P0       | Medium     | B.2          | `EmailModule`         | Migrates all 10 Blade email templates (`signupNotification`, `ActivationNotification`, `ChatRequestNotification`, etc.) to Handlebars. |
| **K.2** | BullMQ Email Queue Processor | P0       | Medium     | K.1          | `QueuesModule`        | Dispatches emails asynchronously via Hostinger SMTP with automatic retry logic.                                                        |
| **K.3** | In-App Notifications API     | P0       | Low        | C.7          | `NotificationsModule` | `GET /user/notifications`, `GET /user/unread/notifications`, `PUT /user/notifications/{id}`, `PUT /user/notifications`.                |

---

### Phase L: Testing, Contract Verification & Audit

| Task ID | Task Name                           | Priority | Complexity | Dependencies | Target Modules | Acceptance Criteria                                                                                                |
| ------- | ----------------------------------- | -------- | ---------- | ------------ | -------------- | ------------------------------------------------------------------------------------------------------------------ |
| **L.1** | End-to-End API Integration Suite    | P0       | High       | Phases C–K   | All Modules    | Supertest e2e tests covering all endpoints against MongoDB memory/test DB.                                         |
| **L.2** | Frontend Compatibility Verification | P0       | High       | L.1          | Client & Admin | Connects live `feelinz` and `feelingz-admin` frontends to local NestJS backend; verifies 0 console errors or 404s. |
| **L.3** | Real-Time Chat & Echo Testing       | P0       | Medium     | H.3          | `ChatModule`   | Verifies real-time message arrival in `feelinz` chat interface over WebSockets.                                    |
| **L.4** | Security & Penetration Audit        | P1       | Medium     | L.1          | All Modules    | Validates rate limits, CORS headers, SQL/NoSQL injection immunity, and progressive disclosure guards.              |

---

### Phase M: Hostinger VPS Deployment & Production Cutover

| Task ID | Task Name                             | Priority | Complexity | Dependencies | Target Modules | Acceptance Criteria                                                                                                        |
| ------- | ------------------------------------- | -------- | ---------- | ------------ | -------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **M.1** | Hostinger VPS Provisioning            | P0       | Medium     | Phase L      | Infrastructure | Ubuntu 24.04 LTS initialized, UFW firewall enabled, Node.js 20 LTS, MongoDB 7.0/8.0, Redis 7, and Nginx installed.         |
| **M.2** | Nginx & SSL Configuration             | P0       | Medium     | M.1          | Infrastructure | Nginx configured per blueprint, Let's Encrypt SSL certificates issued for `api.feelinz.app`, `/storage/` configured.       |
| **M.3** | Production Deployment & PM2 Setup     | P0       | Medium     | M.2          | Infrastructure | NestJS built in production mode, Mongoose indexes ensured on production DB, PM2 cluster started with auto-restart on boot. |
| **M.4** | Soketi Daemon & WebSockets Live       | P0       | Medium     | M.3          | Infrastructure | Soketi running on port 6001, Nginx proxying `/app/`, verified active WebSocket connections.                                |
| **M.5** | Automated Backups & Monitoring        | P0       | Low        | M.3          | Infrastructure | Daily MongoDB backup cron script configured, Terminus `/health` endpoint monitored.                                        |
| **M.6** | DNS Cutover & Production Verification | P0       | Low        | M.4          | Full System    | DNS pointed to new VPS IP; end-to-end verification in staging and production.                                              |
