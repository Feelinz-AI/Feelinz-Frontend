# Feelinz — Project Overview

> Social and emotional connection platform built with React, TypeScript, TanStack Query, Tailwind CSS, and shadcn/ui.

## Product
Feelinz is a social and emotional expression platform where users share mood updates, explore community feeds, connect with friends, chat in real-time, and manage subscriptions.

## Primary Routes & Modules
| Route | Purpose | Layout |
|---|---|---|
| `/signin`, `/signup` | User authentication & onboarding | AuthLayout |
| `/verify-otp`, `/verify-pin` | Identity verification | AuthLayout |
| `/recover-password` | Password recovery | AuthLayout |
| `/user-info`, `/verify-photo` | Profile setup & verification | AuthLayout |
| `/home` | Main user feed & activity | DashboardLayout |
| `/explore`, `/explore/:id` | Discovery feed and post detail view | DashboardLayout |
| `/chat`, `/chat/:chat_id` | Real-time messaging & chat | DashboardLayout |
| `/profile`, `/profile/:user_id/:chat_id` | User profile & personal timeline | DashboardLayout |
| `/friends` | Friend management & requests | DashboardLayout |
| `/notifications` | Activity and alert center | DashboardLayout |
| `/bookmarks` | Saved posts and items | DashboardLayout |
| `/settings` | User preferences & account settings | DashboardLayout |
| `/subscription` | Premium membership & billing | DashboardLayout |
| `/payment/*` | Payment callback verification | AuthProtectedRoute |

## Environments
| Environment | Frontend URL | API Base URL |
|---|---|---|
| Development | `http://localhost:5173` | Local or staging backend |
| Production | Hosted domain | Production backend |

## Critical Behaviors to Preserve
- Protected route handling with user authentication state and location context.
- Real-time updates via WebSockets / Pusher / Echo for chat and notifications.
- Query key factories and TanStack Query caching for server state.
- Component styling using Tailwind CSS design tokens and shadcn/ui primitives.
