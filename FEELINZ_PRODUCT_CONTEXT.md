# Feelinz --- Product Context for AI Coding Agents

> **Purpose:** This document captures the product positioning,
> user-facing functionality, business rules, and FAQ information
> published on the Feelinz public landing page. It is intended to
> provide product context to an AI coding agent before it changes or
> implements application functionality.
>
> **Primary sources:**\
> - https://feelinz.site/\
> - https://feelinz.site/#faq
>
> **Research date:** 4 November 2026\
> **Published relaunch date:** 6 November 2026\
> **Audience restriction:** Adults aged 21 and over.

------------------------------------------------------------------------

## 1. Product overview

**Feelinz** is a web-based dating experience designed to encourage
deliberate introductions and meaningful attention rather than endless
profile browsing and swipe-based rejection.

Its central discovery mechanic is **Serendipitous Seven**: a user is
presented with seven curated people and has 30 seconds in total to
notice them. Discovery begins with a person's approved profile photo and
occupation, rather than a large collection of personal details.

The product emphasises: - Limited, intentional daily discovery rather
than an endless catalogue. - A maximum of two active conversations at a
time. - Private expressions of interest through **Cute**. - A
consent-led introduction flow through **Ask Her Name** and **Hellos**. -
Minimal profiles and controlled disclosure of personal information. -
Relationship, dating, and communication content through **Explore**. - A
web and Progressive Web App (PWA) experience for mobile and desktop. - A
one-time verification fee rather than a recurring subscription.

### Core product proposition

> Seven people. Thirty seconds. Your full attention.

Feelinz positions itself as a dating app for people who would rather be
dating than continually scrolling. Its design philosophy is to help
users concentrate on a small number of possibilities and move toward a
conversation only when there is mutual willingness to proceed.

## 2. Problem statement and solution

### Problems the product is designed to address

The landing page identifies or implies these problems with conventional
dating experiences:

-   Endless browsing can encourage users to keep searching instead of
    noticing the people in front of them.
-   Swipe-left mechanics turn non-selection into explicit rejection.
-   Large profile catalogues and photo galleries can encourage
    collecting profiles rather than getting to know people.
-   Too much personal information is exposed too early.
-   Unrestricted messaging and too many simultaneous conversations can
    dilute attention.
-   Dating apps may focus on introductions without helping users improve
    communication or relationships.

### Feelinz's approach

  ---------------------------------------------------------------------
  Product approach                   Intended outcome
  ---------------------------------- ----------------------------------
  Seven curated profiles per         A small, manageable set of
  discovery session                  possibilities

  30-second discovery window         A deliberate first moment of
                                     attention, not prolonged browsing

  No swipe-left                      Users can move on without
                                     explicitly rejecting someone

  Private Cute action                Interest can be expressed without
                                     notifying the other person

  Ask Her Name / Hello flow          A structured introduction with a
                                     recipient-controlled decision to
                                     enter chat

  Two conversation slots             Limits simultaneous conversations

  Minimal profile disclosure         Personal details are revealed
                                     progressively

  Explore content                    Gives users useful relationship
                                     and communication material between
                                     discovery sessions

  Verification                       Supports trust, while explicitly
                                     not guaranteeing safety
  ---------------------------------------------------------------------

## 3. Target audience and eligibility

-   Feelinz is for adults aged **21 and over**.
-   The product is presented as a dating experience for people seeking
    more intentional introductions.
-   The FAQ describes different interaction permissions for men and
    women. These are current product rules stated by the website and
    should not be silently generalised or changed by an implementation
    agent.
-   The experience is designed for mobile and desktop browsers, with PWA
    support where the browser and device permit it.

The landing page does not provide detailed demographic personas,
geographic launch coverage, or a complete eligibility policy beyond the
21+ age restriction and the stated preference fields.

## 4. Core features and functional requirements

### 4.1 Serendipitous Seven --- daily discovery

Serendipitous Seven is the primary discovery experience.

**Published behaviour** - A session presents seven curated people. - The
user has 30 seconds total to notice the seven people. - Initial
discovery information consists of an approved profile photo and
occupation. - Discovery closes when the 30-second window ends. - A new
session becomes available 24 hours after the previous session ends. -
Missed sessions do not accumulate or bank. - There is no swipe-left
action. A user may express positive interest or simply move on. - Any
Hello already sent continues within its original conversation window
after discovery closes. - Users can visit Explore while waiting for
their next discovery session.

**Selection principles** - Selection considers the possibility of mutual
interest and the user's stated preferences. - The system deliberately
leaves room for surprise. - The goal is a thoughtful introduction, not a
public score or ranking. - The website describes a **Serendipitous
Seventh** as a possibility that may be unexpected.

**Preferences listed by the website** - Location or city. - Age range. -
Faith. - Zodiac.

Important qualifications: - Zodiac is described as a preference, not a
reason to exclude every otherwise eligible person. - Height and body
build are not current preference fields. - The exact matching algorithm,
weighting, eligibility rules, and ordering logic are not publicly
specified.

**Repeat appearances** - A person may appear again, especially if the
eligible pool is small. - Exact repeat rules are still being
finalised. - A person blocked by a user must not reappear to that
user. - An expired chat is not a reconnect route.

### 4.2 Cute --- private interest

Cute is a quiet expression of interest.

**Published behaviour** - Both men and women can Cute profiles during
their Serendipitous Seven. - A user may Cute any number of the seven
people, including all, none, or any subset. - Cute does not notify the
other person. - Cute does not create a match. - Cute does not start a
conversation. - Cute is separate from Ask Her Name / Hello. - The
website says Cute helps Feelinz understand a user's preferences.

**Implementation implications** - Do not treat Cute as a mutual-match
event unless a separate, verified product requirement says otherwise. -
Do not send a notification to the recipient when Cute is used. - Do not
consume a conversation slot when Cute is used. - Preserve the user's
ability to Cute multiple profiles or none.

The landing page uses both "Cute" and "Like/Cute" terminology. Keep
product labels consistent with the application's established UI and
confirm any terminology change with the product owner.

### 4.3 Ask Her Name and Hellos --- initiating a conversation

Under the current experience described by the FAQ: - Women can privately
Cute people in their Serendipitous Seven. - Men may use one **Ask Her
Name** per Serendipitous Seven session to initiate. - A man may send one
Hello per session, subject to having a free conversation slot. - Sending
a Hello is optional.

**When a man uses Ask Her Name** 1. The woman's first name is revealed
to him immediately. 2. A thread opens on his side. 3. That thread
consumes one of his two conversation slots immediately. 4. He may send
one opening message. 5. The woman's connected profile remains closed
until she chooses Chat. 6. His opening message remains hidden from her
until she enters the conversation.

**What the woman sees** - The request appears in Notifications. - She
can inspect the man's first name, approved photo, occupation, and
Views. - She cannot see his opening message until she chooses to enter
Chat. - She decides whether to open the conversation.

**If she accepts / chooses Chat** - The conversation becomes active on
both sides. - She can see the opening message. - Normal messaging
becomes available. - He can view her connected profile. - Her first name
was already revealed to him at Ask Her Name. - The original conversation
deadline is not reset.

**If she does not respond** - The request expires when its originating
conversation window ends. - Dismissing the request is silent. - No
rejection notification is sent.

### 4.4 Privacy and progressive profile disclosure

Feelinz deliberately limits what is visible at each stage.

**Discovery visibility** Strangers in discovery can see only: - Approved
profile photo. - Occupation.

The following are not displayed to strangers in discovery: - Name. -
Age. - Exact location. - Faith. - Full profile.

**Ask Her Name stage** - The man receives the woman's first name. - This
does not reveal her connected profile. - The man's opening message
remains hidden from her. - The woman can inspect the requesting man's
first name, approved photo, occupation, and Views.

**After the woman chooses Chat** - The conversation becomes active. -
The woman sees the opening message. - The man gains access to her
connected profile.

**Connected profile** The website describes connected profiles as
showing: - Name. - Photo. - Occupation. - Views.

The product intentionally avoids a long bio and photo gallery.

### 4.5 Conversations and the two-slot limit

Feelinz limits users to **two active conversations at a time**.

The slot accounting differs by user role:

  ---------------------------------------------------------------------
  Situation                          Does it consume a slot?
  ---------------------------------- ----------------------------------
  Man's thread created through Ask   Yes, immediately
  Her Name                           

  Woman's unaccepted request in      No
  Notifications                      

  Woman enters a request / chooses   Yes, when the conversation is
  Chat                               entered

  Cute action                        No conversation is created
  ---------------------------------------------------------------------

**When a user already has two conversations** - A woman receives a clear
warning before proceeding. - If she chooses Continue, her oldest active
conversation closes automatically. - Alternatively, she can go back and
manage her chats first. - A man needs a free slot before using Ask Her
Name.

**Conversation/request expiry** - The request or conversation window
ends **47 hours, 59 minutes and 59 seconds** after the opening of the
Serendipitous Seven session that created it. - The same original
deadline applies whether the request is waiting or the conversation has
been accepted. - Acceptance does not reset the timer. - Sending messages
does not extend or reset the timer. - If the woman enters a request
late, only the remaining time is available. - When time ends, the
request or chat expires and disappears from the live experience. - An
ended or expired conversation cannot be reopened. - There is no
reconnect mechanism through an expired chat.

**Moving the conversation off-platform** - Users may exchange phone
numbers, WhatsApp details, or social media handles if both adults are
comfortable. - Sharing contact details is optional and must not be
treated as a requirement.

**Chat scope** - The launch experience is text-led and intentionally
lightweight. - Feelinz is described as a bridge to comfort, not a
replacement for every communication platform. - Block and Report are
located in the active conversation's options menu. - View Profile
remains available in chat. - The website explicitly says the demo
illustrates connection, not a live moderation service.

### 4.6 Explore

Explore is an in-product content experience focused on: -
Communication. - Dating. - Relationships. - Related emotional and
interpersonal topics.

**Purpose** - Gives users useful content to return to between discovery
sessions and conversations. - Helps users communicate, date, and relate
better. - Provides an experience beyond profile discovery.

**Content status** - The relaunch plan mentions **50+ populated
channels**. - The final content inventory is still being prepared. -
Demo posts are fictional examples.

Do not assume the demo content is the final production content
inventory.

### 4.7 Views

Views is a small feed of a user's Like/Dislike reactions to Explore
posts. It is intended to provide a glimpse of how the person thinks, not
a score or ranking.

**Published behaviour** - Like/Dislike reactions can appear in Views
when someone can access the user's profile. - Bookmarks are private and
never appear in Views. - Individual reactions can be hidden from public
view. - A man who sends a Hello makes his Views available to the woman
reviewing his request. - The woman's connected profile becomes visible
to him only after she accepts / chooses Chat.

**Privacy implication** - Do not expose bookmarks through Views. -
Respect per-reaction visibility controls. - Do not turn Views into a
public popularity score or ranking.

### 4.8 Verification, pricing, and trust

**Pricing** - Core Feelinz experience is free. - A mandatory **₦1,000
one-time verification fee** applies before a user can enter dating
discovery or be shown to other people. - The fee is described as
lifetime verification. - It is not monthly or yearly. - There is no
subscription or monthly dating fee in the intended launch model. - The
current rule is no recurring renewal. - Profile changes that require
review are not a subscription.

**Verification purpose and limits** - Verification supports trust. - It
helps check that a profile photo corresponds to the person presenting
it. - The final verification process is still being prepared for
launch. - Verification does not guarantee identity, intentions, or
safety. - Users should protect private information and use judgement,
Block, and Report where needed.

**Re-review triggers** - Changing a profile photo returns the account to
review. - Changing declared gender returns the account to review. -
Discovery access is subject to approval after review.

### 4.9 Take a Break

Take a Break: - Stops the user's profile from appearing in future dating
discovery. - Allows the user to continue using Explore. - Is not account
deletion.

**Undocumented / still being finalised** - The treatment of existing
chats while a user is on a break is still being finalised. - The landing
page does not specify whether a break has a duration, can be scheduled,
or automatically ends.

### 4.10 Web and PWA experience

-   Feelinz is a web and Progressive Web App (PWA) experience.
-   It is designed to work in mobile and desktop browsers.
-   A native App Store or Play Store download is not required for the
    planned relaunch.
-   On supported devices and browsers, users may add Feelinz to their
    home screen or install it.
-   Installation and notification capabilities depend on the browser and
    device.
-   The real application's installation guidance is expected at
    relaunch.

Do not assume native iOS/Android application behaviour or universal
browser support for PWA features.

## 5. User journeys

### 5.1 Daily discovery journey

1.  User becomes eligible for discovery (including applicable
    verification/review requirements).
2.  A Serendipitous Seven session becomes available.
3.  User sees seven curated people.
4.  Each person's discovery presentation starts with approved photo and
    occupation.
5.  User has 30 seconds total to notice the seven people.
6.  User may Cute any, all, or none of the profiles.
7.  Under the current role-based flow, a man may use Ask Her Name once
    per session if he has a free conversation slot.
8.  Discovery closes when the 30-second window ends.
9.  A new session becomes available 24 hours after the previous session
    ends.
10. While waiting, the user can use Explore and continue any existing
    Hello/conversation within its original expiry window.

### 5.2 Man initiates a Hello

1.  Man opens an available Serendipitous Seven session.
2.  He chooses one person and uses Ask Her Name.
3.  Her first name is revealed to him.
4.  A thread is created and consumes one of his two conversation slots.
5.  He may send one opening message.
6.  The woman receives a request in Notifications.
7.  She reviews his first name, approved photo, occupation, and Views.
8.  She chooses whether to enter Chat.
9.  If she enters Chat, the conversation becomes active for both; she
    sees his opening message and he can view her connected profile.
10. If she does not enter Chat, the request expires at the original
    deadline. Dismissal is silent.

### 5.3 Woman reviews a request

1.  A request arrives in Notifications.
2.  It does not consume one of her two active conversation slots while
    unaccepted.
3.  She reviews the man's first name, approved photo, occupation, and
    Views.
4.  She chooses whether to enter Chat.
5.  If she enters Chat, the request becomes an active conversation and
    consumes a slot.
6.  If she already has two active conversations, she is warned before
    proceeding.
7.  If she continues despite the limit, her oldest active conversation
    closes automatically; alternatively, she can manage chats first.
8.  The original expiry deadline remains unchanged.

### 5.4 Explore and Views journey

1.  User opens Explore.
2.  User reads content about communication, dating, or relationships.
3.  User may react Like/Dislike or bookmark content (the site describes
    these reaction types but does not fully document every interaction
    detail).
4.  Like/Dislike reactions may appear in Views.
5.  Bookmarks remain private.
6.  User can hide individual reactions from Views.

### 5.5 Take a Break journey

1.  User activates Take a Break.
2.  Their profile stops appearing in future dating discovery.
3.  They can continue using Explore.
4.  Existing-chat behaviour during the break is not yet specified by the
    website.

## 6. Business rules and implementation invariants

The following rules should be treated as product invariants unless the
product owner supplies an updated specification.

1.  **Minimum age:** Feelinz is for users aged 21+.
2.  **Discovery batch size:** A Serendipitous Seven session contains
    seven people.
3.  **Discovery duration:** The total discovery window is 30 seconds.
4.  **Session cadence:** The next session is available 24 hours after
    the previous session ends.
5.  **No banking:** Missed sessions do not accumulate.
6.  **No swipe-left:** Non-selection does not require an explicit
    rejection action.
7.  **Cute is private:** Cute does not notify the other person.
8.  **Cute is not a match:** Cute does not open a chat or consume a
    conversation slot.
9.  **Cute multiplicity:** Users may Cute any number of the seven
    profiles, including zero.
10. **Current initiation rule:** Women can Cute; men may initiate with
    one Ask Her Name per session.
11. **Hello limit:** A man may send one Hello per session, subject to
    slot availability.
12. **Two-slot limit:** Each user has at most two active
    conversations/threads under the role-specific accounting rules.
13. **Man slot accounting:** Ask Her Name creates a thread and consumes
    a slot immediately.
14. **Woman slot accounting:** An unaccepted request does not consume a
    slot; entering Chat does.
15. **Opening-message privacy:** The woman does not see the man's
    opening message until she chooses Chat.
16. **Progressive disclosure:** A man's connected profile access to the
    woman is controlled by her decision to enter Chat.
17. **Conversation deadline:** Request/chat expires 47:59:59 after the
    originating discovery session opens.
18. **Fixed expiry:** Acceptance and message activity do not reset or
    extend the deadline.
19. **No reconnect:** Expired chats cannot be reopened through the
    product.
20. **Silent dismissal:** Dismissing a request does not generate a
    rejection notification.
21. **Discovery privacy:** Strangers see only approved photo and
    occupation.
22. **Views privacy:** Bookmarks are private; individual reactions can
    be hidden.
23. **Verification fee:** ₦1,000 once for lifetime verification under
    the current pricing model.
24. **Verification gate:** Verification is mandatory before discovery
    participation / being shown to others.
25. **Review triggers:** Profile photo or declared-gender changes return
    the account to review.
26. **Verification limitation:** Verification must not be represented as
    a guarantee of safety or identity.
27. **Take a Break:** Removes the profile from future dating discovery
    but does not delete the account.
28. **Blocked users:** A blocked person must not reappear to the person
    who blocked them.
29. **Contact exchange:** Off-platform contact sharing is optional and
    user-controlled.

## 7. Preferences and matching

### Publicly documented preference fields

-   Location or city.
-   Age range.
-   Faith.
-   Zodiac.

### Matching principles

-   Consider possibility of mutual interest.
-   Consider stated preferences.
-   Preserve room for surprise.
-   Do not present matching as a public score or ranking.
-   Zodiac should not automatically exclude every otherwise eligible
    candidate.

### Not currently supported as preference fields

-   Height.
-   Body build.

### Not documented

-   Exact matching algorithm.
-   Preference weighting.
-   How location radius is calculated.
-   Whether age range is inclusive at both ends.
-   How faith preferences interact with eligibility.
-   How the Serendipitous Seventh is selected technically.
-   Candidate pool refresh and fallback behaviour when fewer than seven
    eligible profiles exist.
-   Repeat-profile cooldown rules.

## 8. Pricing and monetisation

  ---------------------------------------------------------------------
  Item                               Published information
  ---------------------------------- ----------------------------------
  Core dating experience             Free

  Verification                       Mandatory

  Verification price                 ₦1,000

  Payment frequency                  One-time

  Verification duration              Lifetime

  Subscription                       None in intended launch model

  Monthly dating fee                 None

  Re-verification / profile review   Certain profile changes return
                                     account to review; no recurring
                                     subscription is described
  ---------------------------------------------------------------------

The website does not specify payment provider, payment methods, refunds,
failed-payment handling, receipts, taxes, or payment-webhook behaviour.

## 9. Integrations and technical product surface

### Explicitly documented

-   Web application.
-   Progressive Web App (PWA).
-   Mobile and desktop browser support.
-   Browser/device-dependent installation and notification capabilities.
-   Optional exchange of external contact details between users.

### Not publicly documented

The landing page does not identify: - Frontend framework. - Backend
language or framework. - Database. - Hosting provider. - Authentication
provider. - Payment gateway. - Verification vendor or workflow. - Push
notification provider. - Analytics or tracking tools. - Realtime
messaging infrastructure. - API contracts or data schemas.

**Coding-agent instruction:** Do not infer or introduce a technology
stack from this document. Inspect the existing repository and follow its
established architecture and dependencies.

## 10. Terminology

  ---------------------------------------------------------------------
  Term                               Meaning
  ---------------------------------- ----------------------------------
  Feelinz                            The dating product and web/PWA
                                     experience

  Serendipitous Seven                Seven curated people presented in
                                     a 30-second daily discovery
                                     session

  Serendipitous Seventh              The element of surprise: someone
                                     the user might not have expected

  Cute                               Private expression of interest; no
                                     notification, match, or chat

  Ask Her Name                       The current man-initiated action
                                     that reveals a woman's first name
                                     and opens a request/thread

  Hello                              The one opening message a man may
                                     send after Ask Her Name

  Request                            A pending introduction visible to
                                     the woman in Notifications

  Chat                               The accepted/entered conversation
                                     state

  Conversation slot                  One of the maximum two active
                                     conversation positions

  Connected profile                  The more complete profile
                                     available after the relevant
                                     consent step

  Views                              A feed of Like/Dislike reactions
                                     to Explore content

  Explore                            Dating, relationship, and
                                     communication content

  Take a Break                       Pauses appearance in future dating
                                     discovery while retaining Explore
                                     access

  Verification                       A paid review process intended to
                                     support trust; not a safety
                                     guarantee

  PWA                                Progressive Web App, installable
                                     through supported browsers/devices
  ---------------------------------------------------------------------

## 11. Undocumented, ambiguous, or pending product decisions

These areas should be clarified with the product owner before
implementation if the relevant work depends on them.

### Discovery and matching

-   Exact matching and ranking/selection algorithm.
-   Exact repeat-appearance rules and cooldowns.
-   Behaviour when fewer than seven eligible candidates exist.
-   Whether the 30-second timer begins at session creation, first
    render, or another event.
-   What happens if the user closes the browser or loses connectivity
    during discovery.
-   Whether discovery can be resumed after interruption.
-   Timezone and daylight-saving handling for the 24-hour cadence.
-   Whether a user can change preferences during an active session.

### Cute

-   Whether a user can undo a Cute.
-   Whether Cute history is retained and for how long.
-   Whether Cute influences future candidate selection and, if so, how.
-   Whether users can Cute the same person again after a repeat
    appearance.

### Ask Her Name / conversations

-   Whether the one opening message can be edited or deleted.
-   Whether a request can be withdrawn by the sender.
-   Exact notification channels and delivery rules.
-   Whether a woman can decline, dismiss, or block directly from
    Notifications and how each action differs.
-   What happens if either participant blocks/reports the other while a
    request is pending.
-   Whether a conversation slot is freed immediately on expiry or after
    a server-side cleanup delay.
-   Exact definition of "oldest" when automatically closing a woman's
    conversation.
-   Whether the user is warned about which conversation will close.
-   Whether a conversation can be deleted locally before expiry.
-   Whether message read receipts, delivery states, typing indicators,
    attachments, or voice notes exist.

### Privacy and profiles

-   Full connected-profile schema beyond name, photo, occupation, and
    Views.
-   Whether profile age is revealed after acceptance.
-   Whether exact location is ever shared.
-   Profile visibility to users who are not in the discovery flow.
-   Data retention and deletion rules.
-   Screenshot protection or other profile-content safeguards.

### Explore and Views

-   Final list of 50+ channels.
-   Content moderation and publishing workflow.
-   Whether Explore supports comments, shares, follows, or other
    engagement.
-   Whether Likes/Dislikes are reversible.
-   Whether a hidden reaction can be restored.
-   Whether Views can be disabled entirely.
-   Whether Explore content is personalised.

### Verification and payments

-   Verification vendor and exact verification steps.
-   Accepted payment methods and payment provider.
-   Refund and chargeback policy.
-   Failed, pending, duplicated, or reversed payment handling.
-   Review turnaround time and appeal process.
-   Whether a profile change requires a new fee (the page says lifetime
    verification and says review changes are not a subscription, but
    does not specify all fee edge cases).
-   What happens to an account that fails verification.

### Take a Break

-   Treatment of existing chats and pending requests.
-   Whether the user can still send or receive messages while on break.
-   Whether a break has a set duration or is indefinite.
-   Whether users can reactivate discovery immediately.

### Safety and moderation

-   Operational handling of Block and Report.
-   Report categories, escalation, response times, and enforcement.
-   Whether blocking removes historical messages or only prevents future
    contact.
-   Emergency and safeguarding processes.

### PWA and notifications

-   Supported browsers and minimum versions.
-   Exact install instructions.
-   Push notification permission flow.
-   Notification behaviour when permission is denied.
-   Offline and poor-network behaviour.

## 12. Demo versus production: important distinction

The landing page includes an interactive preview, but explicitly
states: - All people, posts, and conversations in the preview are
fictional. - No accounts are created. - No payments are taken. - No real
messages are sent. - Nothing is saved or submitted. - Demo state exists
only in the page's memory and is cleared when restarted or reloaded. -
The interactive preview requires JavaScript.

The demo is illustrative, not evidence that a production backend,
payment flow, moderation service, or persistence layer is operational.

Other launch caveats stated by the website: - Final verification process
is being prepared. - Final Explore content inventory is being
prepared. - PWA installation guidance will be available at relaunch. -
Exact repeat rules are still being finalised. - Existing-chat behaviour
during Take a Break is still being finalised. - The relaunch is planned
for 6 November 2026.

## 13. Instructions for the Gemini coding agent

Use this document as product context, not as a substitute for repository
inspection or a technical specification.

Before implementing or modifying a feature:

1.  Read this document and identify the relevant product rules.
2.  Inspect the existing codebase, framework, dependencies, folder
    structure, API contracts, and established patterns.
3.  Reuse existing components, hooks, utilities, validation schemas, API
    clients, and design conventions where appropriate.
4.  Do not invent endpoints, payload fields, database models, or
    integrations based only on marketing copy.
5.  Preserve role-specific behaviour for men and women where explicitly
    documented.
6.  Treat privacy and consent rules as functional requirements, not
    merely UI copy.
7.  Treat discovery and conversation expiry as server-authoritative
    business rules where backend implementation is involved. Do not rely
    solely on client timers for enforcement.
8.  Keep the discovery timer (30 seconds), next-session cadence (24
    hours after session end), and conversation deadline (47:59:59 from
    originating session opening) conceptually separate.
9.  Do not reset a conversation deadline when a request is accepted or a
    message is sent.
10. Ensure Cute never creates a conversation or sends a recipient
    notification.
11. Ensure a pending request does not consume a woman's slot, while a
    man's Ask Her Name thread consumes a slot immediately.
12. Do not expose a woman's connected profile or the man's opening
    message before the consent step described above.
13. Keep bookmarks private and respect hidden Views reactions.
14. Do not represent verification as a guarantee of safety.
15. Do not treat Take a Break as account deletion.
16. Do not implement undocumented behaviour by guessing. List
    assumptions and ask for clarification when a product decision is
    required.
17. Distinguish production functionality from the landing-page demo.
18. If the repository's current behaviour conflicts with this document,
    report the discrepancy before making a potentially breaking change.
19. Prefer small, focused changes over unrelated refactors.
20. Add or update tests for business rules, especially role-specific
    slot accounting, consent, privacy, and expiry.

### Suggested test cases

-   Discovery contains seven candidates when seven eligible candidates
    are available.
-   Discovery closes after 30 seconds.
-   The next session is unavailable until 24 hours after the previous
    session ends.
-   Missed sessions do not accumulate.
-   A blocked profile is never shown again to the blocker.
-   Cute can be applied to multiple profiles and does not notify
    recipients.
-   Cute does not create a chat or consume a slot.
-   A man cannot initiate more than one Ask Her Name per session.
-   A man cannot initiate if both conversation slots are occupied.
-   A man's Ask Her Name thread consumes a slot immediately.
-   A woman's pending request does not consume a slot.
-   A woman's acceptance consumes a slot.
-   A woman with two active chats receives the documented warning before
    proceeding.
-   The oldest active conversation closes only if she chooses to
    continue through the limit flow.
-   The opening message remains hidden until the woman enters Chat.
-   The connected profile remains unavailable before the consent step.
-   Request/chat expiry is calculated from the originating session's
    opening time.
-   Acceptance and messages do not extend the expiry deadline.
-   Expired chats cannot be reopened.
-   Dismissing a request does not send a rejection notification.
-   Bookmarks never appear in Views.
-   A hidden reaction is not publicly displayed in Views.
-   Take a Break removes the profile from future discovery but does not
    delete the account.
-   Profile photo or declared-gender changes trigger review.
-   Verification is required before discovery access, according to the
    launch rules.

## 14. Source coverage and research notes

### Pages inspected

-   [Feelinz landing page](https://feelinz.site/)
-   [Feelinz FAQ / How Feelinz Works](https://feelinz.site/#faq)

### Landing-page sections reviewed

-   Hero and product positioning.
-   Serendipitous Seven.
-   Less Noise / More Attention.
-   Curiosity with Consent.
-   Explore.
-   Free to Feel / pricing.
-   Interactive demo description and disclaimers.
-   How Feelinz Works / FAQ.
-   Relaunch call to action and footer.

### FAQ coverage

The page groups its FAQ into nine categories and advertises the
following question counts:

  FAQ category                               Advertised count
  ---------------------------------------- ------------------
  Your Serendipitous Seven                                  8
  How your Serendipitous Seven is chosen                    3
  Cute / private interest                                   5
  Ask Her Name / Hellos                                     7
  Privacy & consent                                         7
  Conversations                                            11
  Explore & Views                                           5
  Verification / pricing / trust                            9
  Using Feelinz                                             7
  **Total**                                            **62**

All nine FAQ categories and their 62 advertised entries were present in
the retrieved page text and reviewed for this document.

### Accuracy note

This document reflects what the public landing page states as of the
research date. It does not establish that every described feature is
already deployed in production. Where the website itself says a rule is
being finalised or a process is being prepared, that uncertainty is
retained above.

------------------------------------------------------------------------

**End of product context.**

## Appendix A. Complete FAQ question-and-answer reference

This appendix preserves the FAQ questions and answers published on the
landing page, organised under the site's nine FAQ categories. Minor
typographic normalisation has been applied for Markdown readability; the
meaning and product details are retained.

### A1. Your Serendipitous Seven

**Q: What is Serendipitous Seven?**\
A: Your deliberate daily discovery ritual: seven curated people, with 30
seconds total to notice them. You begin with a photo and occupation, not
a catalogue of personal details.

**Q: Why only seven people?**\
A: Because attention matters. A small number of possibilities gives you
room to notice someone instead of continually looking for the next
person.

**Q: Why only 30 seconds?**\
A: The brief introduction is designed to interrupt endless browsing. It
is a first moment of curiosity, not a deadline for deciding whether
someone is your life partner.

**Q: What happens after the 30 seconds?**\
A: Discovery closes. Any Hello already sent continues within its
conversation window, and you can explore relationship content while
waiting for your next Serendipitous Seven.

**Q: When does another Serendipitous Seven become available?**\
A: A new session becomes available 24 hours after your previous session
ends. In this demonstration, you can restart immediately to explore both
experiences.

**Q: Do missed Serendipitous Seven sessions accumulate?**\
A: No. Sessions do not bank or accumulate.

**Q: Can the same person appear again?**\
A: Repeat appearances may occur, especially where the eligible pool is
small. Exact repeat rules are still being finalised. A blocked person
must not reappear to the person who blocked them, and an expired chat is
not a reconnect route.

**Q: Why is there no swipe-left?**\
A: You can show positive interest or simply move on. Feelinz does not
need you to explicitly reject everyone you do not choose.

### A2. How your Serendipitous Seven is chosen

**Q: How is my Serendipitous Seven chosen?**\
A: Your Serendipitous Seven brings together the possibility of mutual
interest, your stated preferences and genuine room for surprise. The aim
is a thoughtful introduction, not a public score or ranking.

**Q: Which preferences can I set?**\
A: Location or city, age range, faith and zodiac. Zodiac is a
preference, not a reason to exclude every otherwise eligible person.
Height and body build are not current preference fields.

**Q: What is the Serendipitous Seventh?**\
A: A little room for someone you might not have expected. Some things
should still be allowed to surprise you.

### A3. Cute / private interest

**Q: What does Cute mean?**\
A: It is a quiet expression of interest that helps Feelinz understand
your preferences.

**Q: Can both men and women use Cute?**\
A: Yes. Both can privately Like/Cute profiles during their Serendipitous
Seven.

**Q: Does the other person know?**\
A: No notification is sent when you tap Cute. Your interest remains
private.

**Q: Does Cute create a match or start a chat?**\
A: No. Cute is separate from a Hello and does not create a conversation.

**Q: Can I Cute more than one person?**\
A: Yes. You may Cute any or all of your Serendipitous Seven, or none.
There is no need to choose someone just because a session is open.

### A4. Ask Her Name / Hellos

**Q: Who can send a Hello?**\
A: Under the current Feelinz experience, women can privately Cute people
in their Serendipitous Seven, while men may use one Ask Her Name per
session to initiate.

**Q: How many Hellos can a man send?**\
A: One per Serendipitous Seven session, subject to the two-slot limit.
He may also choose not to send one.

**Q: What happens when he uses Ask Her Name?**\
A: Her first name is revealed immediately and a thread opens on his
side, using one of his two conversation slots. He may send one opening
message. Her connected profile stays closed until she chooses Chat.

**Q: Does he see her name immediately?**\
A: Yes. Ask Her Name reveals her first name immediately. It does not
open her connected profile or reveal his opening message to her.

**Q: What does she see about him?**\
A: His request waits in Notifications. She can inspect his first name,
approved photo, occupation and Views. His opening message stays hidden
until she chooses to enter Chat.

**Q: What happens if she responds?**\
A: The conversation becomes active on both sides. She can now see his
opening message; normal messaging opens and he can view her connected
profile. Her name was already revealed at Ask Her Name. The original
deadline still applies.

**Q: What happens if she does not respond?**\
A: The request expires when its originating conversation window ends.
Dismissal is silent; no rejection notification is sent.

### A5. Privacy & consent

**Q: Can someone message me before I accept?**\
A: A man can send one opening message after Ask Her Name. You won't see
it until you choose to enter the conversation. He cannot send another
until you do.

**Q: When can someone view my connected profile?**\
A: For a woman, her connected profile opens to the man only after she
chooses Chat. A woman can inspect a requesting man's first name,
approved photo, occupation and Views before deciding.

**Q: What can strangers see about me?**\
A: In discovery, only your approved profile photo and occupation. Your
name, age, exact location, faith and full profile are not displayed
there.

**Q: When is my name revealed?**\
A: Everyone begins with a photo and occupation. If a man uses Ask Her
Name, he receives the woman's first name and nothing more. Her connected
profile stays closed until she chooses to enter the conversation.

**Q: Why is the profile deliberately minimal?**\
A: An introduction should leave room for a conversation. Connected
profiles show name, photo, occupation and Views, without a long
catalogue of personal details.

**Q: Why is there no photo gallery?**\
A: Feelinz puts attention on one person and their perspective, rather
than an expanding collection of photos.

**Q: What are Views?**\
A: A small feed of your Like/Dislike reactions to Explore posts. It
offers a glimpse of how you think, and you can hide individual
reactions.

### A6. Conversations

**Q: Do requests count toward my two conversations?**\
A: For women, no. Requests wait in Notifications and do not use an
active-chat slot. A slot is used only when she enters the conversation.
For men, a thread created by Ask Her Name uses one of the two slots
immediately.

**Q: What if I never open a request?**\
A: It expires when the originating request or conversation window ends:
47 hours, 59 minutes and 59 seconds from the opening of the
Serendipitous Seven session that created it.

**Q: Why only two conversations?**\
A: People should concentrate on people, not collect them. Two active
conversations leave enough room to be curious and few enough to be
present. Men's waiting threads use a slot; women's unaccepted requests
do not.

**Q: What if I already have two conversations?**\
A: A woman sees a clear heads-up before anything changes. Continue and
her oldest active conversation closes automatically. Or she can go back
and manage her chats first. A man needs a free slot before using Ask Her
Name.

**Q: How long does a conversation last?**\
A: The request or conversation window ends 47 hours, 59 minutes and 59
seconds from the opening of the Serendipitous Seven session that created
the request. Messages and acceptance do not reset that clock. If she
enters late, only the remaining time remains.

**Q: Do messages extend the timer?**\
A: No. Activity does not extend or reset the window.

**Q: What happens when time ends?**\
A: The request or chat expires and disappears from the live experience.

**Q: Can a conversation be reopened?**\
A: No. There is no reopening or reconnect mechanism through an ended or
expired chat.

**Q: Can we move to WhatsApp, phone or social media?**\
A: Yes, if both adults feel comfortable choosing to exchange details.
You decide when and whether to do so; sharing contact details is never a
requirement.

**Q: Why keep chat lightweight?**\
A: Feelinz is a bridge to comfort, not a replacement for every
communication platform. The launch experience is text-led and
intentionally simple.

**Q: Where are block and report?**\
A: Within the active conversation's options menu. View Profile remains
available in the chat. The demo illustrates connection, not a live
moderation service.

### A7. Explore & Views

**Q: What is Explore?**\
A: Relationship and dating content inside Feelinz. It gives you
something useful to return to between discovery sessions and
conversations.

**Q: Why does a dating platform have content?**\
A: An introduction is only a beginning. Explore is intended to help
people communicate, date and relate better.

**Q: What kinds of things can I read?**\
A: Themes include communication, thoughtful dating and relationships.
The relaunch plan includes 50+ populated channels; the final content
inventory is still being prepared. The demo posts are fictional
examples.

**Q: Which reactions can other people see?**\
A: Like/Dislike reactions can appear in Views when someone can access
your profile. Bookmarks are private and never appear in Views. A man who
sends a Hello makes his Views available to the woman reviewing it; her
profile opens to him after acceptance.

**Q: Can I hide a reaction from Views?**\
A: Yes. Individual reactions can be hidden from public view. The demo
lets you try that on a fictional profile.

### A8. Verification / pricing / trust

**Q: Is Feelinz free?**\
A: The best things in life are free. Feelinz is too: the core experience
is free, with a one-time ₦1,000 verification fee.

**Q: Is there a subscription?**\
A: No subscription and no monthly dating fee in the intended launch
model.

**Q: Why is there a ₦1,000 fee?**\
A: It is the mandatory verification fee before you enter dating
discovery or are shown to other people.

**Q: Is the fee monthly or yearly?**\
A: Neither. ₦1,000 once, for lifetime verification.

**Q: Do I pay again?**\
A: The current pricing rule is once for lifetime verification, with no
recurring renewal. Changes that require profile review are not a
subscription.

**Q: Why verify?**\
A: Verification supports trust and helps check that a profile photo
corresponds to the person presenting it. The final verification process
is being prepared for launch.

**Q: Does verification guarantee safety?**\
A: No. Verification does not guarantee identity, intentions or safety.
Use your judgement, protect private information, and use block/report
where needed.

**Q: What happens if I change my profile picture?**\
A: A profile-photo or declared-gender change returns the account to
review. Discovery access is subject to approval.

**Q: Is Feelinz 21+?**\
A: Yes. Feelinz is for adults aged 21 and over.

### A9. Using Feelinz

**Q: Is Feelinz an app?**\
A: Feelinz is a web and progressive web app (PWA) experience. It is
designed to work in your browser on mobile and desktop.

**Q: Do I need the App Store or Play Store?**\
A: No native-app download is required for the planned relaunch.

**Q: What does web/PWA mean?**\
A: You use Feelinz through a website, with an app-like experience on
supported devices. Available installation and notification features
depend on your browser and device.

**Q: Can I add Feelinz to my home screen?**\
A: Where your browser supports it, use its Add to Home Screen or install
option. The real Feelinz application's installation guidance will be
available at relaunch.

**Q: What does Take a Break do?**\
A: It stops your profile appearing in future dating discovery while you
can continue with Explore. It is not account deletion. Treatment of
existing chats during a break is still being finalised.

**Q: When is Feelinz relaunching?**\
A: 6 November 2026 is the planned public relaunch date.

**Q: Does this demo create an account or send a real message?**\
A: No. Every profile, reaction and conversation is fictional. Demo state
exists only in this page's memory and is cleared when you restart or
reload. No information is submitted, and no payment is taken.
