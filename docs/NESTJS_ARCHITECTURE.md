# Feelinz Backend Migration — Production-Grade NestJS Architecture

## 1. Architectural Principles & Vision

The objective of this architecture is to transition the Feelinz backend from PHP/Laravel to a **production-grade NestJS** application running in a **Hostinger VPS** environment.

The architecture prioritizes:

1. **Contract Invariance:** 100% backward compatibility with the existing `feelinz` client and `feelingz-admin` dashboard.
2. **Domain-Driven Modular Design:** Clean separation of concerns with encapsulated domain modules.
3. **Type Safety & Data Integrity:** End-to-end TypeScript strict mode, validated DTOs, and relational schema migrations.
4. **Hostinger VPS Optimization:** Native compatibility with Hostinger KVM VPS (Node.js runtime, Nginx reverse proxy, PM2 process management, local Redis, and self-hosted storage/database).
5. **Real-Time Continuity:** Seamless message delivery compatible with the client application's Laravel Echo / Reverb WebSocket protocol.

---

## 2. High-Level System Architecture

```mermaid
graph TD
    Client["Feelinz Web / PWA Client"] -->|HTTPS (REST API)| Nginx["Nginx Reverse Proxy (SSL / Port 443)"]
    Admin["Feelinz Admin Dashboard"] -->|HTTPS (REST API)| Nginx
    Client -->|WSS (WebSockets)| Nginx

    subgraph Hostinger VPS (Ubuntu 24.04 LTS)
        Nginx -->|Reverse Proxy :3000| NestApp["NestJS Application (PM2 Cluster)"]
        Nginx -->|Static Media /storage| LocalDisk["Local Disk (/var/www/feelinz-storage)"]

        NestApp -->|Mongoose Connection| DB[(MongoDB 7.0 / 8.0)]
        NestApp -->|BullMQ & Socket PubSub| Redis[(Redis 7)]
        NestApp -->|Sharp Processing| LocalDisk
    end

    subgraph External Services
        NestApp -->|ID Token Verification| GoogleAPI["Google OAuth API"]
        NestApp -->|Initialize & Webhook| Paystack["Paystack Gateway"]
        NestApp -->|SMTP Relay| HostingerMail["Hostinger Business Email / SMTP"]
    end
```

---

## 3. Recommended Stack & Package Breakdown

Every dependency selected below directly answers a concrete requirement identified in the PHP codebase analysis and frontend audit.

### 3.1 Core Framework

| Package Name                                                 | Purpose                      | Why It Is Needed                                                  | Essential / Optional | Hostinger Hosting Considerations                                   |
| ------------------------------------------------------------ | ---------------------------- | ----------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------ |
| `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express` | NestJS framework runtime     | Dependency injection, routing, controllers, modular architecture  | **Essential**        | Standard Node.js 20+ runtime on Ubuntu VPS.                        |
| `@nestjs/config`                                             | Configuration management     | Loads and validates `.env` variables using Joi schema validation  | **Essential**        | Keeps database credentials, JWT secrets, and API keys out of code. |
| `@nestjs/swagger`, `swagger-ui-express`                      | API documentation (OpenAPI)  | Generates interactive Swagger documentation accessible at `/docs` | **Essential**        | Low memory footprint; great for team and frontend verification.    |
| `reflect-metadata`, `rxjs`                                   | NestJS DI & reactive streams | Core NestJS peer dependencies                                     | **Essential**        | Standard Node runtime.                                             |

### 3.2 Database & ODM

| Package Name                   | Purpose                                        | Why It Is Needed                                                                                                             | Essential / Optional | Hostinger Hosting Considerations                                                                       |
| ------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------ |
| `@nestjs/mongoose`, `mongoose` | Object Data Modeling (ODM) & Schema Definition | Type-safe schemas, schema validations, query middleware, indexes, document relationships (matching PHP's models & relations) | **Essential**        | High performance with native MongoDB connection pooling; runs natively on Ubuntu VPS or MongoDB Atlas. |

#### Database & ODM Choice: MongoDB with Mongoose

- **Database Engine Choice:** **MongoDB 7.0 / 8.0** (Community Edition on Hostinger VPS or managed MongoDB Atlas). MongoDB provides schema flexibility, high-throughput document writes, built-in TTL indexes for session/OTP expirations, and rich geospatial / text search capabilities.
- **ODM Justification (Mongoose over TypeORM/Prisma with Mongo):**
  - **Mongoose** is the battle-tested, standard MongoDB object modeling tool for Node.js and NestJS (`@nestjs/mongoose`).
  - Seamless support for virtuals, timestamps, pre/post hooks (e.g. password hashing, cascading cleanup), and subdocument embedding for preferences and reactions.
  - Complete index management directly defined in code (`@Prop({ index: true })`, compound unique indexes, TTL expiration indexes).

### 3.3 Authentication, Security & RBAC

| Package Name                              | Purpose                             | Why It Is Needed                                                                                    | Essential / Optional | Hostinger Hosting Considerations                                                          |
| ----------------------------------------- | ----------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------- |
| `@nestjs/jwt`, `passport-jwt`, `passport` | JWT authentication strategy         | Validates incoming Bearer tokens on protected routes (`auth:sanctum` equivalent)                    | **Essential**        | In-memory cryptographic verification without round-tripping to database on every request. |
| `bcrypt`                                  | Password hashing                    | Hashes user passwords using standard bcrypt rounds (matching Laravel's 12 rounds)                   | **Essential**        | Native C++ binding; compiles easily via `build-essential` on VPS.                         |
| `google-auth-library`                     | Google OAuth token verification     | Validates Google ID tokens for `POST /api/v1/auth/authenticate` (replaces PHP's `google/apiclient`) | **Essential**        | Directly calls Google token verification endpoint securely.                               |
| `@nestjs/throttler`                       | Rate limiting & brute force defense | Enforces rate limits matching PHP: login (5/min), register (5/min), email/password (3/min)          | **Essential**        | Can use in-memory store or Redis storage on VPS.                                          |
| `helmet`                                  | HTTP security headers               | Sets security headers (XSS filter, frameguard, CSP)                                                 | **Essential**        | Standard security practice.                                                               |
| `cors`                                    | Cross-Origin Resource Sharing       | Whitelists requests from `feelinz` and `feelingz-admin` domains                                     | **Essential**        | Configured in `main.ts`.                                                                  |

### 3.4 Validation, Serialization & Response Formatting

| Package Name        | Purpose                             | Why It Is Needed                                                                                | Essential / Optional | Hostinger Hosting Considerations                              |
| ------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------- |
| `class-validator`   | DTO validation decorators           | Validates request payloads (`@IsEmail()`, `@Min(21)`, `@IsUUID()`, `@IsEnum()`)                 | **Essential**        | Clean, declarative validation replacing Laravel FormRequests. |
| `class-transformer` | Data serialization & transformation | Strips unauthorized properties, transforms string dates to `Date` objects, handles JSON mapping | **Essential**        | Strips sensitive fields like passwords automatically.         |

### 3.5 File Uploads & Media Storage

| Package Name                        | Purpose                             | Why It Is Needed                                                                               | Essential / Optional | Hostinger Hosting Considerations                                        |
| ----------------------------------- | ----------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------- | ----------------------------------------------------------------------- |
| `@nestjs/platform-express` (Multer) | Multipart/form-data upload handling | Receives avatar, selfie, cover photo, media files, and explore article images                  | **Essential**        | Streams files directly to disk or buffer with strict file type filters. |
| `sharp`                             | High-performance image processing   | Resizes profile photos, compresses avatars, converts uploads to WebP, and generates thumbnails | **Essential**        | Drastically reduces VPS storage consumption and bandwidth.              |

#### Storage Architecture on Hostinger VPS:

- **Local VPS Storage Path:** Files are written to `/var/www/feelinz-storage/` (with subdirectories: `avatars/`, `selfies/`, `media/`, `articles/`, `channels/`).
- **Web Delivery:** Nginx serves this folder directly via `location /storage/ { alias /var/www/feelinz-storage/; expires 30d; }` with HTTP/2 and gzip/brotli compression.
- **Why Local VPS Storage is Appropriate for Production:**
  - With 50–100 GB NVMe SSD on a Hostinger KVM VPS, millions of compressed WebP photos can be stored with sub-millisecond local disk read speeds.
  - No monthly S3/cloud storage transfer bills or egress fees.
  - Backups are handled via Hostinger daily VPS snapshots combined with an automated rsync/rclone script.

### 3.6 Email Services

| Package Name                           | Purpose                        | Why It Is Needed                                                                      | Essential / Optional | Hostinger Hosting Considerations                                    |
| -------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------- |
| `@nestjs-modules/mailer`, `nodemailer` | Email transport and templating | Sends OTP verification, password resets, chat request alerts, and admin notifications | **Essential**        | Connects to Hostinger SMTP (`smtp.hostinger.com:465` with SSL/TLS). |
| `handlebars`                           | HTML email template engine     | Renders dynamic HTML email templates (replaces Laravel Blade email views)             | **Essential**        | Lightweight, compiled templates for all 10 Feelinz email scenarios. |

### 3.7 Real-Time Communication & WebSockets

| Package Name                          | Purpose                        | Why It Is Needed                                                 | Essential / Optional | Hostinger Hosting Considerations                        |
| ------------------------------------- | ------------------------------ | ---------------------------------------------------------------- | -------------------- | ------------------------------------------------------- |
| `@nestjs/websockets`, `socket.io`     | WebSocket gateway              | 1-on-1 real-time messaging, typing indicators, presence tracking | **Essential**        | Runs on the same HTTP/HTTPS port via WebSocket upgrade. |
| `@socket.io/redis-adapter`, `ioredis` | Socket.IO clustering & pub/sub | Broadcasts events across multiple PM2 worker processes           | **Essential**        | Connects to local Redis 7 instance on VPS.              |

#### Pusher / Reverb Compatibility Strategy:

- The `feelinz` client uses `laravel-echo` with the Pusher protocol (`broadcaster: "reverb"`, channel `private-chat.{chatId}`, event `ChatMessageSent`).
- **Option A (Recommended & Cleanest):** Self-host **Soketi** (an ultra-fast, lightweight Pusher-compatible WebSocket server written in Node.js) on the Hostinger VPS managed via PM2. NestJS triggers events using `pusher-http-node` or Redis pub/sub. The frontend connects without changing a single line of client code!
- **Option B (Direct NestJS Socket.IO):** Use NestJS `@WebSocketGateway()` with Socket.IO. Requires updating `pusher.ts` in the client app to use standard `socket.io-client`.

### 3.8 Background Jobs & Queues

| Package Name       | Purpose                             | Why It Is Needed                                                          | Essential / Optional | Hostinger Hosting Considerations                                                        |
| ------------------ | ----------------------------------- | ------------------------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------- |
| `bullmq`           | Redis-backed queue & job processing | Asynchronous email sending, new article broadcast, and background cleanup | **Essential**        | High throughput, reliable retries, persistence in local Redis.                          |
| `@nestjs/schedule` | Cron scheduler                      | Runs periodic cleanup tasks matching Laravel Artisan scheduled commands   | **Essential**        | In-process timer system for chat expiration, notification triggers, and session resets. |

### 3.9 Logging, Health & Monitoring

| Package Name                              | Purpose                 | Why It Is Needed                                                                      | Essential / Optional | Hostinger Hosting Considerations                                                      |
| ----------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------- |
| `nestjs-pino`, `pino-http`, `pino-pretty` | Structured JSON logger  | High-performance request and application logging                                      | **Essential**        | Much faster than standard Nest logger; outputs structured logs for PM2 and logrotate. |
| `@nestjs/terminus`                        | Health check controller | Exposes `/health` endpoint checking DB connection, Redis ping, memory, and disk space | **Essential**        | Used by uptime monitors and Hostinger monitoring tools.                               |

---

## 4. NestJS Module Breakdown & Architecture

The application will be partitioned into distinct domain modules under `src/modules/`:

```
src/
├── app.module.ts                      # Root application module
├── main.ts                            # Bootstrap entrypoint (Pipes, Filters, Interceptors, Swagger)
├── common/                            # Shared cross-cutting concerns
│   ├── decorators/                    # @CurrentUser(), @Roles(), @Permissions(), @Public()
│   ├── filters/                       # HttpExceptionFilter (Standard envelope formatting)
│   ├── guards/                        # JwtAuthGuard, RolesGuard, UserStatusGuard
│   ├── interceptors/                  # TransformResponseInterceptor, LoggingInterceptor
│   ├── middleware/                    # MustHaveChatMiddleware, PreventPendingMessageMiddleware
│   └── utils/                         # StringHelper, ZodiacCalculator
├── config/                            # Environment validation & configuration
├── database/                          # DatabaseModule & PrismaService
├── modules/
│   ├── auth/                          # Authentication, OTP, Google OAuth, Password Reset
│   ├── users/                         # User accounts, preferences, profile management
│   ├── media/                         # File uploads, Sharp optimization, media management
│   ├── discovery/                     # Serendipitous discovery session engine, Cute (Hearts)
│   ├── chat/                          # 1-on-1 conversations, slot enforcement, message persistence
│   ├── explore/                       # Channels, Articles, Views (Reactions), Bookmarks
│   ├── notifications/                 # In-app notifications & unread state
│   ├── payments/                      # Paystack initialization, verify, webhook handling
│   ├── admin/                         # Admin auth, user moderation, staff RBAC, metrics
│   ├── real-time/                     # WebSockets gateway / Soketi broadcasting
│   ├── email/                         # Nodemailer + Handlebars mail service
│   ├── queues/                        # BullMQ processors (Email, Notifications)
│   └── health/                        # Terminus health checks
```

---

### Detailed Module Specifications

#### 1. AuthModule

- **Responsibilities:** User registration, password hashing, email OTP verification, password recovery, Google ID token authentication, access token issuance, token revocation.
- **Controllers & Endpoints:**
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `POST /api/v1/auth/email/resend`
  - `POST /api/v1/auth/email/verify`
  - `POST /api/v1/auth/password/forgot`
  - `POST /api/v1/auth/password/verify`
  - `PUT /api/v1/auth/password/reset`
  - `POST /api/v1/auth/authenticate` (Google OAuth)
  - `POST /api/v1/logout`
- **Dependencies:** `PrismaModule`, `EmailModule`, `JwtModule`, `ConfigModule`.

#### 2. UsersModule

- **Responsibilities:** Managing user profile fields, preferences (age, faith, location, zodiac), password change, account deactivation/deletion, user status verification.
- **Controllers & Endpoints:**
  - `GET /api/v1/user/`
  - `PUT /api/v1/user/`
  - `PUT /api/v1/onboarding/profile` (Compatibility alias)
  - `POST /api/v1/user/password`
  - `GET /api/v1/user/{user_id}/users` (Connected user profile via `MustHaveChatGuard`)
  - `POST /api/v1/user/preference`
  - `PUT /api/v1/user/preference`
  - `GET /api/v1/user/preference`
  - `DELETE /api/v1/user/delete`
- **Business Logic Highlights:** Automatically calculates Zodiac sign from `dob` if not provided. Enforces minimum age 21.

#### 3. MediaModule

- **Responsibilities:** Secure multipart file uploads, mime-type validation, image compression via Sharp, max 5 media files limit enforcement, setting avatars and cover photos.
- **Controllers & Endpoints:**
  - `POST /api/v1/user/file` (Profile / Selfie upload)
  - `POST /api/v1/user/media`
  - `GET /api/v1/user/media`
  - `GET /api/v1/user/media/{id}`
  - `POST /api/v1/user/media/{id}`
  - `DELETE /api/v1/user/media/{id}`
  - `GET /api/v1/user/media/{user_id}` (Connected third-user media)
  - `POST /api/v1/user/media_profile` (Set active avatar/cover)
- **Business Logic Highlights:** Enforces invariant: profile avatar + cover pic + media uploads cannot exceed 5 total items. Resizes images to standard WebP formats.

#### 4. DiscoveryModule (Matching)

- **Responsibilities:** Managing daily discovery sessions, 30-second active timer window, 24-hour session cadence, matching algorithm (filtering opposite gender, age range, location, faith, excluding popular >10 hearts, excluding blocked users), handling Cute (Heart) actions.
- **Controllers & Endpoints:**
  - `POST /api/v1/matching/check-session`
  - `POST /api/v1/matching/session`
  - `GET /api/v1/matching/fabulous-five` (Returns discovery candidates)
  - `POST /api/v1/matching/heart/{matchedUserId}` (Cute / Un-Cute)
  - `POST /api/v1/session/reset` (Compatibility reset)
- **Business Logic Highlights:**
  - Cute is strictly private: updates `hearts` table, sends zero notifications, consumes zero slots.
  - Configurable candidate count (defaulting to 7 candidates per Serendipitous Seven specifications while matching frontend expectations).

#### 5. ChatModule

- **Responsibilities:** Initiating connections (Ask Her Name flow), enforcing the 2-slot active conversation invariant, opening message handling, conversation acceptance, text messaging, message pagination, blocking, reporting, chat expiration.
- **Controllers & Endpoints:**
  - `GET /api/v1/chat/` (Active chat list with last message and unread count)
  - `POST /api/v1/chat/know-more/{receiverId}` (Ask Her Name initiation)
  - `POST /api/v1/chat/accept` (Accept request)
  - `POST /api/v1/chat/send` (Send message)
  - `GET /api/v1/chat/messages/{chatId}` (Paginated message history)
  - `POST /api/v1/chat/{chatId}/block`
  - `POST /api/v1/chat/{chatId}/unblock`
  - `POST /api/v1/chat/report`
  - `DELETE /api/v1/chat/{chatId}`
  - `POST /api/v1/chat/random-chat`
- **Business Logic Highlights:**
  - **Slot Invariant:** Initiating a chat immediately consumes 1 of 2 slots for the man. The woman consumes 0 slots until she accepts.
  - **Expiry Invariant:** Chat expires exactly 47 hours, 59 minutes, 59 seconds after discovery session opens.
  - **Message Gate:** While pending, only 1 message from the initiator is permitted; subsequent messages return 204 or are rejected.
  - **Real-Time Dispatch:** Messages trigger real-time event broadcast via WebSocket/Soketi and push email notifications asynchronously.

#### 6. ExploreModule

- **Responsibilities:** Channel listing and management, Explore articles curation, Like/Unlike reactions (Views), bookmarking, search.
- **Controllers & Endpoints:**
  - `GET /api/v1/channel/`
  - `GET /api/v1/channel/{id}`
  - `POST /api/v1/channel/favorite/{channelId}`
  - `GET /api/v1/channel/favorite`
  - `GET /api/v1/explore/` (Paginated feed)
  - `GET /api/v1/explore/{id}`
  - `GET /api/v1/explore/search`
  - `POST /api/v1/explore/react/{articleId}` (Like, Unlike, Clear)
  - `POST /api/v1/explore/book-mark/{articleId}`
  - `DELETE /api/v1/explore/book-mark/{articleId}`
  - `GET /api/v1/explore/book-mark`
  - `GET /api/v1/user/reactions` (Views feed)
  - `GET /api/v1/user/reactions/{user_id}` (Connected third-user Views)
- **Business Logic Highlights:** Bookmarks are strictly private. Views only expose public Like/Unlike reactions.

#### 7. NotificationsModule

- **Responsibilities:** In-app notification delivery, tracking read/unread status, bulk read updates.
- **Controllers & Endpoints:**
  - `GET /api/v1/user/notifications`
  - `GET /api/v1/user/unread/notifications`
  - `PUT /api/v1/user/notifications/{id}`
  - `PUT /api/v1/user/notifications` (Mark all read)

#### 8. PaymentsModule

- **Responsibilities:** Paystack transaction initialization for the ₦1,000 lifetime verification fee, callback verification, webhook verification, updating `user.paid = true`.
- **Controllers & Endpoints:**
  - `POST /api/v1/payment/init`
  - `GET /api/v1/payment/payments`
  - `GET /api/v1/payment/callback` (Redirect handler)
  - `POST /api/v1/payment/webhook` (HMAC SHA512 signature verified)
  - `GET /api/v1/subscription/my-plan` (Compatibility stub)
  - `GET /api/v1/subscription/plans` (Compatibility stub)
  - `GET /api/v1/subscription/cancel` (Compatibility stub)

#### 9. AdminModule

- **Responsibilities:** Admin authentication, RBAC authorization, user account review/approval/suspension, staff management, Explore channel/post curation, dashboard analytics overview.
- **Controllers & Endpoints:**
  - `GET /api/v1/admin/` (List all users)
  - `GET /api/v1/admin/overview` (Dashboard stats)
  - `GET /api/v1/admin/{user_id}/users` (Inspect user)
  - `GET /api/v1/admin/media/{user_id}` (Inspect user media)
  - `PUT /api/v1/admin/action/{user_id}` (Approve / Suspend / Un-Suspend / Un-Approve)
  - `DELETE /api/v1/admin/{user_id}` (Delete user)
  - `POST /api/v1/admin/create` (Create staff account)
  - `POST /api/v1/admin/notify` (Send profile reminder email)
  - `GET /api/v1/admin/staffs` (List staff accounts)
  - `GET /api/v1/admin/staff/{id}`
  - `PUT /api/v1/admin/activate-staff`
  - `PUT /api/v1/admin/deactivate-staff`
  - `DELETE /api/v1/admin/delete-staff`
  - `PUT /api/v1/admin/update-role`
  - `GET /api/v1/admin/{user_id}/activities`
  - `POST /api/v1/channel/` (Create channel)
  - `PUT /api/v1/channel/{id}` (Update channel)
  - `DELETE /api/v1/channel/{id}` (Delete channel)
  - `GET /api/v1/channel/channels` (Channels with post count)
  - `POST /api/v1/explore/` (Create article)
  - `POST /api/v1/explore/{articleId}` (Update article)
  - `DELETE /api/v1/explore/{articleId}` (Delete article)

#### 10. Schedulers & Background Workers

- **Scheduled Cron Jobs (using `@nestjs/schedule`):**
  - `@Cron('* * * * *') handleExpiringChats()`: Runs every minute; notifies users whose chats expire in 2 hours and 1 hour.
  - `@Cron('*/10 * * * *') handleExpiredChats()`: Runs every 10 minutes; marks chats past `expires_at` as expired.
  - `@Cron('*/10 * * * *') handleDeletePendingChats()`: Runs every 10 minutes; cleans up pending requests older than 24 hours.
- **BullMQ Workers:**
  - `EmailQueueProcessor`: Processes outgoing transactional emails with automatic retry on network failure.
  - `ArticleNotificationProcessor`: Asynchronously notifies subscribers when an admin publishes a new article.
