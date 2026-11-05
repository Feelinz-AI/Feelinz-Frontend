# Feelinz — Project & Product Overview

> Intentional dating and emotional connection platform built as a responsive web and Progressive Web App (PWA) with React 18, TypeScript, TanStack Query, Tailwind CSS, and shadcn/ui.

---

## 1. Product Overview & Core Proposition

**Feelinz** is designed to encourage deliberate introductions and meaningful attention rather than endless profile browsing and swipe-based rejection.

> **Core Proposition:** *Seven people. Thirty seconds. Your full attention.*

### The Problems Feelinz Solves
- **Endless Browsing:** Replaces infinite scrolling with a daily ritual of 7 curated profiles.
- **Swipe-Left Culture:** Eliminates the swipe-left mechanic. Non-selection is silent; users move on without explicit rejection.
- **Attention Dilution:** Enforces a strict limit of **two active conversations** at a time.
- **Premature Disclosure:** Prevents overexposure of personal details through a progressive, consent-driven disclosure flow.
- **Superficial Catalogues:** Discards multi-photo galleries and long bios in favor of a single approved photo, occupation, and authentic perspectives (**Views**).
- **Post-Introduction Support:** Offers **Explore** content to help users communicate, date, and relate better.

---

## 2. Audience & Eligibility Invariants
- **Minimum Age:** Strictly restricted to adults aged **21 and over**.
- **Mandatory Verification:** Users must complete lifetime profile verification (one-time ₦1,000 fee) before entering dating discovery or being shown to others.
- **PWA Experience:** Available via mobile and desktop browsers with Progressive Web App installability where supported.

---

## 3. Core Features & Business Invariants

### 3.1 Serendipitous Seven (Daily Discovery)
- **Batch Size:** Exactly 7 curated candidates per session.
- **Discovery Window:** Exactly **30 seconds** total to notice the 7 profiles.
- **Initial Visibility:** Strangers see **only** the approved profile photo and occupation. First name, age, exact location, faith, and full profile are hidden.
- **Session Cadence:** Next session becomes available **24 hours after the previous session ends**. Missed sessions do not accumulate or bank.
- **No Swipe-Left:** Users may Cute profiles or simply allow discovery to close without rejecting anyone.
- **Serendipitous Seventh:** The 7th profile deliberately leaves room for surprise (someone unexpected).
- **Preferences:** Location/city, age range, faith, and zodiac. (Zodiac is a preference, not an absolute exclusion. Height and body build are not preference fields).
- **Blocking & Expiry:** Blocked users never reappear. Expired chats cannot be used to reconnect.

### 3.2 Cute (Private Interest)
- Available to both men and women during their Serendipitous Seven.
- Users can Cute any number of the 7 people (none, some, or all).
- **Strictly Private:** Cute **never** sends a notification to the recipient.
- **No Match / No Chat:** Cute does **not** create a match, open a thread, or consume a conversation slot. It quietly informs Feelinz of user preferences.

### 3.3 Ask Her Name & Hellos (Consent-Led Introduction Flow)
Under the current published launch experience:
- **Initiation:** Men may use one **Ask Her Name** per Serendipitous Seven session, provided they have a free conversation slot.
- **When a Man Uses Ask Her Name:**
  1. The woman's first name is revealed to him immediately.
  2. A thread opens on his side and **immediately consumes 1 of his 2 conversation slots**.
  3. He may send **one opening message** ("Hello").
  4. The woman's connected profile stays closed until she chooses to enter Chat.
  5. His opening message remains hidden from her until she enters Chat.
- **What the Woman Sees:**
  - A request appears in **Notifications**.
  - She can inspect his first name, approved photo, occupation, and **Views**.
  - His opening message remains hidden.
  - An unaccepted request in Notifications **does not consume** one of her conversation slots.
- **When the Woman Accepts (Chooses Chat):**
  - Consumes 1 of her 2 conversation slots.
  - The conversation becomes active for both participants.
  - She can read his opening message and standard messaging opens.
  - The man gains access to her connected profile.
- **If She Does Not Respond:**
  - The request expires silently when the conversation window ends. No rejection notification is sent.

### 3.4 The Two-Slot Limit & Slot Accounting
Feelinz enforces a hard cap of **2 simultaneous active conversations**:

| User / State | Consumes a Conversation Slot? |
|---|---|
| Man: Thread created via Ask Her Name | **Yes, immediately** |
| Woman: Unaccepted request in Notifications | **No** (0 slots consumed) |
| Woman: Enters Chat / accepts request | **Yes** (1 slot consumed) |
| Cute action (any user) | **No** (0 slots consumed) |

- **Overflow Handling (Women):** If a woman already has 2 active chats and chooses to accept a 3rd request, she receives a clear warning. If she chooses *Continue*, her **oldest active conversation closes automatically**; alternatively, she can back out and manage her chats manually.
- **Pre-requisite (Men):** A man must have at least one free conversation slot before using Ask Her Name.

### 3.5 Conversation Lifecycle & Fixed Expiry (47:59:59)
- **Timer Origin:** A conversation or request window lasts **47 hours, 59 minutes, and 59 seconds** from the **opening of the Serendipitous Seven session that generated it**.
- **No Resets / No Extensions:** Accepting a request or sending messages **never** resets or extends the deadline. If accepted late, only the remaining time is available.
- **Permanent Expiry:** When time runs out, the chat expires and disappears from the live experience. Expired conversations cannot be reopened or reconnected.
- **External Contact Exchange:** Adults may voluntarily exchange off-platform contact details (phone, WhatsApp, socials) if mutually comfortable; sharing is strictly optional.

### 3.6 Privacy & Progressive Disclosure
1. **Discovery:** Approved photo + occupation only.
2. **Ask Her Name:** Man receives woman's first name. Woman sees man's first name, photo, occupation, and Views. Opening message is hidden.
3. **Active Chat:** Woman sees opening message; man sees woman's connected profile (name, photo, occupation, Views).
- Long bios and multi-photo galleries are intentionally omitted.

### 3.7 Explore & Views
- **Explore:** Curated content hub featuring communication, dating, and relationship articles (50+ channels planned). Accessible at any time, including between discovery sessions and during breaks.
- **Views:** A profile feed displaying a user's Like/Dislike reactions to Explore posts.
- **Privacy Rules for Views:**
  - **Bookmarks are strictly private** and never appear in Views.
  - Users can toggle individual reactions to be hidden from public view.
  - Views are not a public popularity score or ranking.

### 3.8 Pricing, Monetization & Verification
- **Core App:** Free.
- **One-Time Lifetime Verification:** Mandatory **₦1,000 one-time fee** before participating in dating discovery or appearing to other users.
- **No Recurring Subscriptions:** No monthly or annual fees in the core dating model.
- **Re-Review Triggers:** Changing an approved profile photo or declared gender resets approval and triggers mandatory re-review.
- **Trust Disclaimer:** Verification checks photo correspondence; it does not guarantee identity, intentions, or safety.

### 3.9 Take a Break
- Pauses the user's profile from appearing in future Serendipitous Seven discovery pools.
- Retains full access to Explore content.
- Does **not** delete the user's account.

---

## 4. Primary Routes & Layouts

| Route | Purpose | Layout | Access Guard |
|---|---|---|---|
| `/signin`, `/signup` | User authentication & registration | AuthLayout | Public / AuthProtectedRoute |
| `/verify-otp`, `/verify-pin` | OTP and security verification | AuthLayout | AuthProtectedRoute |
| `/recover-password`, `/update-password` | Password recovery and reset | AuthLayout | AuthProtectedRoute |
| `/user-info`, `/verify-photo` | Onboarding profile setup & selfie verification | AuthLayout | Protected |
| `/home` | Daily Serendipitous Seven ritual & timer state | DashboardLayout | ProtectedRoute + StatusProtection |
| `/explore`, `/explore/:id` | Dating & relationship content channels | DashboardLayout | ProtectedRoute |
| `/chat`, `/chat/:chat_id` | Real-time chat (max 2 active slots, 48h limit) | DashboardLayout | ProtectedRoute + StatusProtection |
| `/profile`, `/profile/:user_id/:chat_id` | User profile, connected details & Views | DashboardLayout | ProtectedRoute |
| `/notifications` | Request notifications (Ask Her Name / Hellos) | DashboardLayout | ProtectedRoute |
| `/bookmarks` | Private saved Explore articles | DashboardLayout | ProtectedRoute |
| `/friends` | Friend management (roadmap) | DashboardLayout | ProtectedRoute |
| `/settings` | Password, preferences, account deletion | DashboardLayout | ProtectedRoute |
| `/subscription` | Verification status & payment | DashboardLayout | ProtectedRoute |
| `/payment/*` | Payment verification callback | Standalone | AuthProtectedRoute |

---

## 5. Architectural Invariants for Coding Agents
1. **Zero Comment Inflation:** Views contain zero comments; helper functions use single-line 'why' comments only when non-obvious.
2. **Semantic Design Tokens:** No raw hex codes (e.g. `#0E7C5B`). Always use semantic Tailwind CSS tokens (`bg-primary`, `text-error`, `border-border`, etc.).
3. **In-Memory Auth:** All auth tokens reside in memory (`src/lib/axios.ts`) with automatic 401 token refresh interceptors. Never store access tokens in `localStorage`.
4. **URL State Synchronization:** Use `nuqs` for deep-linkable views, tabs, search, and modals.
5. **Server-Authoritative Timing:** Client timers (30s discovery, 24h cadence, 47:59:59 chat expiry) must sync with server timestamps and never independently grant access or reset limits.
