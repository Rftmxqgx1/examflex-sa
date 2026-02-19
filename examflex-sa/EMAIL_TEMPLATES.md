# 📧 ExamFlex SA - Email Templates

---

## 1. Welcome Email (New User Registration)

**Subject:** Welcome to ExamFlex SA! 🎉 Your exam prep journey starts now

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to ExamFlex SA</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { text-align: center; padding: 40px 0; }
        .logo { font-size: 32px; font-weight: bold; }
        .content { background: #1E293B; border-radius: 16px; padding: 40px; }
        .btn { display: inline-block; background: #6366F1; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold; }
        .footer { text-align: center; padding: 20px; color: #94A3B8; font-size: 14px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">📚⚡ ExamFlex SA</div>
        </div>
        <div class="content">
            <h1 style="color: white; margin-top: 0;">Welcome, {{name}}! 🎉</h1>
            <p style="color: #94A3B8; font-size: 18px;">Your journey to acing your NSC exams starts here!</p>
            
            <p style="color: #F8FAFC;">With ExamFlex SA, you get:</p>
            <ul style="color: #F8FAFC; line-height: 2;">
                <li>✅ Real NSC Past Papers</li>
                <li>✅ AI-Powered Auto-Marking</li>
                <li>✅ Smart Study Plans</li>
                <li>✅ Progress Tracking</li>
            </ul>
            
            <div style="text-align: center; margin: 40px 0;">
                <a href="https://examflex.sa/start" class="btn">Start Studying Now</a>
            </div>
            
            <p style="color: #94A3B8;">Use your referral code <strong style="color: #F59E0B;">{{referralCode}}</strong> to invite friends and earn free months!</p>
        </div>
        <div class="footer">
            <p>© 2026 ExamFlex SA. Crush Your Exams! 📚⚡</p>
            <p>
                <a href="https://examflex.sa/unsubscribe" style="color: #94A3B8;">Unsubscribe</a> | 
                <a href="https://examflex.sa/privacy" style="color: #94A3B8;">Privacy</a>
            </p>
        </div>
    </div>
</body>
</html>
```

---

## 2. Subscription Confirmation Email

**Subject:** Payment Confirmed! 🎊 Your ExamFlex Pro is active

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Subscription Confirmed</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .content { background: #1E293B; border-radius: 16px; padding: 40px; }
        .highlight { background: #6366F1; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0; }
        .features { background: #334155; border-radius: 12px; padding: 20px; }
        .feature-item { display: flex; align-items: center; margin: 10px 0; color: #F8FAFC; }
        .checkmark { color: #10B981; margin-right: 10px; }
    </style>
</head>
<body>
    <div class="container">
        <div style="text-align: center; padding: 20px;">
            <span style="font-size: 48px;">📚⚡</span>
        </div>
        <div class="content">
            <h1 style="color: white; text-align: center;">You're all set, {{name}}! 🎉</h1>
            
            <div class="highlight">
                <p style="color: white; font-size: 14px; margin: 0;">SUBSCRIPTION</p>
                <p style="color: white; font-size: 28px; font-weight: bold; margin: 5px 0;">{{tier}} Plan</p>
                <p style="color: rgba(255,255,255,0.8); margin: 0;">Valid until {{endDate}}</p>
            </div>
            
            <h3 style="color: white;">Your Pro Features:</h3>
            <div class="features">
                <div class="feature-item"><span class="checkmark">✓</span> Unlimited questions</div>
                <div class="feature-item"><span class="checkmark">✓</span> Full past paper access</div>
                <div class="feature-item"><span class="checkmark">✓</span> AI auto-marking</div>
                <div class="feature-item"><span class="checkmark">✓</span> Study reminders</div>
                <div class="feature-item"><span class="checkmark">✓</span> Priority support</div>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="https://examflex.sa/dashboard" style="display: inline-block; background: #10B981; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold;">Go to Dashboard</a>
            </div>
        </div>
    </div>
</body>
</html>
```

---

## 3. Study Reminder Email

**Subject:** 📚 Time to study {{subject}}! (Your daily practice awaits)

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Study Reminder</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #6366F1, #8B5CF6); padding: 40px; text-align: center; border-radius: 16px 16px 0 0; }
        .content { background: #1E293B; padding: 40px; border-radius: 0 0 16px 16px; }
        .stat-box { background: #334155; border-radius: 12px; padding: 20px; text-align: center; margin: 15px 0; }
        .stat-number { font-size: 36px; font-weight: bold; color: #10B981; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="color: white; margin: 0;">📚 {{subject}}</h1>
            <p style="color: rgba(255,255,255,0.9);">Your daily practice session is ready!</p>
        </div>
        <div class="content">
            <p style="color: #F8FAFC; font-size: 18px;">Hey {{name}}! Ready to crush some questions?</p>
            
            <div class="stat-box">
                <div class="stat-number">{{streak}} 🔥</div>
                <p style="color: #94A3B8; margin: 5px 0;">Day Streak</p>
            </div>
            
            <p style="color: #94A3B8;">You've got {{questionsRemaining}} questions left today. Keep your streak going!</p>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="https://examflex.sa/practice?subject={{subjectId}}" style="display: inline-block; background: #6366F1; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold;">Start Practice</a>
            </div>
        </div>
    </div>
</body>
</html>
```

---

## 4. Achievement Email

**Subject:** 🏆 Achievement Unlocked: {{achievement}}!

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Achievement Unlocked</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; }
        .badge { background: linear-gradient(135deg, #F59E0B, #FBBF24); width: 120px; height: 120px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; font-size: 48px; }
        .content { background: #1E293B; padding: 40px; text-align: center; border-radius: 16px; }
    </style>
</head>
<body>
    <div class="container">
        <div style="padding: 40px 0; text-align: center;">
            <div class="badge">🏆</div>
        </div>
        <div class="content">
            <h1 style="color: white;">Achievement Unlocked!</h1>
            <h2 style="color: #F59E0B;">{{achievement}}</h2>
            <p style="color: #94A3B8;">{{description}}</p>
            <p style="color: #64748B; font-size: 14px;">Keep up the great work! You're doing amazing! 💪</p>
        </div>
    </div>
</body>
</html>
```

---

## 5. Referral Bonus Email

**Subject:** 🎁 You earned {{months}} months FREE! (Friend joined via your referral)

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Referral Bonus</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; }
        .content { background: #1E293B; padding: 40px; text-align: center; border-radius: 16px; }
        .bonus { background: linear-gradient(135deg, #10B981, #34D399); border-radius: 16px; padding: 30px; margin: 20px 0; }
        .bonus-amount { font-size: 64px; font-weight: bold; color: white; }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <span style="font-size: 64px;">🎉</span>
            <h1 style="color: white;">Your referral paid off!</h1>
            <p style="color: #94A3B8; font-size: 18px;">{{friendName}} joined ExamFlex using your referral code!</p>
            
            <div class="bonus">
                <p style="color: rgba(255,255,255,0.9); margin: 0;">BONUS</p>
                <div class="bonus-amount">{{months}} months</div>
                <p style="color: rgba(255,255,255,0.9); margin: 0;">FREE Pro subscription</p>
            </div>
            
            <p style="color: #94A3B8;">Share your code: <strong style="color: #F59E0B; font-size: 24px;">{{referralCode}}</strong></p>
            <p style="color: #64748B;">Max 10 referrals = 30 months free!</p>
        </div>
    </div>
</body>
</html>
```

---

## 6. Exam Season Reminder Email

**Subject:** 🎯 NSC Exams approaching! Your prep plan for {{subject}}

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Exam Season</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; }
        .header { background: linear-gradient(135deg, #EF4444, #F59E0B); padding: 40px; text-align: center; border-radius: 16px 16px 0 0; }
        .content { background: #1E293B; padding: 40px; border-radius: 0 0 16px 16px; }
        .timeline { border-left: 3px solid #6366F1; padding-left: 20px; margin: 20px 0; }
        .timeline-item { margin: 15px 0; color: #F8FAFC; }
        .timeline-date { color: #F59E0B; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1 style="color: white; margin: 0;">🎯 {{subject}} Exam Prep</h1>
            <p style="color: rgba(255,255,255,0.9);">Your personalized study timeline</p>
        </div>
        <div class="content">
            <p style="color: #F8FAFC; font-size: 18px;">Hi {{name}},</p>
            <p style="color: #94A3B8;">Based on your progress, here's your recommended study timeline:</p>
            
            <div class="timeline">
                <div class="timeline-item">
                    <span class="timeline-date">Week 1:</span> Review {{topic1}}
                </div>
                <div class="timeline-item">
                    <span class="timeline-date">Week 2:</span> Practice {{topic2}}
                </div>
                <div class="timeline-item">
                    <span class="timeline-date">Week 3:</span> Mock exam
                </div>
                <div class="timeline-item">
                    <span class="timeline-date">Final Week:</span> Review weak areas
                </div>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="https://examflex.sa/plan/{{subjectId}}" style="display: inline-block; background: #EF4444; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold;">View Full Plan</a>
            </div>
        </div>
    </div>
</body>
</html>
```

---

## 7. Cart Abandonment / Re-engagement Email

**Subject:** 😔 Don't leave your exams behind! Come back, {{name}}

**HTML Template:**
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>We Miss You</title>
    <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 0; background: #0F172A; }
        .container { max-width: 600px; margin: 0 auto; }
        .content { background: #1E293B; padding: 40px; text-align: center; border-radius: 16px; }
        .offer { background: #334155; border-radius: 12px; padding: 30px; margin: 20px 0; border: 2px solid #F59E0B; }
    </style>
</head>
<body>
    <div class="container">
        <div class="content">
            <span style="font-size: 64px;">😔</span>
            <h1 style="color: white;">We miss you, {{name}}!</h1>
            <p style="color: #94A3B8; font-size: 18px;">Your exam prep journey is waiting for you.</p>
            
            <div class="offer">
                <p style="color: #F59E0B; font-weight: bold; margin: 0;">SPECIAL OFFER</p>
                <p style="color: white; font-size: 24px; margin: 10px 0;">20% OFF Pro Plan</p>
                <p style="color: #94A3B8;">Use code: COMEBACK20</p>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
                <a href="https://examflex.sa/upgrade" style="display: inline-block; background: #6366F1; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: bold;">Resume Studying</a>
            </div>
            
            <p style="color: #64748B; font-size: 12px;">Offer valid for 48 hours only!</p>
        </div>
    </div>
</body>
</html>
```

---

## Email Variables

| Variable | Description |
|----------|-------------|
| `{{name}}` | User's first name |
| `{{email}}` | User's email address |
| `{{referralCode}}` | User's unique referral code |
| `{{tier}}` | Subscription tier (Starter/Pro/Elite) |
| `{{endDate}}` | Subscription end date |
| `{{subject}}` | Subject name |
| `{{subjectId}}` | Subject ID |
| `{{streak}}` | Current day streak |
| `{{questionsRemaining}}` | Questions remaining today |
| `{{achievement}}` | Achievement name |
| `{{description}}` | Achievement description |
| `{{friendName}}` | Friend's name who referred |
| `{{months}}` | Free months earned |
| `{{topic1}}` | Study topic week 1 |
| `{{topic2}}` | Study topic week 2 |

---

*Document Version: 1.0*
*For: ExamFlex SA*
