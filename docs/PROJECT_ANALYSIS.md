# Feelinz Backend Migration — Project Analysis & System Assessment

## Executive Summary

This document provides a comprehensive technical and product assessment for migrating the Feelinz backend from the legacy PHP/Laravel implementation (`backend-feelinz-php`) to a modern, production-grade **NestJS** application. 

The analysis is based on an exhaustive review of:
1. **The Product Specification & Business Rules** (`FEELINZ_PRODUCT_CONTEXT.md` and `AGENTS.md`).
2. **The Legacy PHP Backend** (`backend-feelinz-php`: Laravel 12 on PHP 8.2, Sanctum, Reverb WebSockets, Paystack, Eloquent repositories, and Artisan scheduled tasks).
3. **The User Client Application** (`feelinz`: Vite React SPA with TanStack Query / Axios, Redux, and Laravel Echo for real-time messaging).
4. **The Administrator Dashboard** (`feelingz-admin`: Vite React SPA with Redux, TanStack Query, and Axios for staff, user moderation, and content management).
5. **The Exported Postman Collection** (74 endpoint requests covering Auth, User, Matching, Chat, Explore, Channel, Payment, and Admin operations).

---

## 1. Project Overview & Multi-Project Ecosystem

The Feelinz ecosystem consists of three interconnected codebases and one API contract specification:

```mermaid
graph TD
    Client["Feelinz Client (Vite/React SPA)<br/>/feelinz"] -->|REST API & Echo WS| Backend["Feelinz Backend<br/>(PHP -> NestJS)"]
    Admin["Feelinz Admin (Vite/React SPA)<br/>/feelingz-admin"] -->|REST API (Admin)| Backend
    Backend -->|Auth Verification| Google["Google OAuth"]
    Backend -->|One-time ₦1,000 Fee| Paystack["Paystack Gateway"]
    Backend -->|SMTP Notifications| MailServer["Hostinger Email / SMTP"]
    Backend -->|Real-Time Messaging| SocketEngine["WebSockets (Reverb / Pusher Protocol)"]
    Backend -->|Relational Data| DB[(MySQL 8.0 / PostgreSQL)]
    Backend -->|Cache, Pub/Sub & Queues| Redis[(Redis 7)]
```

### 1.1 The Projects in Workspace

| Project | Role | Tech Stack | Key Responsibilities |
|---|---|---|---|
| **`feelinz`** | User Client Application | React 18, Vite, TypeScript, Tailwind CSS, Redux Toolkit, Laravel Echo | User onboarding, Serendipitous discovery session, Cute action, Ask Her Name / Hellos, 1-on-1 text chat, Explore feed with Views, verification payment. |
| **`feelingz-admin`** | Management & Moderation Dashboard | React 18, Vite, TypeScript, Tailwind CSS, Redux Toolkit | Administrative authentication, staff and role management, user account review/suspension, Explore channel/post curation, metrics overview. |
| **`backend-feelinz-php`** | Legacy Backend | PHP 8.2, Laravel 12, Laravel Sanctum, Laravel Reverb, Spatie Permission, Paystack PHP | REST API v1, authentication, database migrations, progressive profile disclosure, chat session expiry, email delivery, real-time message broadcasting. |
| **Postman Collection** | API Reference Document | JSON Collection v2.1 (74 requests) | Documentation of historical request/response structures, authorization schemes, and payload conventions. |

---

## 2. Product Architecture & Business Rules Assessment

Feelinz is fundamentally different from conventional swipe-based dating applications. Its architecture is built around intentional, constrained introductions and strict privacy controls.

### 2.1 Core Product Invariants (Non-Negotiable)

1. **Age Invariant:** Strictly adults aged **21 and over** (`dob` validation mandatory upon registration/profile setup).
2. **Serendipitous Discovery:**
   - Daily discovery presents **7 curated people** (transitioned from "Fabulous 5" / "Fabulous 3" in historical backend code).
   - The total discovery window is exactly **30 seconds**.
   - Available once every **24 hours** after the previous session ends (missed sessions do not bank or accumulate).
   - Discovery shows **approved profile photo and occupation only** — name, age, exact location, and bio are concealed from strangers.
   - **No swipe-left mechanic:** Non-selection carries zero explicit rejection.
3. **Cute (Private Expression of Interest):**
   - Available to both men and women during active discovery.
   - May Cute any number (0 to 7).
   - **Strictly private:** Sends 0 notifications, consumes 0 conversation slots, creates no match or chat thread.
4. **Ask Her Name & Hellos (Consent-Led Connection Flow):**
   - A man initiates with 1 **Ask Her Name** per session (must have an available conversation slot).
   - Her first name is revealed immediately to him; an unaccepted thread opens on his side, **immediately consuming 1 of his 2 slots**.
   - He may send exactly **1 opening message ("Hello")**. Additional messages are blocked until she accepts.
   - The woman receives the request in **Notifications**, displaying his approved photo, first name, occupation, and Views. His opening message remains **hidden** from her.
   - An unaccepted request consumes **0 slots** for the woman.
   - When the woman chooses **Chat**, it consumes **1 of her 2 slots**, reveals his opening message, and unlocks mutual connected profiles.
   - If ignored or dismissed, dismissal is completely silent.
5. **Two-Slot Active Conversation Limit:**
   - Users are restricted to at most **2 active conversations**.
   - If a woman has 2 active chats and chooses to accept a third, the system issues a warning; proceeding automatically closes her oldest active conversation.
6. **Strict Fixed Expiry (47:59:59):**
   - A conversation or waiting request expires **47 hours, 59 minutes, 59 seconds** after the opening of the originating discovery session.
   - Sending messages or accepting a request **never** resets or extends this timer.
   - Expired chats are permanently closed and cannot be reopened.
7. **Progressive Profile Disclosure:**
   - Strangers see photo and occupation.
   - Connected profiles show only name, photo, occupation, and Views (reactions). Long bios and photo galleries are deliberately avoided.
8. **Explore & Views Privacy:**
   - Views displays public Like/Dislike reactions to Explore posts.
   - Individual reactions can be hidden.
   - **Bookmarks are strictly private and must never appear in Views.**
9. **Monetization & Verification:**
   - Core experience is free.
   - **One-time ₦1,000 lifetime verification fee** via Paystack before participating in discovery or being shown to others. No recurring subscriptions.
   - Changing profile photo or declared gender resets verification status to pending review.
10. **Take a Break:**
    - Pauses user profile from appearing in future discovery while maintaining access to Explore.

---

## 3. Legacy PHP Backend Architecture Analysis

The PHP codebase is built on Laravel 12 with a layered repository and service pattern.

### 3.1 Architectural Layers

```
backend-feelinz-php/
├── app/
│   ├── Core/
│   │   ├── DTOs/                      # UserDTO, BaseDTO
│   │   ├── Helpers/                   # StringHelper, MailUtils
│   │   ├── Repositories/
│   │   │   ├── Contracts/             # Interfaces (UserRepositoryInterface, ChatRepositoryInterface, etc.)
│   │   │   └── Eloquent/              # Eloquent implementations with query filters
│   │   └── Service/
│   │       ├── Interfaces/            # Service contracts
│   │       └── ServiceImpl/           # Business logic implementations
│   ├── Http/
│   │   ├── Controllers/               # API Controllers (AuthController, ChatController, etc.)
│   │   │   └── Admin/                 # Legacy Blade web controllers (mostly obsolete)
│   │   ├── Middleware/                # CheckUserStatus, LimitMediaUploads, MustHaveChatWithUser, PreventPendingMessage
│   │   ├── Requests/                  # Form request validation classes
│   │   └── Response/                  # BaseResponse, SuccessResponse, ErrorResponse envelope
│   ├── Models/                        # Eloquent models (User, Chat, Message, MatchingSession, etc.)
│   ├── Events/                        # ChatMessageSent, ChatCreated, UserRegistrationEvent, UserSessionExpired
│   ├── Listeners/                     # SendVerificationEmail, HandleUserSessionExpired
│   ├── Notifications/                 # Database & mail notifications (NewMessageNotification, AcceptRequestNotification, etc.)
│   ├── Jobs/                          # SendNewArticleNotification (Queueable)
│   └── Console/Commands/              # ExpireChats, DeletePendingChats, NotifyExpiringChats
```

### 3.2 Authentication & Security Mechanisms
- **Token Mechanism:** Laravel Sanctum personal access tokens (`personal_access_tokens` table) stored as Bearer tokens in headers.
- **OTP Verification:** 6-digit numeric tokens stored in `email_verifications` with `expires_at` timestamps.
- **Password Reset:** 6-digit numeric tokens stored in `password_reset_tokens`. After OTP verification, Sanctum issues a temporary `passwordResetToken` to authenticate the `PUT /auth/password/reset` endpoint.
- **Google OAuth:** Accepts `{ google_token }` (Google ID token), validated via `google/apiclient`, creates or finds the user, and issues a Sanctum token.
- **Role-Based Access Control (RBAC):** Powered by `spatie/laravel-permission`. Roles: `Admin`, `Moderator`, `Monitor`, `ContentManager`, `User`.
- **Global Scopes:** `HidePendingChatsForUserTwo` hides pending chats from `user_two` so requests do not appear as active conversations in their chat list.

### 3.3 Database Design & Relationships
- **Users:** UUID primary key, stores demographics, verification status (`is_verified`), payment status (`paid`), account status (`active`, `inactive`, `banned`).
- **UserPreferences:** 1-to-1 with User, stores age ranges, location, faith, zodiac.
- **MatchingSessions & MatchedProfiles:** Tracks active discovery windows, timestamps (`session_start`, `session_end`, `expired_time`), and matched profile records.
- **Hearts:** Tracks private Cute reactions (`user_id`, `liked_user_id`).
- **Chats & Messages:**
  - `chats`: UUID primary key, `user_one` (initiator), `user_two` (recipient), `status` (`pending`, `active`, `expired`), `expires_at`.
  - `messages`: Auto-increment ID, `chat_id` (UUID foreign key), `sender_id`, `message` text, `type` (`text`, `image`).
- **BlockedUsers & Reports:** Self-referencing UUID foreign keys to prevent interaction and abuse.
- **Explore (Channels, Articles, Reactions, Bookmarks, FavoritedChannels):** Content delivery, Like/Unlike reactions, private user bookmarks.
- **Payments:** Reference, amount, status (`pending`, `success`), user_id.

### 3.4 Real-Time & Event Handling
- **Laravel Reverb:** Built-in WebSocket server compatible with Pusher protocol.
- **Private Channel:** `private-chat.{chatId}` requires authentication via `POST /api/broadcasting/auth`.
- **Broadcast Event:** `ChatMessageSent` broadcasts new messages in real-time.

### 3.5 Scheduled Jobs & Background Tasks
- `chats:notify-expiring`: Runs every minute; sends `ChatExpiringSoonNotification` at 2 hours and 1 hour before chat expiry.
- `chats:expire`: Runs every 10 minutes; cleans up/expires chats past `expires_at`.
- `chats:delete-pending`: Runs every 10 minutes; deletes unaccepted requests older than 24 hours.

---

## 4. Frontend API Consumption Analysis

### 4.1 Client Application (`feelinz`)
- **Axios Configuration:** Base URL set to `${API_BASE_URL}/v1`. Access token stored in memory and persisted in `sessionStorage` (`feelinz-access-token`).
- **Real-Time Integration:** Uses `laravel-echo` with `pusher-js` configured for Reverb. Subscribes to `private-chat.${chatId}` and listens for event `ChatMessageSent`.
- **Home/Discovery Execution:**
  - Polls `/matching/check-session` to check current timer countdown.
  - Calls `POST /matching/session` to initiate 30-second window.
  - Calls `GET /matching/fabulous-five` (historical name) to fetch curated profiles.
  - Calls `POST /matching/heart/${profile_id}` with `{ type: "Heart" | "Unheart" }` for Cute.
  - Calls `POST /chat/know-more/${profile_id}` to trigger Ask Her Name.
- **Chat Execution:**
  - Calls `GET /chat` for active conversation list.
  - Calls `GET /chat/messages/${chat_id}` with pagination for message history.
  - Calls `POST /chat/send` with `{ chat_id, message }` to send message.
  - Calls `POST /chat/accept` with `{ chat_id }` when accepting a request.
  - Calls `POST /chat/${chat_id}/block`, `POST /chat/report`, `DELETE /chat/${chat_id}`.
- **Payment Execution:**
  - Calls `POST /payment/init` with `{ email, amount: 1000 }` to obtain Paystack checkout URL.

### 4.2 Admin Dashboard (`feelingz-admin`)
- **Axios Configuration:** Connects to `${API_BASE_URL}/v1`. Authenticates via `/auth/login` and expects `role: "Admin"`.
- **User Moderation:**
  - `GET /admin` to list all users.
  - `GET /admin/${user_id}/users` to inspect specific user.
  - `GET /admin/media/${user_id}` to view user media.
  - `PUT /admin/action/${user_id}` with `{ email, type: "Approve" | "Suspend" | "Un-Suspend" | "Un-Approve" }`.
  - `DELETE /admin/${user_id}` to delete user account.
  - `POST /admin/notify` to send profile completion reminder.
- **Content Management:**
  - `GET /channel/channels` (channels with post counts).
  - `POST /channel`, `PUT /channel/{id}`, `DELETE /channel/{id}`.
  - `POST /explore`, `POST /explore/{id}` (multipart update), `DELETE /explore/{id}`.
- **Analytics Overview:**
  - `GET /admin/overview` returning total users, active users, total chats, total channels, and recent signups.

---

## 5. Critical System Gaps & Divergences

Our cross-codebase audit revealed several important differences between the documented product vision, the PHP implementation, and the frontend expectations:

| Feature / Domain | Product Context (`FEELINZ_PRODUCT_CONTEXT.md`) | Legacy PHP Implementation (`backend-feelinz-php`) | Frontend Client / Admin Expectations | Recommended Resolution in NestJS |
|---|---|---|---|---|
| **Discovery Count** | **7 profiles** (Serendipitous Seven) | Implemented as `limit(3)` in repository; route named `fabulous-five` | `FabulousThree.tsx` in client; calls `/matching/fabulous-five` | Support configurable discovery count (default 7 or 3 via configuration/feature flag) while keeping the exact endpoint URL `/api/v1/matching/fabulous-five` to prevent breaking the client. |
| **Active Chat Limit** | **Maximum 2 active conversations** | Hardcoded to `< 3` in `canStartNewChat` | Enforces slot warnings on client | Configure slot limit as **2** in NestJS service logic to strictly honor product rules. |
| **Subscription Endpoints** | Strictly **one-time ₦1,000 fee**, no subscription | No subscription routes exist; only `/payment/init` | `utils/index.tsx` calls `/subscription/my-plan`, `/subscription/plans`, `/subscription/cancel` | Stub or deprecate `/subscription/*` endpoints with clean fallback responses to prevent client runtime crashes while keeping the primary `/payment/init` flow. |
| **Onboarding Profile Route** | Uses profile creation/update | `PUT /api/v1/user/` | `auth.ts` calls `PUT /onboarding/profile` | Add alias route `PUT /api/v1/onboarding/profile` pointing to the profile update handler to resolve 404s. |
| **Admin Staff Endpoints** | Admins manage staff roles | Only `POST /admin/create` exists; no staff listing | `feelingz-admin` calls `/admin/staffs`, `/admin/staff/{id}`, `/admin/activate-staff`, `/admin/update-role` | Implement missing staff management endpoints in `AdminModule`. |
| **Reset Session Route** | Session cooldown 24h | No reset endpoint in PHP | `home/index.ts` calls `POST /session/reset` | Implement `POST /api/v1/session/reset` (admin or debug gated). |
| **Paystack Webhook** | Verifies charges asynchronously | Controller method exists, but **route missing in `routes/api/payment.php`** | Paystack sends webhooks directly to backend | Expose `POST /api/v1/payment/webhook` with HMAC SHA512 signature validation. |

---

## 6. Key Migration Principles

1. **Contract Invariance:** Do not modify existing API URLs, request body fields, or response envelopes unless specifically providing compatibility aliases.
2. **Deterministic Response Envelope:** Maintain the `{ message: string, status: number, data: any }` structure across all endpoints.
3. **Pusher/Reverb Protocol Compatibility:** Keep the exact WebSocket channel naming (`private-chat.{chatId}`) and event name (`ChatMessageSent`) so the frontend client requires zero modification.
4. **Zero Untracked Side Effects:** All database mutations, email dispatches, and event broadcasts must run through structured services and queue jobs.

