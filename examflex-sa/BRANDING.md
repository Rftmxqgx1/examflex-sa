# 🎯 ExamFlex SA - Brand Guide

## Core Brand Identity

### Platform Name
- **Primary**: ExamFlex SA
- **Tagline**: "Crush Your Exams 📚⚡"
- **Mission**: "Making NSC exam preparation addictive, adaptive, and achievable for every South African learner"

### Visual Identity

#### Color Palette
```css
:root {
  /* Primary - Electric Purple (Energy, Focus) */
  --primary-500: #8B5CF6;
  --primary-600: #7C3AED;
  --primary-700: #6D28D9;
  
  /* Secondary - Neon Cyan (Tech, Future) */
  --secondary-400: #22D3EE;
  --secondary-500: #06B6D4;
  
  /* Accent - Hot Pink (Gen-Z Energy) */
  --accent-500: #EC4899;
  --accent-400: #F472B6;
  
  /* Success - Lime Green */
  --success-500: #84CC16;
  --success-400: #A3E635;
  
  /* Warning - Orange */
  --warning-500: #F97316;
  
  /* Background - Deep Space */
  --bg-primary: #0F0F1A;
  --bg-secondary: #1A1A2E;
  --bg-card: #252542;
  --bg-elevated: #2D2D4A;
  
  /* Text */
  --text-primary: #FFFFFF;
  --text-secondary: #A1A1AA;
  --text-muted: #71717A;
  
  /* Gradients */
  --gradient-hero: linear-gradient(135deg, #8B5CF6 0%, #EC4899 50%, #22D3EE 100%);
  --gradient-card: linear-gradient(180deg, #252542 0%, #1A1A2E 100%);
  --gradient-button: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%);
}
```

### Typography
- **Headings**: "Clash Display" (Bold, 700)
- **Body**: "Satoshi" (Regular 400, Medium 500)
- **Accent/Numbers**: "Space Mono" (for scores, timers)
- **Sizes**:
  - Hero: 48-64px
  - H1: 32px
  - H2: 24px
  - H3: 20px
  - Body: 16px
  - Small: 14px
  - Caption: 12px

### Visual Effects
- **Glassmorphism**: `backdrop-filter: blur(12px); background: rgba(255,255,255,0.05);`
- **Glow Effects**: `box-shadow: 0 0 40px rgba(139, 92, 246, 0.3);`
- **Card Hover**: Scale 1.02 + glow intensify
- **Loading States**: Shimmer + skeleton screens
- **Micro-interactions**: Button press scale 0.95, ripple effects

### Iconography
- Rounded corners (8px)
- Stroke weight: 2px
- Animated icons for achievements

---

## Subscription Tiers

### Tier 1 - STARTER 🚀
- **Price**: Free (R0/month)
- **Daily Questions**: 20/day
- **Subjects**: 2 max
- **Features**:
  - Basic quizzes
  - Term 1 & 2 papers
  - Progress tracking
  - Ads supported
- **Banner Color**: #22D3EE (Cyan)

### Tier 2 - PRO ⚡
- **Price**: R49/month
- **Daily Questions**: Unlimited
- **Subjects**: 5 subjects
- **Features**:
  - All exam periods
  - Higher + Standard Grade
  - Analytics dashboard
  - No ads
  - Offline mode
- **Banner Color**: #8B5CF6 (Purple)

### Tier 3 - ELITE 🔥
- **Price**: R99/month  
- **Daily Questions**: Unlimited
- **Subjects**: All subjects
- **Features**:
  - Everything in Pro
  - AI-powered weak spots
  - Priority support
  - Early access new features
  - Certificate of completion
  - Exam readiness score
- **Banner Color**: #EC4899 (Pink)

---

## South African Regions (Provinces)

```typescript
export const SOUTH_AFRICAN_REGIONS = [
  { code: 'GP', name: 'Gauteng', cities: ['Johannesburg', 'Pretoria', 'Vereeniging'] },
  { code: 'KZN', name: 'KwaZulu-Natal', cities: ['Durban', 'Pietermaritzburg', 'Richards Bay'] },
  { code: 'WC', name: 'Western Cape', cities: ['Cape Town', 'Stellenbosch', 'George'] },
  { code: 'EC', name: 'Eastern Cape', cities: ['Port Elizabeth', 'East London', 'Mthatha'] },
  { code: 'LP', name: 'Limpopo', cities: ['Polokwane', 'Thabazimbi', 'Mokopane'] },
  { code: 'MP', name: 'Mpumalanga', cities: ['Nelspruit', 'Witbank', 'Secunda'] },
  { code: 'FS', name: 'Free State', cities: ['Bloemfontein', 'Bethlehem', 'Welkom'] },
  { code: 'NW', name: 'North West', cities: ['Rustenburg', 'Klerksdorp', 'Mahikeng'] },
  { code: 'NC', name: 'Northern Cape', cities: ['Kimberley', 'Upington', 'Springbok'] },
] as const;
```

---

## NSC Subjects

### Core Subjects
1. Mathematics
2. Physical Sciences
3. Life Sciences
4. Geography
5. History
6. English Home Language
7. Afrikaans First Additional Language

### Electives
8. Accounting
9. Economics
10. Business Studies
11. Information Technology
12. Computer Applications Technology
13. Engineering Graphics and Design
14. Civil Technology
15. Electrical Technology
16. Mechanical Technology
17. Hospitality Studies
18. Tourism
19. Visual Arts
20. Music

---

## Grade Types

```typescript
export const GRADE_TYPES = {
  HIGHER_GRADE: 'HG',
  STANDARD_GRADE: 'SG',
} as const;

export const TIER_LEVELS = {
  TIER_1: 1,
  TIER_2: 2, 
  TIER_3: 3,
} as const;
```

---

## Onboarding Flow

```
[Google Login] 
    ↓
[Welcome Screen] → Enter Name & Surname
    ↓
[Region Selection] → Select Province
    ↓
[Subject Selection] → Pick 2-5 Subjects
    ↓
[Tier Selection] → STARTER / PRO / ELITE
    ↓
[Quarter Selection] → Term 1-4 or Final
    ↓
[Home Dashboard]
```

---

## Question Types

### 1. Multiple Choice (MCQ)
- 4 options (A, B, C, D)
- Tap to select
- Instant feedback

### 2. Numeric/Keypad
- Calculator-style input
- Decimal support
- Scientific notation
- Unit selection

### 3. True/False
- Simple binary choice
- Quick tap

### 4. Fill in the Blank
- Text input
- Case insensitive matching
