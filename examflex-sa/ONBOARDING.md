# ExamFlex SA - Onboarding Flow Specification

## 🎨 Design System

### Colors
```dart
// Primary Colors
primaryPurple: #8B5CF6
primaryCyan: #22D3EE
accentPink: #EC4899
successLime: #84CC16
warningOrange: #F97316

// Backgrounds  
bgDark: #0F0F1A
bgCard: #252542
bgElevated: #2D2D4A

// Text
textWhite: #FFFFFF
textSecondary: #A1A1AA
textMuted: #71717A
```

### Typography
- **Headings**: Clash Display Bold
- **Body**: Satoshi Regular
- **Numbers/Scores**: Space Mono

---

## 📱 Onboarding Screens

### Screen 1: Splash + Logo
```
┌─────────────────────────────────┐
│                                 │
│         📚⚡                   │
│                                 │
│       ExamFlex SA              │
│    "Crush Your Exams"          │
│                                 │
│     [Loading Animation]        │
│     ████████████░░░░░         │
│                                 │
└─────────────────────────────────┘
```
- Animated logo with pulse effect
- Gradient background (purple → pink → cyan)
- Auto-navigate to Login after 2s

---

### Screen 2: Welcome + Auth
```
┌─────────────────────────────────┐
│                                 │
│         📚⚡                   │
│                                 │
│     Welcome to                 │
│       ExamFlex SA              │
│                                 │
│   "Your secret weapon for      │
│    crushing the NSC exams"     │
│                                 │
│   ┌─────────────────────────┐  │
│   │  Continue with Google  │  │
│   │   [G] Sign in with Gmail │  │
│   └─────────────────────────┘  │
│                                 │
│      or sign up with           │
│      📧 email & password       │
│                                 │
│    [Terms] [Privacy]          │
└─────────────────────────────────┘
```
- Google Sign-In button (primary CTA)
- Email/Password fallback
- Animated gradient background
- Terms acceptance checkbox

---

### Screen 3: Name Entry
```
┌─────────────────────────────────┐
│  ←                            │
│                                 │
│   What should we               │
│   call you? 📝                │
│                                 │
│   ┌─────────────────────────┐  │
│   │ First Name             │  │
│   └─────────────────────────┘  │
│                                 │
│   ┌─────────────────────────┐  │
│   │ Last Name              │  │
│   └─────────────────────────┘  │
│                                 │
│         Continue →             │
│                                 │
└─────────────────────────────────┘
```
- Animated text fields
- Skip option available
- Auto-capitalize first letter

---

### Screen 4: Region Selection
```
┌─────────────────────────────────┐
│  ←                            │
│                                 │
│   Where are you                │
│   studying? 🌍               │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 🔍 Search province...    │  │
│   └─────────────────────────┘  │
│                                 │
│   ┌──────────┐ ┌──────────┐   │
│   │  Gauteng │ │   KZN    │   │
│   │    ✓    │ │          │   │
│   └──────────┘ └──────────┘   │
│                                 │
│   ┌──────────┐ ┌──────────┐   │
│   │  W.Cape  │ │   EC     │   │
│   └──────────┘ └──────────┘   │
│                                 │
│   [...more provinces...]        │
│                                 │
└─────────────────────────────────┘
```
- Grid of province cards
- Selection indicator (checkmark)
- Search filter

---

### Screen 5: Subject Selection
```
┌─────────────────────────────────┐
│  ←                            │
│                                 │
│   Pick your subjects           │
│   📚 (select 2-5)            │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 🔍 Search subjects...    │  │
│   └─────────────────────────┘  │
│                                 │
│   ✓ Mathematics               │
│   ✓ Physical Sciences         │
│     Life Sciences              │
│     Geography                 │
│   ✓ History                   │
│     ...                        │
│                                 │
│   Selected: 3/5              │
│                                 │
│         Continue →             │
│                                 │
└─────────────────────────────────┘
```
- Checkbox list with search
- Max selection based on tier
- Animated selection count

---

### Screen 6: Tier Selection (CRITICAL)
```
┌─────────────────────────────────┐
│                                 │
│   Choose Your                  │
│   Power Level ⚡               │
│                                 │
│  ┌───────────────────────────┐ │
│  │ 🚀 STARTER                │ │
│  │ Free                      │ │
│  │ ─────────────────────────│ │
│  │ • 20 questions/day        │ │
│  │ • 2 subjects             │ │
│  │ • Term 1 & 2 papers      │ │
│  │                           │ │
│  │      [Select]            │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │ ⚡ PRO          [Popular]  │ │
│  │ R49/month                 │ │
│  │ ─────────────────────────│ │
│  │ • Unlimited questions     │ │
│  │ • 5 subjects             │ │
│  │ • All exam periods        │ │
│  │ • HG & SG                │ │
│  │                           │ │
│  │      [Select]            │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │ 🔥 ELITE                  │ │
│  │ R99/month                 │ │
│  │ ─────────────────────────│ │
│  │ • Everything in Pro       │ │
│  │ • All subjects            │ │
│  │ • AI-powered insights    │ │
│  │ • Certificate            │ │
│  │                           │ │
│  │      [Select]            │ │
│  └───────────────────────────┘ │
│                                 │
└─────────────────────────────────┘
```
- Animated card selection
- Highlight popular option (Pro)
- Gradient borders on selection

---

### Screen 7: Grade Type
```
┌─────────────────────────────────┐
│  ←                            │
│                                 │
│   What's your                 │
│   academic level? 🎯          │
│                                 │
│  ┌───────────────────────────┐ │
│  │                           │ │
│  │      🎯                   │ │
│  │                           │ │
│  │   Higher Grade           │ │
│  │                           │ │
│  │ Challenging questions     │ │
│  │ for university-bound      │ │
│  │ students                 │ │
│  │                           │ │
│  │      [Select]            │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │                           │ │
│  │      📚                   │ │
│  │                           │ │
│  │  Standard Grade          │ │
│  │                           │ │
│  │ Moderate difficulty       │ │
│  │ for all learners         │ │
│  │                           │ │
│  │      [Select]            │ │
│  └───────────────────────────┘ │
│                                 │
└─────────────────────────────────┘
```
- Two large option cards
- Icon + description

---

### Screen 8: Current Quarter
```
┌─────────────────────────────────┐
│  ←                            │
│                                 │
│   Which exam are               │
│   you prepping for? 📅       │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 📅 Term 1 - March      │  │
│   │ First term assessment   │  │
│   └─────────────────────────┘  │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 📅 Term 2 - June        │  │
│   │ Mid-year examination    │  │
│   └─────────────────────────┘  │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 📅 Term 3 - September   │  │
│   │ Preliminary papers       │  │
│   └─────────────────────────┘  │
│                                 │
│   ┌─────────────────────────┐  │
│   │ 🎯 FINAL - November     │  │
│   │ NSC Final Exams         │  │
│   └─────────────────────────┘  │
│                                 │
└─────────────────────────────────┘
```

---

### Screen 9: Home Dashboard
```
┌─────────────────────────────────┐
│  👤  Hi, [Name]!    🔔  ⚙️    │
├─────────────────────────────────┤
│                                 │
│  📊 Quick Stats                │
│  ┌──────┐ ┌──────┐ ┌──────┐  │
│  │ 🔥 7 │ │ 📈 85%│ │ ⏱ 2m │  │
│  │streak│ │accuracy│ │/quest│  │
│  └──────┘ └──────┘ └──────┘  │
│                                 │
│  📚 Start Practicing           │
│  ┌─────────────────────────────┐
│  │  📐 Mathematics             │
│  │  Term 3 • 20 Qs           │
│  │  [▶ Start Quiz]           │
│  └─────────────────────────────┘
│                                 │
│  ┌─────────────────────────────┐
│  │ 🧪 Physical Sciences        │
│  │ Final • 30 Qs              │
│  │ [▶ Start Quiz]            │
│  └─────────────────────────────┘
│                                 │
│  [+ Generate Custom Paper]     │
│                                 │
└─────────────────────────────────┘
```

---

## 🎮 Question Interaction Types

### Multiple Choice
```
┌─────────────────────────────────┐
│  Q1. What is 2 + 2?           │
│  ─────────────────────        │
│                                 │
│  A) 3    ○                    │
│                                 │
│  B) 4    ● ← SELECTED         │
│                                 │
│  C) 5    ○                    │
│                                 │
│  D) 6    ○                    │
│                                 │
│  [Skip]          [Submit]     │
│                                 │
└─────────────────────────────────┘
```

### Numeric Keypad
```
┌─────────────────────────────────┐
│  Q2. Calculate 15 × 12        │
│  ─────────────────────        │
│                                 │
│           180                  │
│         ┌──────────┐           │
│         │ 1 2 3   │           │
│         │ 4 5 6   │           │
│         │ 7 8 9   │           │
│         │ . 0 ⌫  │           │
│         └──────────┘           │
│                                 │
│  [Skip]          [Submit]     │
│                                 │
└─────────────────────────────────┘
```

---

## ✨ Micro-Animations

### Button Press
```dart
// Scale down on press
transform: scale(0.95)
duration: 100ms

// Scale back on release  
transform: scale(1.0)
duration: 150ms
```

### Card Selection
```dart
// Glow effect on selection
boxShadow: [
  BoxShadow(
    color: primaryPurple.withOpacity(0.5),
    blurRadius: 20,
    spreadRadius: 2,
  )
]
```

### Progress Indicators
```dart
// Shimmer loading
LinearGradient(
  colors: [purple, pink, cyan],
  stops: [0.0, 0.5, 1.0],
)

// Animated shimmer sweep
animation: sweep 2s infinite
```

---

## 📱 Responsive Breakpoints

| Screen Size | Layout |
|-------------|--------|
| < 360px | Single column, smaller fonts |
| 360-414px | Standard mobile layout |
| > 414px | Tablet/Web centered max-width 480px |

---

## 🎯 Key UX Principles

1. **One action per screen** - Don't overwhelm
2. **Skip available** - Let users proceed
3. **Progress visible** - Show onboarding progress
4. **Instant feedback** - Animations on every action
5. **Error prevention** - Validate before submit
6. **Dark mode default** - Matches Gen-Z preference
