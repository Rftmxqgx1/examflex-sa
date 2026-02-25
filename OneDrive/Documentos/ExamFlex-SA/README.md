# ⚡ ExamFlex-SA

**South Africa's Intelligent NSC Performance Platform**
_Future Ready Learning — Smarter Prep. Better Results._

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![NestJS](https://img.shields.io/badge/NestJS-Backend-red?logo=nestjs)](https://nestjs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![Expo](https://img.shields.io/badge/Expo-52-000?logo=expo)](https://expo.dev)

---

## Overview

ExamFlex-SA is an AI-adaptive exam preparation platform for South African NSC (National Senior Certificate) learners.
It provides subject-based quizzes, past paper access, real-time analytics, national leaderboards, and school comparison tools — all connected to a live NestJS backend with PostgreSQL.

---

## Architecture

```
┌────────────────────────────┐   REST/JWT   ┌──────────────────────────┐
│  Web App (Next.js 14)      │◄────────────►│  Backend (NestJS)        │
│  localhost:3000             │              │  localhost:3001           │
└────────────────────────────┘              │  PostgreSQL + TypeORM    │
                                            └──────────────────────────┘
┌────────────────────────────┐
│  Mobile App (Expo 52)      │
│  iOS / Android / Web       │
└────────────────────────────┘
```

---

## Repository Structure

```
ExamFlex-SA/                          ← Web app root
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── landing/page.tsx      ✅ Complete
│   │   │   ├── login/page.tsx        ✅ Complete + wired to authApi
│   │   │   └── register/page.tsx     ✅ Complete + wired to authApi
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx            ✅ Sidebar + protected
│   │   │   ├── home/page.tsx         ✅ Live — analyticsApi.overview()
│   │   │   ├── quiz/page.tsx         ✅ Live — quizApi.generate() + submit()
│   │   │   ├── papers/page.tsx       ✅ Live — papersApi.list() + filters
│   │   │   └── analytics/page.tsx   ✅ Live — analyticsApi.overview() + districts
│   │   ├── layout.tsx                ✅ Root layout
│   │   └── providers.tsx             ✅ QueryClient + auth check
│   ├── components/
│   │   ├── ui/                       ✅ 12 components (EFButton, EFCard, etc.)
│   │   └── layout/                   ✅ Header, Sidebar
│   ├── lib/
│   │   └── api.ts                    ✅ Full API client — all endpoints verified
│   ├── store/
│   │   ├── authStore.ts              ✅ Login, register, logout, checkAuth
│   │   └── quizStore.ts              ✅ generate, selectAnswer, finishQuiz
│   ├── theme/tokens.ts               ✅ Design tokens
│   └── middleware.ts                 ✅ Route protection (JWT cookie)
├── examflex-sa-mobile/               📱 Expo 52 mobile app (40%)
├── docs/                             📖 Methodology, specs
├── SPEC.md                           🎨 Full design specification
├── VISUAL_BLUEPRINT.md               📐 ASCII wireframes
└── FINAL_REPORT.md                   📊 Project status report

C:\Users\Private\backend\            ← NestJS backend (separate repo path)
├── src/
│   ├── auth/                         ✅ JWT auth + refresh + Google OAuth
│   ├── quiz/                         ✅ Generate + submit + history
│   ├── analytics/                    ✅ Overview + subjects + districts + schools
│   ├── papers/                       ✅ List + filter + generate + OCR
│   ├── questions/                    ✅ CRUD + batch + by paper
│   ├── subjects/                     ✅ List + topics
│   ├── users/                        ✅ Profile + onboarding + study schedule
│   ├── notifications/                ✅ Push notifications
│   ├── payments/                     ✅ Subscription tiers
│   ├── school-admin/                 ✅ School management
│   └── scraper/                      ✅ DBE matric results scraper
```

---

## API Endpoints Reference

> Base URL: `NEXT_PUBLIC_API_URL` (default: `https://api.examflex-sa.com`)
> All protected routes require: `Authorization: Bearer <access_token>`

### AUTH — `/auth`

| Method | Endpoint                     | Auth | Description                     |
|--------|------------------------------|------|---------------------------------|
| POST   | `/auth/register`             | —    | Register new user               |
| POST   | `/auth/login`                | —    | Login → returns tokens          |
| POST   | `/auth/me`                   | ✅   | Get current user profile        |
| POST   | `/auth/refresh`              | —    | Refresh access token (body: `{ refreshToken }`) |
| POST   | `/auth/google`               | —    | Google OAuth login              |
| GET    | `/auth/onboarding/status`    | ✅   | Get onboarding completion       |
| POST   | `/auth/onboarding/complete`  | ✅   | Complete onboarding             |
| GET    | `/auth/onboarding/options`   | —    | Get regions, subjects, tiers    |

**Auth flow:**
```
Login → { accessToken, refreshToken } stored as cookies
Every request → Authorization: Bearer <accessToken>
401 received → POST /auth/refresh → new accessToken
Refresh fails → redirect to /login
```

---

### QUIZ — `/quiz` (JWT required)

| Method | Endpoint              | Description                              |
|--------|-----------------------|------------------------------------------|
| POST   | `/quiz/generate`      | Generate quiz: `{ subject, questionCount, topics?, includeWeakTopics?, includeUnseen?, includeMixed? }` |
| POST   | `/quiz/:id/submit`    | Submit all answers: `{ answers: [{ questionId, userAnswer: string, timeTaken: number }] }` |
| GET    | `/quiz/:id`           | Get quiz by ID                           |
| GET    | `/quiz/history/all`   | Quiz history: `?subject=&limit=`         |

**Quiz flow:**
```
POST /quiz/generate → { id, subject, questions[] }
User answers questions (tracked in quizStore)
POST /quiz/:id/submit → { score, totalQuestions, accuracy, breakdown[] }
```

---

### ANALYTICS — `/analytics` (JWT required)

| Method | Endpoint                          | Description                              |
|--------|-----------------------------------|------------------------------------------|
| GET    | `/analytics/overview`             | Personal stats: readiness, accuracy, streak, topic mastery |
| GET    | `/analytics/subject/:name`        | Per-subject breakdown                    |
| GET    | `/analytics/national-trends`      | `?years=2022,2023,2024`                  |
| GET    | `/analytics/top-schools`          | `?province=&year=&limit=`                |
| GET    | `/analytics/district-rankings`    | `?year=2024`                             |
| GET    | `/analytics/provinces`            | All SA provinces                         |
| GET    | `/analytics/districts/:provinceId`| Districts by province                    |
| GET    | `/analytics/schools/:districtId`  | Schools by district                      |
| GET    | `/analytics/school/search`        | `?q=name_or_EMIS`                        |
| GET    | `/analytics/school/:id/results`   | School matric results                    |
| GET    | `/analytics/my-school-comparison` | User school vs district/province/national |

---

### PAPERS — `/papers` (JWT required)

| Method | Endpoint                       | Description                              |
|--------|--------------------------------|------------------------------------------|
| GET    | `/papers`                      | `?subject=&year=&examPeriod=&province=`  |
| GET    | `/papers/filters`              | Available filter options                 |
| GET    | `/papers/subjects`             | Distinct subjects                        |
| GET    | `/papers/years`                | `?subject=`                              |
| GET    | `/papers/periods`              | Exam period options                      |
| GET    | `/papers/quick/:subject`       | Papers grouped by term                   |
| GET    | `/papers/term/:period`         | Papers by exam period                    |
| GET    | `/papers/:id`                  | Single paper                             |
| GET    | `/papers/:id/with-answers`     | Paper + answer questions                 |
| POST   | `/papers/generate`             | Generate custom paper                    |

**Exam periods:** `TERM_1` (March) · `TERM_2` (June) · `TERM_3` (September/Prelim) · `FINAL` (November)

---

### QUESTIONS — `/questions` (JWT required)

| Method | Endpoint                  | Description                          |
|--------|---------------------------|--------------------------------------|
| GET    | `/questions`              | `?subject=&topic=&difficulty=&paperId=` |
| GET    | `/questions/paper/:paperId` | Questions for a paper               |
| GET    | `/questions/:id`          | Single question                      |
| POST   | `/questions`              | Create question                      |
| POST   | `/questions/batch`        | Batch create                         |
| PUT    | `/questions/:id`          | Update question                      |
| DELETE | `/questions/:id`          | Delete question                      |

---

### SUBJECTS — `/subjects` (JWT required)

| Method | Endpoint                      | Description            |
|--------|-------------------------------|------------------------|
| GET    | `/subjects`                   | All subjects           |
| GET    | `/subjects/:subject/topics`   | Topics for a subject   |

---

## Module Status

| Module                  | UI  | API Wired | Store | Status      |
|-------------------------|-----|-----------|-------|-------------|
| Auth (Login/Register)   | ✅  | ✅        | ✅    | **100%**    |
| Middleware / Route Guard | ✅  | —         | —     | **100%**    |
| API Client (api.ts)     | —   | ✅        | —     | **100%**    |
| UI Component Library    | ✅  | —         | —     | **100%**    |
| Layout System           | ✅  | —         | —     | **100%**    |
| Landing Page            | ✅  | —         | —     | **100%**    |
| Quiz Engine             | ✅  | ✅        | ✅    | **100%**    |
| Home Dashboard          | ✅  | ✅        | —     | **100%**    |
| Analytics               | ✅  | ✅        | —     | **100%**    |
| Exam Papers             | ✅  | ✅        | —     | **100%**    |
| Mobile App (Expo)       | 🟡  | ❌        | ❌    | **40%**     |
| Leaderboard endpoint    | ✅  | ⚠️ planned | —    | **backend pending** |

---

## Design System

**Brand:** ExamFlex-SA · `#0A1124` bg · `#00E5FF` cyan · `#FF9100` orange
**Font:** Montserrat 400–700
**Motion:** Slow pulses, soft fades — no bouncing, no loud animation
**Glow hierarchy:** Device > CTA > Border > Background

Full spec: [SPEC.md](./SPEC.md) · Wireframes: [VISUAL_BLUEPRINT.md](./VISUAL_BLUEPRINT.md)

---

## Quick Start

### Web App

```bash
cd "ExamFlex-SA"
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:3001
npm install
npm run dev
# → http://localhost:3000
```

### Backend

```bash
cd backend
cp .env.example .env
# Configure DATABASE_URL, JWT_SECRET, JWT_REFRESH_SECRET
npm install
npm run start:dev
# → http://localhost:3001
```

### Mobile App

```bash
cd "ExamFlex-SA/examflex-sa-mobile"
npm install
npx expo start
# Press 'w' for web · 'a' for Android · 'i' for iOS
```

---

## Environment Variables

### Web (`ExamFlex-SA/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Backend (`backend/.env`)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/examflex
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
PORT=3001
```

---

## Tech Stack

| Layer        | Technology                              |
|--------------|-----------------------------------------|
| Web Frontend | Next.js 14, React 18, TypeScript 5      |
| Styling      | Tailwind CSS (ef-* namespace), Framer Motion |
| State        | Zustand (auth, quiz), TanStack React Query |
| Mobile       | Expo 52, React Native 0.76, Expo Router |
| Backend      | NestJS, TypeORM, PostgreSQL             |
| Auth         | JWT (Bearer + httpOnly refresh cookie)  |
| API Docs     | Swagger (available at `/api` on backend) |

---

## Pending / Next Steps

- [ ] Backend leaderboard endpoint (`/analytics/leaderboard`) — wire to home + analytics
- [ ] Mobile app: API integration, auth, quiz engine
- [ ] Profile page (web + mobile)
- [ ] Notifications UI
- [ ] Payment / subscription flow
- [ ] Test coverage (Jest + React Testing Library)
- [ ] CI/CD pipeline (GitHub Actions — see `backend/.github/workflows/`)
- [ ] Production deployment (Vercel web · EAS Build mobile · Docker backend)

---

## Contributing

Follow the TDD methodology documented in [docs/methodology/](./docs/methodology/).
Run the backend load tests in `backend/tests/load/` before submitting PRs.

---

_ExamFlex-SA · Powering the next generation of South African professionals_
