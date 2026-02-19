<!-- PROJECT_BADGE -->
<div align="center">
  <img src="https://img.shields.io/badge/ExamFlex-SA-6366F1?style=for-the-badge&logo=education&logoColor=white" alt="ExamFlex SA">
  <img src="https://img.shields.io/badge/Version-1.0.0-10B981?style=flat" alt="Version">
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=flat" alt="License">
  <img src="https://img.shields.io/badge/NestJS-Ready-白色?style=flat&logo=nestjs" alt="NestJS">
  <img src="https://img.shields.io/badge/Flutter-Ready-白色?logo=flutter" alt="Flutter">
</div>

<!-- LOGO -->
<div align="center">
  <h1>📚⚡ ExamFlex SA</h1>
  <h3>South Africa's #1 NSC Exam Preparation Platform</h3>
  <p>AI-powered study app for Matric learners</p>
</div>

---

## 📋 Table of Contents

- [About](#about)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Mobile App Setup](#mobile-app-setup)
  - [Landing Page](#landing-page)
- [API Documentation](#api-documentation)
- [Database](#database)
- [Testing](#testing)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [Support](#support)
- [License](#license)

---

## 📖 About

**ExamFlex SA** is a comprehensive NSC (National Senior Certificate) exam preparation platform designed specifically for South African Matric students. Built with cutting-edge technology, it combines real exam papers with AI-powered features to help students achieve their best results.

### 🎯 Mission
To democratize quality exam preparation for every South African student, regardless of their background.

### 👥 Target Audience
- Grade 10-12 NSC students
- Parents managing their children's education
- Tutors and study groups

---

## ✨ Features

### Core Features
- 📄 **Real NSC Past Papers** - Access questions from actual Department of Basic Education exam papers
- 🤖 **AI Auto-Marking** - Upload handwritten answers for instant feedback
- 📅 **Smart Study Plans** - AI-generated personalized revision schedules
- 📊 **Progress Tracking** - Visual analytics showing improvement over time
- 📴 **Offline Mode** - Download papers for offline studying (Elite)
- 👨‍👩‍👧 **Parent Dashboard** - Monitor children's progress (Elite)

### Additional Features
- 🔔 **Smart Notifications** - Study reminders and achievement alerts
- 🎯 **Grading Modes** - Strict, Medium, and Lenient assessment options
- 🎁 **Referral Program** - Earn free months by inviting friends
- 📱 **Multi-platform** - iOS, Android, and Web

---

## 🛠 Tech Stack

### Backend
<div align="left">
  <img src="https://img.shields.io/badge/NestJS-10.3.0-E0234C?style=flat&logo=nestjs" alt="NestJS">
  <img src="https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/PostgreSQL-15-336791?style=flat&logo=postgresql" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/TypeORM-0.3-FF6D00?style=flat" alt="TypeORM">
  <img src="https://img.shields.io/badge/JWT-Auth-000000?style=flat" alt="JWT">
  <img src="https://img.shields.io/badge/Swagger-OpenAPI-85EA2D?style=flat" alt="Swagger">
</div>

### Mobile App
<div align="left">
  <img src="https://img.shields.io/badge/Flutter-3.16-02569B?style=flat&logo=flutter" alt="Flutter">
  <img src="https://img.shields.io/badge/Expo-54-000020?style=flat" alt="Expo">
  <img src="https://img.shields.io/badge/Zustand-5.0-000000?style=flat" alt="Zustand">
  <img src="https://img.shields.io/badge/React_Navigation-7-000000?style=flat" alt="React Navigation">
</div>

### Infrastructure
<div align="left">
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker" alt="Docker">
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat&logo=github-actions" alt="GitHub Actions">
  <img src="https://img.shields.io/badge/PM2-2B90EF?style=flat" alt="PM2">
</div>

---

## 📂 Project Structure

```
examflex-sa/
├── 📁 backend/                    # NestJS Backend API
│   ├── src/
│   │   ├── auth/                 # Authentication module
│   │   ├── users/                # User management
│   │   ├── subjects/             # Subject management
│   │   ├── questions/            # Question bank
│   │   ├── papers/               # Exam papers
│   │   ├── quiz/                 # Quiz & attempts
│   │   ├── analytics/            # Statistics & analytics
│   │   ├── notifications/        # Push notifications
│   │   ├── payments/             # Subscriptions & payments
│   │   ├── health/               # Health checks
│   │   └── scraper/              # PDF scraping service
│   ├── .github/workflows/        # CI/CD pipelines
│   └── package.json
│
├── 📁 examflex-sa/              # Flutter Mobile App (Expo)
│   ├── src/
│   │   ├── components/           # Reusable UI components
│   │   ├── screens/              # App screens
│   │   │   ├── onboarding/       # Onboarding flow
│   │   │   └── main/             # Main app screens
│   │   ├── services/             # API services
│   │   ├── stores/              # Zustand state management
│   │   ├── navigation/           # React Navigation
│   │   ├── theme/               # Design system
│   │   └── types/               # TypeScript types
│   ├── assets/                   # Images, fonts, icons
│   └── package.json
│
├── 📄 landing-page.html          # Marketing landing page
├── 📄 DATABASE_SCHEMA.md         # PostgreSQL schema
├── 📄 API_DOCUMENTATION.md       # API docs guide
├── 📄 EMAIL_TEMPLATES.md         # Email marketing
├── 📄 PRESS_RELEASE.md           # Launch press release
├── 📄 LEGAL_DOCS.md              # Privacy & Terms
├── 📄 SOCIAL_MEDIA_STRATEGY.md   # Marketing plan
├── 📄 FIGMA_BLUEPRINT.md         # Design system
├── 📄 AI_IMAGE_PROMPTS.md        # AI image generation
└── 📄 TEST_ENVIRONMENT.md        # Testing setup
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 15+
- Docker & Docker Compose (optional)
- Git

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/your-repo/examflex-sa.git
cd examflex-sa
```

2. **Navigate to backend**
```bash
cd backend
```

3. **Install dependencies**
```bash
npm install
```

4. **Configure environment variables**
```bash
cp .env.example .env.development
# Edit .env.development with your settings
```

5. **Start PostgreSQL with Docker**
```bash
docker-compose up -d postgres
```

6. **Run the application**
```bash
# Development
npm run start:dev

# Production
npm run build
npm run start:prod
```

7. **Access the API**
- API: http://localhost:3000/api
- Swagger Docs: http://localhost:3000/api/docs
- Health Check: http://localhost:3000/api/health

---

### Mobile App Setup

1. **Navigate to the app directory**
```bash
cd examflex-sa
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the development server**
```bash
npm start
```

4. **Run on specific platform**
```bash
npm run android  # Android
npm run ios      # iOS
npm run web      # Web
```

5. **Build APK**
```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleDebug
```

---

### Landing Page

Simply open `landing-page.html` in a browser, or deploy to any static hosting:

```bash
# Using serve
npx serve landing-page.html

# Deploy to GitHub Pages
# (See .github/workflows/landing-page.yml)
```

---

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI:** http://localhost:3000/api/docs
- **OpenAPI JSON:** http://localhost:3000/api/docs-json

### Key Endpoints

| Module | Endpoint | Description |
|--------|----------|-------------|
| Auth | `POST /api/auth/register` | Register new user |
| Auth | `POST /api/auth/login` | User login |
| Users | `GET /api/users/profile` | Get user profile |
| Users | `PATCH /api/users/profile` | Update profile |
| Subjects | `GET /api/subjects` | List all subjects |
| Questions | `GET /api/questions` | Get questions |
| Papers | `GET /api/papers` | Get exam papers |
| Quiz | `POST /api/quiz/submit` | Submit answer |
| Payments | `POST /api/subscription` | Create subscription |
| Notifications | `GET /api/notifications` | Get notifications |

---

## 🗄 Database

### Schema Overview

The database includes these core tables:
- `users` - User accounts and profiles
- `subjects` - NSC subjects
- `exam_papers` - Past exam papers
- `questions` - Question bank
- `quiz_attempts` - Quiz sessions
- `question_attempts` - Individual answers
- `subscriptions` - User subscriptions
- `payments` - Payment records
- `notifications` - User notifications
- `study_schedules` - Study plans
- `referrals` - Referral tracking

### Running Migrations

```bash
# Generate migration
npm run migration:generate -- src/migrations/InitSchema

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

---

## 🧪 Testing

### Backend Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:cov

# Watch mode
npm run test:watch
```

### Mobile App Tests

```bash
cd examflex-sa

# Run tests
npm test

# Run e2e tests (requires Detox)
npx detox test
```

---

## 🚢 Deployment

### Backend (Production)

1. **Configure environment variables**
```bash
cp .env.example .env.production
# Edit with production values
```

2. **Build the application**
```bash
npm run build
```

3. **Run with PM2**
```bash
pm2 start ecosystem.config.js
pm2 save
```

### Mobile App

1. **Generate native projects**
```bash
npx expo prebuild --platform android
npx expo prebuild --platform ios
```

2. **Build APK/AAB**
```bash
# Android
cd android && ./gradlew assembleRelease

# iOS (requires macOS)
cd ios && xcodebuild -workspace
```

3. **Submit to stores**
- Google Play Console
- Apple App Store Connect

### CI/CD

GitHub Actions workflows are configured in `.github/workflows/`:
- `backend-ci-cd.yml` - Backend testing and deployment
- `mobile-ci-cd.yml` - Mobile app builds
- `landing-page.yml` - Landing page deployment

---

## 🔐 Environment Variables

### Backend (.env)

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=exam_flex

# JWT
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d

# App
NODE_ENV=development
PORT=3000

# Payment Gateway
PAYFAST_MERCHANT_ID=your_merchant_id
PAYFAST_PASSPHRASE=your_passphrase
PAYFAST_MODE=test

# Email (SMTP)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_user
SMTP_PASS=your_pass

# External APIs
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_secret
```

---

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Coding Standards

- Use TypeScript strict mode
- Follow ESLint rules
- Write unit tests for new features
- Document all public APIs with Swagger decorators

---

## 🗺️ Roadmap

### Phase 1 - Launch (Q1 2026)
- [x] Core API with authentication
- [x] Question bank and papers
- [x] Quiz functionality
- [x] Basic subscriptions
- [x] Mobile app MVP
- [x] Landing page

### Phase 2 - Growth (Q2 2026)
- [ ] WhatsApp integration
- [ ] Live tutoring features
- [ ] Voice AI assistant
- [ ] Advanced analytics

### Phase 3 - Scale (Q3-Q4 2026)
- [ ] School/Institution plans
- [ ] Bursary finder
- [ ] University application guidance
- [ ] AI-powered essay grading

---

## 📞 Support

- **Email:** support@examflex.sa
- **Twitter:** @ExamFlexSA
- **Instagram:** @examflex.sa

### Documentation
- [API Documentation](API_DOCUMENTATION.md)
- [Database Schema](DATABASE_SCHEMA.md)
- [Email Templates](EMAIL_TEMPLATES.md)
- [Legal Documents](LEGAL_DOCS.md)

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with ❤️ for South African Students 🇿🇦</p>
  <p>© 2026 ExamFlex SA. All rights reserved.</p>
</div>

<!-- Links -->
[npm]: https://npmjs.com/
[node]: https://nodejs.org/
[nestjs]: https://nestjs.com/
[flutter]: https://flutter.dev/
[expo]: https://expo.dev/
[postgresql]: https://www.postgresql.org/
[docker]: https://www.docker.com/
