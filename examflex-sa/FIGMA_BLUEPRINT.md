# 🎨 ExamFlex SA - Figma Design System Blueprint 📋 Instructions


##This document provides the exact structure to set up your Figma file. Follow each page and frame precisely.

---

## Page 1: 📘 Cover & Guidelines

### Frame: Cover Image (1920x1080)
```
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│   ┌─────────┐                                                    │
│   │  📖⚡   │          ExamFlex SA                              │
│   │         │        Crush Your Exams 📚⚡                     │
│   │ EXAM    │                                                    │
│   │ FLEX    │        [App Screens Preview]                      │
│   └─────────┘                                                    │
│                                                                  │
│        🔵 #6366F1 (Primary/Indigo)                              │
│        🟢 #10B981 (Secondary/Green)                             │
│        🟠 #F59E0B (Accent/Amber)                               │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Color Palette Swatches
| Name | Hex | Usage |
|------|-----|-------|
| Primary/Indigo | #6366F1 | Buttons, headers, backgrounds |
| Primary Dark | #4F46E5 | Pressed states, gradients |
| Primary Light | #818CF8 | Highlights, secondary elements |
| Secondary/Green | #10B981 | Success, correct answers |
| Accent/Amber | #F59E0B | Warnings, highlights, CTAs |
| Background Dark | #0F172A | Main app background |
| Background Light | #1E293B | Cards, surfaces |
| Surface | #334155 | Input fields, containers |
| Text Primary | #F8FAFC | Main text |
| Text Secondary | #94A3B8 | Subtitles, hints |
| Error | #EF4444 | Wrong answers, errors |

### Typography Scale
| Style | Font | Size | Weight | Line Height |
|-------|------|------|--------|-------------|
| H1/Display | Inter | 48px | Bold (700) | 56px |
| H2/Title | Inter | 32px | Bold (700) | 40px |
| H3/Heading | Inter | 24px | Semibold (600) | 32px |
| Body Large | Inter | 18px | Regular (400) | 28px |
| Body | Inter | 16px | Regular (400) | 24px |
| Body Small | Inter | 14px | Regular (400) | 20px |
| Caption | Inter | 12px | Regular (400) | 16px |
| Button | Inter | 16px | Semibold (600) | 24px |

### Frame: Usage Guidelines

#### Logo Clear Space
- Minimum clear space: 24px all sides
- Never place text or graphics within clear space

#### Minimum Size Requirements
- App Icon: 48x48px
- Button: 44x44px (minimum touch target)
- Input field height: 48px

#### Do's ✅
- Use brand colors only from palette
- Maintain contrast ratios (4.5:1 minimum)
- Use Inter font family
- Keep 8px grid system

#### Don'ts ❌
- Don't stretch or distort the logo
- Don't change logo colors
- Don't add effects (shadows, glows) to logo
- Don't place logo on busy backgrounds

---

## Page 2: 🚀 Assets (Export Ready)

### Frame: App Icon (1024x1024)
```
┌────────────────────────────┐
│                            │
│   ┌────────────────────┐   │
│   │                    │   │
│   │   📖 (white)      │   │
│   │   ⚡ (amber)      │   │
│   │                    │   │
│   │  EXAM FLEX        │   │
│   │                    │   │
│   └────────────────────┘   │
│                            │
│   Background: #6366F1      │
│                            │
└────────────────────────────┘
```

**Layer Structure:**
```
App_Icon_1024
├── Background_Indigo (1024x1024, fill #6366F1, corner radius 200)
├── Icon_Book_White (vector path)
├── Icon_Lightning_Amber (vector path)
└── Text_ExamFlex (if needed)
```

**Export Settings:**
- [x] PNG
- [x] 1x: 1024x1024
- [x] 2x: 2048x2048
- [x] 3x: 3072x3072

### Frame: Social Banner (1200x630)
```
┌─────────────────────────────────────────────────────────────────────┐
│                                                                     │
│  ┌─────┐                                              🔥 HOT      │
│  │📖⚡ │  ExamFlex SA                                         │
│  │     │  Crush Your NSC Exams                                │
│  └─────┘                                                      │
│                                                                     │
│  ✓ Real NSC Past Papers      ✓ AI Auto-Marking                    │
│  ✓ Smart Study Plans        ✓ Track Your Progress                 │
│                                                                     │
│  [Google Play Badge]  [App Store Badge]                          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

**Layer Structure:**
```
Social_Banner_1200x630
├── Background_Gradient (#6366F1 to #4F46E5)
├── Decorative_Circle_TopLeft (opacity 5%)
├── Decorative_Circle_BottomRight (opacity 5%)
├── Logo_Icon_Left
├── Text_Main_Title ("ExamFlex SA")
├── Text_Tagline ("Crush Your NSC Exams")
├── Feature_List (4 items)
├── Store_Badges (Google Play + App Store)
└── Lightning_Accent_Right
```

**Export Settings:**
- [x] PNG
- [x] 1x: 1200x630

### Frame: Feature Icons (512x512 each)

#### Icon 1: AI_Marking
- Brain/robot with checkmark
- Color: #6366F1 on white
- Usage: "AI Auto-Marking feature"

#### Icon 2: Past_Papers
- Document stack with star
- Color: #10B981 on white
- Usage: "NSC Past Papers"

#### Icon 3: Study_Plan
- Calendar with lightning
- Color: #F59E0B on white
- Usage: "Smart Study Plans"

#### Icon 4: Progress
- Chart trending up
- Color: #6366F1 on white
- Usage: "Track Progress"

---

## Page 3: 📱 UI Kit (Future Proofing)

### Components: Buttons
```
Button_Primary
├── States: Default, Hover, Pressed, Disabled
├── Variants: Primary (#6366F1), Secondary (#10B981), Outline
└── Sizes: Small (36px), Medium (44px), Large (52px)

Button_Secondary
├── Background: #10B981
└── Same states as primary

Button_Outline
├── Background: Transparent
├── Border: 2px #6366F1
└── Text: #6366F1
```

### Components: Input Fields
```
Input_Field
├── Height: 48px
├── Corner radius: 12px
├── Background: #334155
├── Border (focused): #6366F1
├── Border (error): #EF4444
└── States: Default, Focused, Error, Disabled
```

### Components: Navigation
```
Bottom_Tab_Bar
├── Height: 80px (+ safe area)
├── Background: #0F172A
├── Border top: 1px #334155
├── 5 tabs: Home, Papers, Practice, Schedule, Profile
└── Active indicator: #6366F1

Tab_Item
├── Icon: 24x24px
├── Label: Caption size
├── Active: #6366F1
└── Inactive: #64748B
```

### Components: Cards
```
Card_Default
├── Background: #1E293B
├── Corner radius: 16px
├── Padding: 24px
└── Shadow: none (flat design)

Card_Elevated
├── Same as default
└── Shadow: 0 4px 12px rgba(0,0,0,0.3)

Card_Outlined
├── Same as default
└── Border: 1px #334155
```

---

## 📦 Design Tokens (For Developers)

### Colors (CSS Variables)
```css
:root {
  --color-primary: #6366F1;
  --color-primary-dark: #4F46E5;
  --color-primary-light: #818CF8;
  --color-secondary: #10B981;
  --color-accent: #F59E0B;
  --color-background: #0F172A;
  --color-surface: #1E293B;
  --color-surface-light: #334155;
  --color-text: #F8FAFC;
  --color-text-secondary: #94A3B8;
  --color-text-muted: #64748B;
  --color-error: #EF4444;
  --color-success: #10B981;
  --color-border: #334155;
}
```

### Spacing (8px Grid)
```css
:root {
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-xxl: 48px;
}
```

### Border Radius
```css
:root {
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-xxl: 24px;
  --radius-full: 9999px;
}
```

---

## ✅ Figma Setup Checklist

- [ ] Create new Figma file: "ExamFlex-SA_Design_System"
- [ ] Set up Page 1: Cover & Guidelines
- [ ] Set up Page 2: Assets with proper layers
- [ ] Set up Page 3: UI Kit with components
- [ ] Create Color Styles (Local Styles)
- [ ] Create Text Styles (Local Styles)
- [ ] Export App Icon at 1x, 2x, 3x
- [ ] Export Social Banner at 1x
- [ ] Export Feature Icons
- [ ] Share with developers

---

*Blueprint Version: 1.0*
*Created for: ExamFlex SA*
*Date: February 2026*
