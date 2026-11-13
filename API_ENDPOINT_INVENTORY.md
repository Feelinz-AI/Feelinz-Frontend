# Feelinz Backend Migration — API Endpoint Inventory & Contract Matrix

## 1. Overview

This document presents the complete inventory of all API endpoints across the Feelinz ecosystem. It maps:
1. **PHP Endpoints:** Discovered in `backend-feelinz-php/routes/api/*.php` and controllers.
2. **Postman Collection:** Documented in the provided Postman export (74 requests).
3. **Frontend Client (`feelinz`):** Endpoints consumed in `src/server/actions/` and components.
4. **Admin Dashboard (`feelingz-admin`):** Endpoints consumed in `src/server/actions/`.

---

## 2. Global Response Envelope Standard

The legacy PHP backend standardizes responses through `BaseResponse`:

### Standard Success Envelope
```json
{
  "message": "User created successfully",
  "status": 200,
  "data": { ... }
}
```

### Standard Error Envelope
```json
{
  "message": "Unauthorized user.",
  "status": 401,
  "data": null
}
```

### Laravel Pagination Envelope (inside `data`)
Used for articles, bookmark listings, message history, etc.:
```json
{
  "message": "Article Fetched successfully",
  "status": 200,
  "data": {
    "current_page": 1,
    "data": [ ... ],
    "first_page_url": "https://api.feelinz.app/api/v1/explore?page=1",
    "from": 1,
    "last_page": 3,
    "last_page_url": "https://api.feelinz.app/api/v1/explore?page=3",
    "links": [ ... ],
    "next_page_url": "https://api.feelinz.app/api/v1/explore?page=2",
    "path": "https://api.feelinz.app/api/v1/explore",
    "per_page": 10,
    "prev_page_url": null,
    "to": 10,
    "total": 30
  }
}
```

---

## 3. Comprehensive Endpoint Inventory Matrix

| # | Group | Method | Path | Auth / Role | PHP Handler | Postman | Consumed by `feelinz` | Consumed by `feelingz-admin` | Notes & Payload |
|---|---|---|---|---|---|---|---|---|---|
| **AUTH MODULE** |
| 1 | Auth | `POST` | `/api/v1/auth/register` | Public (Throttle: 5/min) | `AuthController::register` | Yes | Yes | No | Body: `{ email, password, password_confirmation }` |
| 2 | Auth | `POST` | `/api/v1/auth/login` | Public (Throttle: 5/min) | `AuthController::login` | Yes | Yes | Yes | Body: `{ email, password }`. Returns `{ user, token, active_chats, [role, access_level] }` |
| 3 | Auth | `POST` | `/api/v1/auth/email/resend` | Public (Throttle: 3/min) | `AuthController::resendEmail` | Yes | Yes | No | Body: `{ email, user_id }` |
| 4 | Auth | `POST` | `/api/v1/auth/email/verify` | Public (Throttle: 3/min) | `AuthController::verifyToken` | Yes | Yes | No | Body: `{ user_id, token: number }`. Returns `{ token, user }` |
| 5 | Auth | `POST` | `/api/v1/auth/password/forgot` | Public (Throttle: 3/min) | `AuthController::sendResetEmail` | Yes | Yes | Yes | Body: `{ email }` |
| 6 | Auth | `POST` | `/api/v1/auth/password/verify` | Public (Throttle: 3/min) | `AuthController::verifyResetToken` | Yes | Yes | No | Body: `{ email, token: string }`. Returns `{ token: sanctumToken }` |
| 7 | Auth | `PUT` | `/api/v1/auth/password/reset` | Bearer (Reset Token) | `AuthController::resetPassword` | Yes | Yes | No | Body: `{ password, password_confirmation }` |
| 8 | Auth | `POST` | `/api/v1/auth/authenticate` | Public | `GoogleAuthController::authenticate` | Yes | Yes | No | Body: `{ google_token }`. Returns `{ user, token }` |
| 9 | Auth | `POST` | `/api/v1/logout` | Bearer | `AuthController::logout` | Yes | Yes | Yes | Revokes current access token |
| **USER & PROFILE MODULE** |
| 10 | User | `GET` | `/api/v1/user/` | Bearer (Any Role) | `UserController::view` | Yes | Yes | Yes | Returns authenticated user profile |
| 11 | User | `PUT` | `/api/v1/user/` | Bearer (`User|Admin`) | `UserController::updateUserProfile` | Yes | Yes | No | Body: `{ first_name, last_name, dob, gender, country, state, city, faith, height, size, education, occupation }` |
| 12 | User | `POST` | `/api/v1/user/password` | Bearer (`User|Admin`) | `UserController::changePassword` | Yes | Yes | No | Body: `{ current_password, password, password_confirmation }` |
| 13 | User | `GET` | `/api/v1/user/{user_id}/users` | Bearer (`User|Admin`), `MustHaveChatWithUser` | `UserController::viewThirdUser` | Yes | Yes | No | Returns connected user profile (revealed info) |
| 14 | User | `POST` | `/api/v1/user/file` | Bearer (`User|Admin`), `LimitMediaUploads` | `UserController::uploadFile` | Yes | No | No | Multipart: `file`, `type` (`"Profile"` or `"Selfie"`) |
| 15 | User | `POST` | `/api/v1/user/media` | Bearer (`User|Admin`), `LimitMediaUploads` | `UserController::uploadMedia` | Yes | Yes | No | Multipart: `file`, `type` |
| 16 | User | `GET` | `/api/v1/user/media` | Bearer (`User|Admin`) | `UserController::fetchAllMedia` | Yes | Yes | No | Returns media items for authenticated user |
| 17 | User | `GET` | `/api/v1/user/media/{id}` | Bearer (`User|Admin`) | `UserController::fetchSingleMedia` | Yes | No | No | Returns single media item by ID |
| 18 | User | `POST` | `/api/v1/user/media/{id}` | Bearer (`User|Admin`) | `UserController::updateMedia` | Yes | Yes | No | Multipart: updates existing media file |
| 19 | User | `DELETE` | `/api/v1/user/media/{id}` | Bearer (`User|Admin`) | `UserController::deleteMedia` | Yes | Yes | No | Deletes media item |
| 20 | User | `GET` | `/api/v1/user/media/{user_id}` | Bearer (`User|Admin`), `MustHaveChatWithUser` | `UserController::fetchAllMediaThirdUser` | Yes | Yes | No | Returns third party user media (if connection exists) |
| 21 | User | `POST` | `/api/v1/user/media_profile` | Bearer (`User|Admin`) | `UserController::makeProfileImage` | Yes | Yes | No | Body: `{ media_id, type: "avatar" \| "cover_pic" }` |
| 22 | User | `POST` | `/api/v1/user/preference` | Bearer (`User|Admin`) | `UserController::createPreference` | Yes | Yes | No | Body: `{ min_age, max_age, height, size, state, city, country, faith, zodiac }` |
| 23 | User | `PUT` | `/api/v1/user/preference` | Bearer (`User|Admin`) | `UserController::updatePreference` | Yes | Yes | No | Body: updates preference fields |
| 24 | User | `GET` | `/api/v1/user/preference` | Bearer (`User|Admin`) | `UserController::fetchUserPreference` | Yes | Yes | No | Returns user preferences |
| 25 | User | `DELETE` | `/api/v1/user/delete` | Bearer (`User|Admin`) | `UserController::deleteAccount` | Yes | Yes | No | Permanently deletes account & all cascades |
| **MATCHING & DISCOVERY MODULE** |
| 26 | Matching | `POST` | `/api/v1/matching/check-session` | Bearer (`User`) | `MatchingController::checkSessionStatus` | Yes | Yes | No | Returns `{ status: "ready" \| "active" \| "expired", countdown: "HH:mm:ss" }` |
| 27 | Matching | `POST` | `/api/v1/matching/session` | Bearer (`User`), `CheckUserStatus` | `MatchingController::createMatchingSession` | Yes | Yes | No | Starts 30-sec discovery session |
| 28 | Matching | `GET` | `/api/v1/matching/fabulous-five` | Bearer (`User`), `CheckUserStatus` | `MatchingController::generateFabulousFive` | Yes | Yes | No | Returns discovery candidates (photo, occupation, id, basic traits) |
| 29 | Matching | `POST` | `/api/v1/matching/heart/{matchedUserId}` | Bearer (`User`), `CheckUserStatus` | `MatchingController::heartProfile` | Yes | Yes | No | Body: `{ type: "Heart" \| "Unheart" }` (Cute action) |
| 30 | Matching | `POST` | `/api/v1/matching/know-more/{matchedUserId}` | Bearer (`User`), `CheckUserStatus` | `MatchingController::KnowMore` | No | No | No | Alternative endpoint setting `know_more = true` |
| **CHAT & REAL-TIME MESSAGING MODULE** |
| 31 | Chat | `GET` | `/api/v1/chat/` | Bearer (`User`), `CheckUserStatus` | `ChatController::fetchUserActiveChatWithLastMessage` | Yes | Yes | No | Returns active chats with last message & participant summary |
| 32 | Chat | `POST` | `/api/v1/chat/know-more/{receiverId}` | Bearer (`User`), `CheckUserStatus` | `ChatController::createChat` | Yes | Yes | No | Initiates connection request (Ask Her Name flow) |
| 33 | Chat | `POST` | `/api/v1/chat/accept` | Bearer (`User`), `CheckUserStatus` | `ChatController::acceptChat` | Yes | Yes | No | Body: `{ chat_id }`. Accepts connection request |
| 34 | Chat | `POST` | `/api/v1/chat/send` | Bearer (`User`), `PreventPendingMessage` | `ChatController::sendMessage` | Yes | Yes | No | Body: `{ chat_id, message }`. Sends text message |
| 35 | Chat | `GET` | `/api/v1/chat/messages/{chatId}` | Bearer (`User`), `CheckUserStatus` | `ChatController::fetchUserMessages` | Yes | Yes | No | Paginated message history for chat |
| 36 | Chat | `POST` | `/api/v1/chat/{chatId}/block` | Bearer (`User`), `CheckUserStatus` | `ChatController::blockChat` | Yes | Yes | No | Blocks other participant in chat |
| 37 | Chat | `POST` | `/api/v1/chat/{chatId}/unblock` | Bearer (`User`), `CheckUserStatus` | `ChatController::unBlockChat` | Yes | No | No | Unblocks user in chat |
| 38 | Chat | `POST` | `/api/v1/chat/report` | Bearer (`User`), `CheckUserStatus` | `ChatController::reportChat` | Yes | Yes | No | Body: `{ chat_id, reason }` |
| 39 | Chat | `DELETE` | `/api/v1/chat/{chatId}` | Bearer (`User`), `CheckUserStatus` | `ChatController::deleteChat` | Yes | Yes | No | Deletes chat conversation |
| 40 | Chat | `POST` | `/api/v1/chat/random-chat` | Bearer (`User`), `CheckUserStatus` | `ChatController::createRandomChat` | Yes | Yes | No | Pairs user with random/hearted match |
| 41 | Broadcasting | `POST` | `/api/broadcasting/auth` | Bearer | Laravel Reverb Core | Yes | Yes | No | Body: `{ socket_id, channel_name }`. Pusher/Reverb channel auth |
| **EXPLORE & CONTENT MODULE** |
| 42 | Explore | `GET` | `/api/v1/explore/` | Bearer | `ExploreController::fetchArticles` | Yes | Yes | Yes | Paginated articles list |
| 43 | Explore | `GET` | `/api/v1/explore/{id}` | Bearer | `ExploreController::fetchArticle` | Yes | Yes | Yes | Single article details |
| 44 | Explore | `POST` | `/api/v1/explore/` | Bearer (`User` or `Admin`) | `ExploreController::create` | Yes | No | Yes | Multipart: creates article (`title, content, channel_id, image, caption, status`) |
| 45 | Explore | `POST` | `/api/v1/explore/{articleId}` | Bearer (`Admin`, `permission:create channels`) | `ExploreController::update` | Yes | No | Yes | Multipart: updates article |
| 46 | Explore | `DELETE` | `/api/v1/explore/{articleId}` | Bearer (`Admin`, `permission:create channels`) | `ExploreController::delete` | Yes | Yes | Yes | Deletes article |
| 47 | Explore | `POST` | `/api/v1/explore/react/{articleId}` | Bearer (`User`) | `ExploreController::react` | Yes | Yes | No | Body: `{ type: "like" \| "unlike" \| "Clear" }` |
| 48 | Explore | `POST` | `/api/v1/explore/book-mark/{articleId}` | Bearer (`User`) | `ExploreController::bookMarkArticle` | Yes | Yes | No | Bookmarks an article |
| 49 | Explore | `DELETE` | `/api/v1/explore/book-mark/{articleId}` | Bearer (`User`) | `ExploreController::removeBookMark` | Yes | Yes | No | Removes bookmark from article |
| 50 | Explore | `GET` | `/api/v1/explore/book-mark` | Bearer (`User`) | `ExploreController::fetchBookMark` | Yes | Yes | No | Returns authenticated user's bookmarks |
| 51 | Explore | `GET` | `/api/v1/explore/search` | Bearer (`User`) | `ExploreController::search` | Yes | No | No | Query: `?query=keyword` |
| 52 | Explore | `GET` | `/api/v1/user/reactions` | Bearer (`User|Admin`) | `ExploreController::fetchCurrentUserReactions` | Yes | Yes | No | Query: `?pages=10`. Returns user's Views reactions |
| 53 | Explore | `GET` | `/api/v1/user/reactions/{user_id}` | Bearer (`User|Admin`), `MustHaveChatWithUser` | `ExploreController::fetchThirdUserReactions` | Yes | Yes | No | Returns connected user's Views reactions |
| **CHANNELS MODULE** |
| 54 | Channels | `GET` | `/api/v1/channel/` | Bearer | `ChannelController::getAllChannel` | Yes | Yes | Yes | Lists all channels |
| 55 | Channels | `GET` | `/api/v1/channel/{id}` | Bearer | `ChannelController::getSingleChannel` | Yes | Yes | Yes | Single channel details |
| 56 | Channels | `POST` | `/api/v1/channel/` | Bearer (`Admin|ContentManager|...`), `permission:create channels` | `ChannelController::create` | Yes | No | Yes | Multipart: `{ name, image }` |
| 57 | Channels | `PUT` | `/api/v1/channel/{id}` | Bearer (`Admin|ContentManager|...`), `permission:create channels` | `ChannelController::update` | Yes | No | Yes | Body: `{ name }` |
| 58 | Channels | `DELETE` | `/api/v1/channel/{id}` | Bearer (`Admin|ContentManager|...`), `permission:delete channels` | `ChannelController::delete` | Yes | No | Yes | Deletes channel |
| 59 | Channels | `GET` | `/api/v1/channel/channels` | Bearer (`Admin|ContentManager|...`) | `ChannelController::getAllChannelWithPostCount` | Yes | No | Yes | Lists channels with article count |
| 60 | Channels | `POST` | `/api/v1/channel/favorite/{articleId}` | Bearer (`User`) | `ChannelController::addfavorite` | Yes | Yes | No | Toggles favorite status for channel |
| 61 | Channels | `GET` | `/api/v1/channel/favorite` | Bearer (`User`) | `ChannelController::getCurrentUserFavoriteChannel` | Yes | No | Yes | Returns favorited channels |
| **NOTIFICATIONS MODULE** |
| 62 | Notifications | `GET` | `/api/v1/user/notifications` | Bearer (`User|Admin`) | `NotificationController::index` | Yes | Yes | No | Returns all user notifications |
| 63 | Notifications | `GET` | `/api/v1/user/unread/notifications` | Bearer (`User|Admin`) | `NotificationController::unread` | Yes | No | No | Returns unread notifications |
| 64 | Notifications | `PUT` | `/api/v1/user/notifications/{id}` | Bearer (`User|Admin`) | `NotificationController::markAsRead` | Yes | No | No | Marks specific notification as read |
| 65 | Notifications | `PUT` | `/api/v1/user/notifications` | Bearer (`User|Admin`) | `NotificationController::markAllAsRead` | Yes | No | No | Marks all notifications as read |
| **PAYMENT & VERIFICATION MODULE** |
| 66 | Payment | `POST` | `/api/v1/payment/init` | Bearer (`User`) | `PaymentController::initialize` | Yes | Yes | No | Body: `{ email, amount: 1000 }`. Returns Paystack checkout URL |
| 67 | Payment | `GET` | `/api/v1/payment/payments` | Bearer (`User`) | `PaymentController::fetchPayments` | Yes | No | No | Returns user payment transaction history |
| 68 | Payment | `GET` | `/api/v1/payment/callback` | Public | `PaymentController::callback` | No | Indirect | No | Paystack redirect callback URL verifying reference |
| 69 | Payment | `POST` | `/api/v1/payment/webhook` | Public (Paystack Secret) | `PaymentController::webhook` (controller only) | No | No | No | Asynchronous webhook verification via HMAC SHA512 |
| **ADMIN DASHBOARD MODULE** |
| 70 | Admin | `GET` | `/api/v1/admin/` | Bearer (`Admin|Monitor|Moderator|ContentManager`), `permission:view users` | `UserController::fetchAllUser` | Yes | No | Yes | Lists all users with preferences and roles |
| 71 | Admin | `GET` | `/api/v1/admin/overview` | Bearer (`Admin|...`) | `UserController::adminOverview` | Yes | No | Yes | Dashboard metrics and counts |
| 72 | Admin | `GET` | `/api/v1/admin/{user_id}/users` | Bearer (`Admin|...`) | `UserController::viewThirdUser` | Yes | No | Yes | User inspection for moderation |
| 73 | Admin | `GET` | `/api/v1/admin/media/{user_id}` | Bearer (`Admin|...`) | `UserController::fetchAllMediaThirdUser` | Yes | No | Yes | Media inspection for user |
| 74 | Admin | `PUT` | `/api/v1/admin/action/{user_id}` | Bearer (`Admin|...`), `permission:edit users` | `UserController::actionOnUser` | Yes | No | Yes | Body: `{ email, type: "Approve" \| "Suspend" \| "Un-Suspend" \| "Un-Approve" }` |
| 75 | Admin | `DELETE` | `/api/v1/admin/{user_id}` | Bearer (`Admin|...`), `permission:delete users` | `UserController::deleteUserAccount` | Yes | No | Yes | Deletes user from system |
| 76 | Admin | `POST` | `/api/v1/admin/create` | Bearer (`Admin|...`), `permission:create admin` | `UserController::createAdmin` | Yes | No | Yes | Body: `{ email, password, password_confirmation, full_name, access_level }` |
| 77 | Admin | `POST` | `/api/v1/admin/notify` | Bearer (`Admin|...`) | `UserController::notifyUser` | Yes | No | Yes | Body: `{ email }`. Sends profile completion email |

---

## 4. Contract Discrepancies & Missing Endpoints

The table below lists all endpoints expected or invoked by frontends that were missing or inconsistent in the PHP implementation:

| Invoking Project | Endpoint Called | Expected Method | Current State in PHP | Impact & Action for NestJS Backend |
|---|---|---|---|---|
| `feelinz` | `/api/v1/onboarding/profile` | `PUT` | Missing in PHP (PHP uses `PUT /api/v1/user/`) | **Add route alias** in NestJS: `PUT /onboarding/profile` redirects/maps to `updateUserProfile` handler so onboarding does not fail. |
| `feelinz` | `/api/v1/session/reset` | `POST` | Missing in PHP | **Implement route** in NestJS: `POST /session/reset` to reset discovery cooldown for development/testing or user reset. |
| `feelinz` | `/api/v1/subscription/my-plan` | `GET` | Missing in PHP | **Implement compatibility route** returning lifetime verification status (`{ paid: true/false, plan: "Lifetime Verification" }`) to prevent frontend exceptions. |
| `feelinz` | `/api/v1/subscription/plans` | `GET` | Missing in PHP | **Implement compatibility route** returning the single ₦1,000 lifetime fee plan. |
| `feelinz` | `/api/v1/subscription/cancel` | `GET` | Missing in PHP | **Implement stub route** returning `{ message: "No active recurring subscription", status: 200 }`. |
| `feelinz` | `/api/v1/login-with-google` | `GET` | Missing in PHP (PHP only supports POST `/auth/authenticate`) | **Implement route** returning Google OAuth redirect URL if web redirect flow is invoked. |
| `feelinz` | `/api/v1/user/reactions/{reaction_id}` | `POST` | Missing in PHP (PHP uses `POST /explore/react/{articleId}`) | **Implement route alias** mapping to the reaction toggle handler. |
| `feelingz-admin` | `/api/v1/admin/staffs` | `GET` | Missing in PHP | **Implement route** in NestJS to list all admin staff accounts (`Admin`, `Moderator`, `Monitor`, `ContentManager`). |
| `feelingz-admin` | `/api/v1/admin/staff/{id}` | `GET` | Missing in PHP | **Implement route** in NestJS to retrieve single staff profile. |
| `feelingz-admin` | `/api/v1/admin/activate-staff` | `PUT` | Missing in PHP | **Implement route** in NestJS to set staff account status to `active`. |
| `feelingz-admin` | `/api/v1/admin/deactivate-staff`| `PUT` | Missing in PHP | **Implement route** in NestJS to set staff account status to `inactive`. |
| `feelingz-admin` | `/api/v1/admin/delete-staff` | `DELETE` | Missing in PHP | **Implement route** in NestJS to delete staff account. |
| `feelingz-admin` | `/api/v1/admin/update-role` | `PUT` | Missing in PHP | **Implement route** in NestJS to update staff role/access level. |
| `feelingz-admin` | `/api/v1/admin/{user_id}/activities` | `GET` | Missing in PHP | **Implement route** returning user activity log (chats, explore reactions, login timestamps). |
| Backend Core | `/api/v1/payment/webhook` | `POST` | Controller method exists, but **route missing in routes/api/payment.php** | **Register route** in NestJS with HMAC SHA512 signature validation so Paystack can notify asynchronously. |

