# Feelinz Backend — Module Specifications, Integration Matrix & Workflows

## Executive Summary

This specification defines the architectural blueprint for implementing the Feelinz NestJS backend. It documents:

1. **Implementation flows and responsibilities** for every module.
2. **Module dependencies and integration points**.
3. **Cross-module business workflows** covering all product invariants.
4. **The recommended dependency-ordered implementation sequence**.

---

## 1. Architectural Patterns & Conventions

### 1.1 Layered Architecture Pattern

Each domain module adheres to a strict four-layer separation:

```
[HTTP / Gateway Layer] -> Controllers / WebSocket Gateways / Webhook Handlers
        │ (DTO Validation & Guard Checks)
[Application Layer]    -> Services / Orchestrators / Command Handlers
        │ (Domain Logic & Transaction Control)
[Domain / Data Layer]  -> Mongoose Models / Schemas / MongoDB
        │
[Infrastructure Layer] -> Redis, BullMQ, Hostinger SMTP, Local Disk Storage, Paystack
```

### 1.2 Global Response Contract

Every endpoint without exception returns the standard three-field envelope:

```typescript
interface ApiResponse<T = any> {
	message: string;
	status: number; // HTTP status code (e.g. 200, 201, 400, 401, 403, 404)
	data: T | null;
}
```

Paginated responses place Laravel-compatible pagination metadata directly within the `data` field to preserve complete frontend compatibility.

---

## 2. Module Specifications: Implementation Flow & Responsibilities

```mermaid
graph TD
    subgraph Core Modules
        Auth[AuthModule]
        Users[UsersModule]
        Media[MediaModule]
        Discovery[DiscoveryModule]
        Chat[ChatModule]
        Explore[ExploreModule]
        Notifications[NotificationsModule]
    end

    subgraph Admin Modules
        AdminAuth[AdminAuthModule]
        AdminUsers[AdminUsersModule]
        AdminContent[AdminContentModule]
        AdminStaff[AdminStaffModule]
        AdminDashboard[AdminDashboardModule]
    end

    subgraph Supporting Infrastructure
        Config[ConfigModule]
        Database[DatabaseModule - Mongoose/MongoDB]
        Email[EmailModule - Handlebars/SMTP]
        RealTime[RealTimeModule - Soketi/WS]
        Storage[StorageModule - Sharp/Disk]
        Payments[PaymentsModule - Paystack]
        Queues[QueuesModule - BullMQ/Redis]
        Health[HealthModule - Terminus]
    end

    Auth --> Database
    Auth --> Email
    Auth --> Queues
    Users --> Database
    Media --> Storage
    Media --> Database
    Discovery --> Database
    Discovery --> Users
    Chat --> Database
    Chat --> RealTime
    Chat --> Queues
    Chat --> Notifications
    Explore --> Database
    Payments --> Database
    Payments --> Queues
    AdminUsers --> Database
    AdminContent --> Database
    AdminStaff --> Database
```

---

### 2.1 Core Domain Modules

#### 1. AuthModule

- **Primary Responsibilities:**
  - User registration, password hashing (12 bcrypt rounds), and initial role assignment (`User`).
  - 6-digit numeric email OTP token generation, expiration tracking (15 minutes), and verification.
  - Password recovery: token generation, verification, and authenticated password reset.
  - Google OAuth ID token verification via `google-auth-library`.
  - JWT token issuance (`accessToken`, `passwordResetToken`), validation, and logout revocation.
  - Rate limiting (throttling): login (5/min), register (5/min), email/password (3/min).
- **Controllers & Endpoints:**
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `POST /api/v1/auth/email/resend`
  - `POST /api/v1/auth/email/verify`
  - `POST /api/v1/auth/password/forgot`
  - `POST /api/v1/auth/password/verify`
  - `PUT /api/v1/auth/password/reset`
  - `POST /api/v1/auth/authenticate`
  - `GET /api/v1/login-with-google` (Redirect compatibility)
  - `POST /api/v1/logout`
- **Implementation Flow (e.g. User Registration):**
  1. `AuthController.register()` receives and validates `RegisterDto` via `ValidationPipe`.
  2. `AuthService.register()` checks if email already exists in `users` table; if so, throws `ConflictException` (409).
  3. Hashes password using `bcrypt.hash(password, 12)`.
  4. Generates a new user record in PostgreSQL via `prisma.user.create()`.
  5. Generates a cryptographically random 6-digit OTP token and persists it in `email_verifications` with `expires_at = now() + 15m`.
  6. Dispatches an `EmailJob` (`EMAIL_VERIFICATION`) to BullMQ queue.
  7. Returns `UserDto` inside the `SuccessResponse("User created successfully", 200, user)`.
- **Exported Providers:** `AuthService`, `JwtAuthGuard`, `RolesGuard`.

#### 2. UsersModule

- **Primary Responsibilities:**
  - Fetching authenticated user profile (`GET /api/v1/user/`).
  - Updating user demographics, location, occupation, and bio (`PUT /api/v1/user/`, `PUT /api/v1/onboarding/profile`).
  - Age restriction enforcement: Validates user is **21 or older** based on `dob`.
  - Automatic Zodiac sign calculation from `dob` via `StringHelper.getZodiacSign()`.
  - Managing user preferences (min_age, max_age, height, size, location, faith, zodiac).
  - Password changes for authenticated users (`POST /api/v1/user/password`).
  - Account deletion with cascading cleanup (`DELETE /api/v1/user/delete`).
  - Progressive disclosure profile inspection for third parties (`GET /api/v1/user/{user_id}/users`) guarded by `MustHaveChatGuard`.
- **Implementation Flow (Profile Update & Review Trigger):**
  1. `UsersController.updateProfile()` receives `UpdateProfileDto`.
  2. `UsersService.update()` calculates age; if `< 21`, throws `BadRequestException("Users must be 21 or older")`.
  3. If `dob` changed, automatically computes and assigns `zodiac`.
  4. If declared `gender` changed, sets `status = 'inactive'` (resets verification to pending review per invariant).
  5. Updates `users` and `user_preferences` via Mongoose models.
  6. Returns updated profile.

#### 3. MediaModule

- **Primary Responsibilities:**
  - Receiving multipart image uploads via Multer.
  - Image optimization via Sharp: resizes, strips metadata, converts to WebP.
  - Storage persistence in `/var/www/feelinz-storage/` (with subdirectories: `avatars/`, `selfies/`, `media/`).
  - Enforcing media invariant: Total files (`avatar` + `cover_pic` + `media` uploads) **must not exceed 5**.
  - Changing profile photo: sets account `status = 'inactive'` (triggers admin re-review invariant).
  - Setting active profile avatar or cover photo (`POST /api/v1/user/media_profile`).
- **Implementation Flow (Media Upload):**
  1. `MediaController.uploadMedia()` intercepts file via `@UseInterceptors(FileInterceptor('file'))`.
  2. `MediaService` counts existing media items: `avatarCount + coverCount + user.media.count()`.
  3. If count `>= 5`, rejects immediately with `403 Forbidden ("You are only allowed to upload a total of 5 media files")`.
  4. Passes buffer to `StorageService.processAndSave(file, 'media')` which compresses image to WebP format.
  5. Creates record in `media` table.
  6. Returns media DTO with public URL `https://api.feelinz.app/storage/media/<hash>.webp`.

#### 4. DiscoveryModule (Matching Engine)

- **Primary Responsibilities:**
  - Discovery session state machine (`checkSessionStatus`, `createMatchingSession`).
  - Enforcing 30-second session window and 24-hour cooldown timer.
  - Matching algorithm: filters opposite gender, verified status (`is_verified = true`), active account (`status = 'active'`), age/faith/state preferences, and excludes popular profiles (>10 hearts) and blocked users.
  - Initial presentation privacy: Exposes **photo and occupation only**; conceals full name, age, exact location, and bio.
  - Cute (Heart) action: Toggles private interest without notification or slot consumption.
- **Implementation Flow (Session State & Curation):**
  1. `DiscoveryController.checkSession()` queries `matching_sessions` for the user.
  2. If session exists and `now() < session_end`, returns `{ status: "active", countdown: remaining_seconds }`.
  3. If session expired but within 24h cooldown, returns `{ status: "expired", countdown: remaining_cooldown }`.
  4. If cooldown elapsed (or no session exists), returns `{ status: "ready", countdown: "00:00:00" }`.
  5. `createMatchingSession()` starts a new 30-second session: sets `session_start = now()`, `session_end = now() + 30s`, `expired_time = session_end + 24h`.
  6. `getDiscoveryCandidates()` generates 7 curated candidates (Serendipitous Seven) and logs them in `matched_profiles`.

#### 5. ChatModule (Conversations, Hellos & Expiry)

- **Primary Responsibilities:**
  - Initiating connections via **Ask Her Name** (`POST /api/v1/chat/know-more/{receiverId}`).
  - Enforcing the **two-slot conversation limit** per user.
  - Man slot accounting: Ask Her Name immediately opens a thread consuming 1 of his 2 slots.
  - Woman slot accounting: Unaccepted request in Notifications consumes 0 slots; accepting consumes 1 slot.
  - Opening message gate: Man can send exactly 1 Hello message while pending; subsequent messages return 204 or are blocked.
  - Woman acceptance: Reveals opening message, unlocks mutual connected profiles, activates chat.
  - Fixed 47:59:59 expiration: Schedulers notify expiring chats (at 2h and 1h) and permanently close expired chats.
  - Real-time message dispatch via WebSocket and push/email notifications.
  - Blocking, unblocking, reporting, and deleting chats.
- **Implementation Flow (Ask Her Name & Hello):**
  1. Man calls `POST /api/v1/chat/know-more/{womanId}`.
  2. `ChatService` checks man's active chat count: `count(chats where user_one or user_two = manId and status in ['active', 'pending'] and expires_at > now())`.
  3. If count `>= 2`, rejects with `403 Forbidden ("You have reached your 2-conversation limit")`.
  4. Creates chat record: `user_one = manId`, `user_two = womanId`, `status = 'pending'`, `expires_at = discoverySession.created_at + 47h 59m 59s`.
  5. Dispatches `NewRequestNotification` to woman.
  6. Returns `{ chat, her_first_name }`. Her full connected profile remains locked to him.
  7. Man calls `POST /api/v1/chat/send` with opening message. `PreventPendingMessageMiddleware` permits exactly this first message.
  8. Message is persisted, but hidden from the woman's view until she accepts.

#### 6. ExploreModule

- **Primary Responsibilities:**
  - Listing channels and article posts with pagination and keyword search.
  - Like/Unlike reactions on articles.
  - Managing public **Views** feed derived from article reactions (`GET /api/v1/user/reactions`).
  - Managing private **Bookmarks** (`POST /api/v1/explore/book-mark/{id}`, `GET /api/v1/explore/book-mark`).
  - Strict privacy enforcement: **Bookmarks never appear in Views.**
- **Implementation Flow (Views Reaction):**
  1. User calls `POST /api/v1/explore/react/{articleId}` with `{ type: "like" | "unlike" | "Clear" }`.
  2. `ExploreService` updates or deletes the `Reaction` record within a transaction.
  3. If user views another profile (`GET /api/v1/user/reactions/{userId}`), `MustHaveChatGuard` validates active chat connection.
  4. Returns public reactions without exposing private bookmarks.

#### 7. NotificationsModule

- **Primary Responsibilities:**
  - Generating and storing in-app notifications (`notifications` table: type, notifiable_id, data JSON, read_at).
  - Retrieving notifications with pagination and unread counts.
  - Marking single or all notifications as read (`PUT /api/v1/user/notifications/{id}`, `PUT /api/v1/user/notifications`).

---

### 2.2 Supporting Infrastructure Modules

#### 8. DatabaseModule (Mongoose)

- **Primary Responsibilities:** Encapsulates the Mongoose connection lifecycle, schema registrations, indexing, and MongoDB transactions.
- **Exported Providers:** Mongoose models (`User`, `UserPreference`, `Media`, `ExploreArticle`, `ExploreChannel`, `Reaction`, `Bookmark`, `Chat`, `Message`, `MatchingSession`, `Payment`, etc.).

#### 9. EmailModule

- **Primary Responsibilities:**
  - Nodemailer transport connected to Hostinger SMTP (`smtp.hostinger.com:465`).
  - Compiling Handlebars templates matching the 10 Laravel Blade email notifications (`signupNotification`, `ActivationNotification`, `ChatRequestNotification`, `ChatAcceptNotification`, `welcomeUser`, etc.).
  - Providing `sendMail(to, subject, templateName, context)` method.

#### 10. RealTimeModule

- **Primary Responsibilities:**
  - Manages real-time message broadcasting over Pusher/Reverb protocol via Soketi or NestJS WebSocket Gateway.
  - Exposes channel authentication endpoint `POST /api/broadcasting/auth` validating user participation in `private-chat.{chatId}`.
  - Broadcasts `ChatMessageSent` event when a message is persisted.

#### 11. StorageModule

- **Primary Responsibilities:**
  - Disk operations on Hostinger VPS filesystem (`/var/www/feelinz-storage/`).
  - Sharp processing: WebP conversion, dimension limits, quality optimization.
  - File deletion and path resolution.

#### 12. PaymentsModule

- **Primary Responsibilities:**
  - Paystack SDK integration.
  - Initializing ₦1,000 one-time lifetime verification fee (`POST /api/v1/payment/init`).
  - Callback verification endpoint (`GET /api/v1/payment/callback`).
  - Webhook endpoint (`POST /api/v1/payment/webhook`) with HMAC SHA512 signature validation.
  - Marking `user.paid = true` and dispatching Welcome Email.
  - Providing compatibility stubs for `/subscription/*` endpoints.

#### 13. QueuesModule (BullMQ)

- **Primary Responsibilities:**
  - Asynchronous background processing for emails, article notification broadcasts, and heavy operations.
  - Built-in retry with exponential backoff on network failure.

#### 14. Admin Modules (AdminAuth, AdminUsers, AdminContent, AdminStaff, AdminDashboard)

- **Primary Responsibilities:**
  - Admin login and RBAC verification (`Admin`, `Moderator`, `Monitor`, `ContentManager`).
  - User review: Approve, Suspend, Un-Suspend, Un-Approve (`PUT /api/v1/admin/action/{id}`).
  - Staff management: Create staff, assign access level, activate/deactivate, delete.
  - Content moderation: Create, update, delete channels and explore articles.
  - Dashboard analytics overview (`GET /api/v1/admin/overview`).

---

## 3. Module Dependencies & Integration Matrix

| Module                    | Directly Depends On (Imports)                                                            | Integration Points / Events Emitted                         | Consumed By                                       |
| ------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------- |
| **`AuthModule`**          | `DatabaseModule`, `EmailModule`, `QueuesModule`, `ConfigModule`                          | Emits `UserRegisteredEvent`, calls `EmailQueue`             | Core API                                          |
| **`UsersModule`**         | `DatabaseModule`, `MediaModule`                                                          | Updates user status, recalculates zodiac                    | `AuthModule`, `DiscoveryModule`, `ChatModule`     |
| **`MediaModule`**         | `DatabaseModule`, `StorageModule`, `UsersModule`                                         | Resets user verification on photo change                    | `UsersModule`, `AdminUsersModule`                 |
| **`DiscoveryModule`**     | `DatabaseModule`, `UsersModule`                                                          | Creates `MatchingSession`, toggles `Heart`                  | `ChatModule`, Client App                          |
| **`ChatModule`**          | `DatabaseModule`, `RealTimeModule`, `QueuesModule`, `NotificationsModule`, `UsersModule` | Emits `ChatMessageSent`, triggers `ChatRequestNotification` | Client App, Admin Moderation                      |
| **`ExploreModule`**       | `DatabaseModule`, `StorageModule`, `QueuesModule`                                        | Dispatches `NewArticleNotification` job                     | Client App, `AdminContentModule`                  |
| **`NotificationsModule`** | `DatabaseModule`                                                                         | Writes in-app notifications                                 | `ChatModule`, `ExploreModule`, `AdminUsersModule` |
| **`PaymentsModule`**      | `DatabaseModule`, `QueuesModule`, `ConfigModule`                                         | Updates `user.paid = true`, dispatches welcome email        | Client App                                        |
| **`AdminModule`**         | `DatabaseModule`, `EmailModule`, `QueuesModule`, `UsersModule`, `ExploreModule`          | Manages staff, updates account statuses                     | `feelingz-admin`                                  |
| **`RealTimeModule`**      | `DatabaseModule`, `ConfigModule`                                                         | Authorizes `private-chat.{chatId}`                          | `ChatModule`                                      |
| **`EmailModule`**         | `ConfigModule`                                                                           | Sends SMTP emails via Hostinger                             | `QueuesModule`                                    |
| **`QueuesModule`**        | `EmailModule`, `NotificationsModule`                                                     | Executes async jobs                                         | `AuthModule`, `ChatModule`, `PaymentsModule`      |

---

## 4. Cross-Module Business Workflows

### 4.1 Workflow 1: User Onboarding, OTP Verification & Lifetime Fee Payment

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Client App)
    participant Auth as AuthModule
    participant Queue as QueuesModule (BullMQ)
    participant Email as EmailModule (SMTP)
    participant Users as UsersModule
    participant Pay as PaymentsModule
    participant Paystack as Paystack Gateway
    participant DB as Prisma / Database

    User->>Auth: POST /api/v1/auth/register (email, password)
    Auth->>DB: Create User (status: 'inactive', is_verified: false)
    Auth->>DB: Store 6-digit OTP in email_verifications (15m expiry)
    Auth->>Queue: Add EmailJob (EMAIL_VERIFICATION)
    Queue->>Email: Render signupNotification.hbs & send SMTP
    Auth-->>User: 200 OK { user }

    User->>Auth: POST /api/v1/auth/email/verify (user_id, token)
    Auth->>DB: Validate OTP, delete token, set is_verified = true
    Auth-->>User: 200 OK { token, user }

    User->>Users: PUT /api/v1/onboarding/profile (first_name, dob, gender, location, etc.)
    Users->>DB: Validate age >= 21, compute zodiac, update user
    Users-->>User: 200 OK { user }

    User->>Pay: POST /api/v1/payment/init (email, amount: 1000)
    Pay->>Paystack: Initialize transaction (100,000 kobo)
    Paystack-->>Pay: Authorization URL & Reference
    Pay->>DB: Insert Payment record (status: 'pending')
    Pay-->>User: 200 OK { authorization_url, reference }

    User->>Paystack: Completes ₦1,000 payment
    Paystack->>Pay: POST /api/v1/payment/webhook (HMAC SHA512 signature)
    Pay->>DB: Verify signature, set payment.status = 'success'
    Pay->>DB: Update user.paid = true
    Pay->>Queue: Add EmailJob (WELCOME_USER)
    Queue->>Email: Send welcomeUser.hbs
    Pay-->>Paystack: 200 OK
```

---

### 4.2 Workflow 2: Serendipitous Seven Discovery & Cute Cycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User (Client App)
    participant Disc as DiscoveryModule
    participant DB as Prisma / Database

    User->>Disc: POST /api/v1/matching/check-session
    Disc->>DB: Query latest matching_sessions
    alt Session ready (24h cooldown elapsed)
        Disc-->>User: 200 OK { status: "ready", countdown: "00:00:00" }
        User->>Disc: POST /api/v1/matching/session
        Disc->>DB: Set session_start = now(), session_end = now() + 30s, expired_time = now() + 24h 30s
        Disc-->>User: 200 OK { message: "Matching session started", countdown: 30 }

        User->>Disc: GET /api/v1/matching/fabulous-five
        Disc->>DB: Query verified, active, opposite gender candidates matching preferences (limit 7)
        Note over Disc: Conceals name, age, location, bio.<br/>Exposes only approved photo and occupation.
        Disc-->>User: 200 OK [ 7 Candidate Profiles ]

        opt User expresses interest (Cute)
            User->>Disc: POST /api/v1/matching/heart/{candidateId} { type: "Heart" }
            Disc->>DB: Insert record in hearts table
            Note over Disc: Strictly private: 0 notifications,<br/>0 slots consumed, no chat opened.
            Disc-->>User: 200 OK { message: "Hearted successfully" }
        end
    else 30s window active
        Disc-->>User: 200 OK { status: "active", countdown: "00:00:18" }
    else In 24h cooldown
        Disc-->>User: 200 OK { status: "expired", countdown: "18:42:10" }
    end
```

---

### 4.3 Workflow 3: Ask Her Name, Opening Hello & Slot Accounting Flow

```mermaid
sequenceDiagram
    autonumber
    actor Man as Man (Initiator)
    actor Woman as Woman (Recipient)
    participant Chat as ChatModule
    participant RealTime as RealTimeModule (WS)
    participant Notif as NotificationsModule
    participant Queue as QueuesModule
    participant DB as Prisma / Database

    Man->>Chat: POST /api/v1/chat/know-more/{womanId}
    Chat->>DB: Count Man's active chats (status in ['active', 'pending'] and unexpired)
    alt Man has >= 2 active chats
        Chat-->>Man: 403 Forbidden ("You have reached your 2-conversation limit")
    else Slot available
        Chat->>DB: Create Chat (status: 'pending', expires_at = discoverySession.created_at + 47h 59m 59s)
        Note over Chat: Consumes 1 of his 2 slots immediately.<br/>Consumes 0 slots for Woman.
        Chat->>DB: Query woman's first name
        Chat->>Notif: Create in-app notification for Woman (shows his photo, name, occupation, Views)
        Chat->>Queue: Add EmailJob (CHAT_REQUEST)
        Chat-->>Man: 200 OK { chat_id, her_first_name }

        Man->>Chat: POST /api/v1/chat/send { chat_id, message: "Hello!" }
        Chat->>DB: Persist opening message
        Note over Chat: His opening message is stored but HIDDEN from Woman until she accepts.
        Chat-->>Man: 200 OK { message }

        Woman->>Chat: Inspects request in Notifications
        opt Woman decides to connect
            Woman->>Chat: POST /api/v1/chat/accept { chat_id }
            Chat->>DB: Count Woman's active chats
            alt Woman already has 2 active chats
                Note over Chat: Client prompts warning: accepting closes oldest chat.
                Chat->>DB: Auto-closes oldest active chat
            end
            Chat->>DB: Update Chat status = 'active'
            Note over Chat: Consumes 1 of her 2 slots.<br/>Mutual connected profiles unlocked.<br/>Opening message revealed to Woman.
            Chat->>RealTime: Broadcast ChatAccepted event
            Chat->>Queue: Add EmailJob (CHAT_ACCEPT)
            Chat-->>Woman: 200 OK { chat }
        end
    end
```

---

### 4.4 Workflow 4: Real-Time Messaging & Echo Protocol Integration

```mermaid
sequenceDiagram
    autonumber
    actor Sender as Sender (Client)
    actor Receiver as Receiver (Client)
    participant WSGateway as RealTimeModule (Soketi / Gateway)
    participant Chat as ChatModule
    participant DB as Prisma / Database

    Sender->>WSGateway: POST /api/broadcasting/auth { socket_id, channel_name: "private-chat.{chatId}" }
    WSGateway->>DB: Validate JWT & verify user is participant in chat
    WSGateway-->>Sender: 200 OK { auth: "pusher_signature" }

    Receiver->>WSGateway: Subscribes to private-chat.{chatId}

    Sender->>Chat: POST /api/v1/chat/send { chat_id, message: "How are you?" }
    Chat->>DB: Validate user in chat, chat is active, sender not blocked
    Chat->>DB: Save Message (sender_id, content, type: 'text')
    Chat->>WSGateway: Publish ChatMessageSent on private-chat.{chatId}
    WSGateway-->>Receiver: WebSocket event 'ChatMessageSent' { id, chat_id, sender_id, content, created_at }
    Chat-->>Sender: 200 OK { message }
```

---

### 4.5 Workflow 5: Fixed Conversation Expiration (47:59:59)

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as NestJS Scheduler (@Cron)
    participant DB as Prisma / Database
    participant Queue as QueuesModule
    participant Email as EmailModule

    loop Every Minute: chats:notify-expiring
        Scheduler->>DB: Query active chats expiring between 119m-120m and 59m-60m
        DB-->>Scheduler: [ Expiring Chats ]
        loop For each expiring chat
            Scheduler->>Queue: Add EmailJob (CHAT_EXPIRING_SOON)
            Queue->>Email: Send chat_expiring_notification.hbs
        end
    end

    loop Every 10 Minutes: chats:expire
        Scheduler->>DB: Query chats where expires_at < now() and status in ['active', 'pending']
        DB-->>Scheduler: [ Expired Chats ]
        Scheduler->>DB: Update status = 'expired'
        Note over Scheduler: Permanent expiry. Chat disappears from active views.<br/>Cannot be reopened or reconnected.
    end

    loop Every 10 Minutes: chats:delete-pending
        Scheduler->>DB: Delete pending chats older than 24 hours without response
    end
```

---

### 4.6 Workflow 6: Progressive Disclosure & Views Privacy Enforcement

```mermaid
sequenceDiagram
    autonumber
    actor UserA as User A
    actor UserB as User B
    participant Explore as ExploreModule
    participant Users as UsersModule
    participant Guard as MustHaveChatGuard
    participant DB as Prisma / Database

    UserA->>Explore: POST /api/v1/explore/react/12 { type: "like" }
    Explore->>DB: Save reaction in reactions table
    UserA->>Explore: POST /api/v1/explore/book-mark/15
    Explore->>DB: Save bookmark in bookmarks table

    Note over UserB,Guard: User B attempts to view User A's reactions (Views)
    UserB->>Users: GET /api/v1/user/reactions/{userA_id}
    Users->>Guard: Validate access permissions
    Guard->>DB: Check chat relationship between User B and User A
    alt No chat exists OR chat is expired
        Guard-->>UserB: 403 Forbidden ("Sorry, this connection no longer exists")
    else Pending request and User B is recipient (Woman inspecting man)
        Guard->>Users: Allow access
        Users->>DB: Query User A's public reactions
        Note over Users: Strictly excludes bookmarks!
        Users-->>UserB: 200 OK [ User A's Views Reactions ]
    else Active chat exists
        Guard->>Users: Allow access
        Users->>DB: Query User A's public reactions
        Users-->>UserB: 200 OK [ User A's Views Reactions ]
    end
```

---

### 4.7 Workflow 7: Profile Re-Review & Admin Moderation Cycle

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    actor Admin as Admin (feelingz-admin)
    participant Media as MediaModule
    participant AdminMod as AdminUsersModule
    participant Queue as QueuesModule
    participant Email as EmailModule
    participant DB as Prisma / Database

    User->>Media: Uploads new profile photo
    Media->>DB: Save new avatar
    Media->>DB: Update user.status = 'inactive' (Trigger re-review invariant)
    Media-->>User: 200 OK { message: "Photo updated. Account under review." }

    Note over Admin,AdminMod: Admin logs into feelingz-admin dashboard
    Admin->>AdminMod: GET /api/v1/admin/ (Lists users with status: 'inactive')
    AdminMod-->>Admin: [ Inactive Users ]
    Admin->>AdminMod: GET /api/v1/admin/media/{userId}
    AdminMod-->>Admin: [ User Avatars & Selfies ]

    alt Admin Approves Photo
        Admin->>AdminMod: PUT /api/v1/admin/action/{userId} { email, type: "Approve" }
        AdminMod->>DB: Update user.status = 'active'
        AdminMod->>Queue: Add EmailJob (ACTIVATION)
        Queue->>Email: Send ActivationNotification.hbs
        AdminMod-->>Admin: 200 OK { message: "Profile Approved successfully" }
    else Admin Suspends Account
        Admin->>AdminMod: PUT /api/v1/admin/action/{userId} { email, type: "Suspend" }
        AdminMod->>DB: Update user.status = 'banned'
        AdminMod->>Queue: Add EmailJob (SUSPEND)
        Queue->>Email: Send SuspendNotification.hbs
        AdminMod-->>Admin: 200 OK { message: "Profile Suspended successfully" }
    end
```

---

## 5. Recommended Implementation Sequence

To avoid circular dependencies, ensure high testability, and maintain clean boundaries, implementation should follow these 8 dependency-ordered waves:

```mermaid
graph LR
    Wave1[Wave 1:<br/>Foundations] --> Wave2[Wave 2:<br/>Auth & Users]
    Wave2 --> Wave3[Wave 3:<br/>Media & Storage]
    Wave3 --> Wave4[Wave 4:<br/>Payments]
    Wave4 --> Wave5[Wave 5:<br/>Discovery Engine]
    Wave5 --> Wave6[Wave 6:<br/>Chat & WebSockets]
    Wave6 --> Wave7[Wave 7:<br/>Explore & Views]
    Wave7 --> Wave8[Wave 8:<br/>Admin & Cutover]
```

### Wave 1: Foundation, Infrastructure & Core Tooling (Days 1–2)

1. Initialize NestJS project with TypeScript strict mode, ESLint, Prettier, and path aliases.
2. Configure `ConfigModule` with Joi/Zod validation schema for all environment variables.
3. Configure `DatabaseModule` with Mongoose ODM: Define Mongoose schemas mapping 100% of data models from legacy migrations, define indexes, and set up seeds.
4. Implement `CommonModule`: Global `TransformResponseInterceptor` (`{ message, status, data }`), `HttpExceptionFilter`, logging middleware, and Swagger documentation at `/docs`.

### Wave 2: Identity, Authentication & User Management (Days 3–4)

1. Implement `AuthModule`: Registration, 12-round bcrypt hashing, OTP generation/verification in `email_verifications`, password reset flow, and JWT token issuance.
2. Implement Google OAuth verification via `google-auth-library`.
3. Configure `@nestjs/throttler` matching PHP rate limits.
4. Implement `UsersModule`: Profile retrieval, demographic updates, Zodiac calculation, 21+ age check, preferences CRUD, and account deletion. Add `PUT /onboarding/profile` alias.

### Wave 3: Media Processing & Local Storage (Days 5–6)

1. Implement `StorageModule`: Local disk persistence writing to `/var/www/feelinz-storage/`.
2. Implement Sharp processing pipeline: WebP conversion, dimension constraints, compression.
3. Implement `MediaModule`: Avatar, selfie, and media uploads with strict max-5 total media invariant enforcement.
4. Implement avatar/cover assignment (`POST /user/media_profile`) and photo-change re-review triggers.

### Wave 4: Monetization & Verification (Days 7–8)

1. Implement `PaymentsModule`: Paystack SDK initialization (`POST /payment/init` for ₦1,000 fee / 100,000 kobo).
2. Implement callback verification endpoint (`GET /payment/callback`).
3. Implement webhook endpoint (`POST /payment/webhook`) with HMAC SHA512 signature verification.
4. Implement compatibility stubs for `/subscription/*` endpoints.

### Wave 5: Discovery Engine & Sessions (Days 9–10)

1. Implement `DiscoveryModule`: Session state machine (`checkSessionStatus`, `createMatchingSession`) with 30s active window and 24h cooldown.
2. Implement candidate matching algorithm (`GET /matching/fabulous-five`) filtering verified, active, opposite gender candidates matching preferences. Exposes photo & occupation only.
3. Implement private Cute action (`POST /matching/heart/{id}`).
4. Implement `POST /session/reset` compatibility route.

### Wave 6: Chat, Messaging & Real-Time Engine (Days 11–13)

1. Implement `ChatModule`: Ask Her Name initiation (`POST /chat/know-more/{id}`) with immediate 1-slot deduction for man and free name disclosure.
2. Enforce 2-slot active conversation invariant with automatic oldest-chat closure logic.
3. Implement opening message gate (`PreventPendingMessageMiddleware`).
4. Implement request acceptance (`POST /chat/accept`) unlocking mutual profiles.
5. Implement message persistence, pagination, blocking, and reporting.
6. Implement `RealTimeModule`: Soketi/WebSocket gateway and `POST /api/broadcasting/auth` channel authorization.
7. Implement `@Cron` schedulers for 47:59:59 chat expiration and 2h/1h warning notifications.

### Wave 7: Explore, Channels & Views Privacy (Days 14–15)

1. Implement `ExploreModule`: Channels CRUD, article feed with pagination and search.
2. Implement reaction engine (`POST /explore/react/{id}`) and Views feed (`GET /user/reactions`).
3. Implement private bookmarks (`POST /explore/book-mark/{id}`).
4. Implement `MustHaveChatGuard` ensuring bookmarks never appear in Views and strangers cannot access third-party profiles.

### Wave 8: Admin Dashboard, Verification & Production Cutover (Days 16–18)

1. Implement `AdminModule`: Admin authentication, user review actions (Approve, Suspend, Un-Suspend), staff management CRUD, content curation, and overview metrics.
2. Complete `EmailModule` & `QueuesModule`: Migrate all 10 Handlebars email templates and BullMQ queue processors.
3. Run complete end-to-end API test suite comparing responses against legacy PHP Postman collection.
4. Verify live integration with `feelinz` and `feelingz-admin` frontends.
5. Deploy to Hostinger KVM VPS: Nginx reverse proxy, Let's Encrypt SSL, PM2 cluster, Redis, PostgreSQL, and automated backup crons.
