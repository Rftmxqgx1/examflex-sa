# 📊 ExamFlex SA - PostgreSQL Database Schema

---

## Database Overview

- **Database Name:** exam_flex
- **Host:** Configured via environment variable
- **Port:** 5432 (default)
- **User:** Configured via environment variable
- **Password:** Configured via environment variable

---

## Entity Relationship Diagram

```
┌─────────────────┐     ┌─────────────────┐
│      User       │────<│  UserSubject   │
└────────┬────────┘     └─────────────────┘
         │
         ├──────┬──────────┬──────────────┐
         │      │          │              │
         ▼      ▼          ▼              ▼
┌───────────┐ ┌───────────┐ ┌────────────┐ ┌─────────────┐
│Subscription│ │  Payment  │ │Notification│ │ StudySchedule│
└───────────┘ └───────────┘ └────────────┘ └─────────────┘
         │
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│   ExamPaper     │────<│   Question     │
└─────────────────┘     └─────────────────┘
                              │
                              ▼
                      ┌─────────────────┐
                      │ QuestionAttempt │
                      └─────────────────┘
```

---

## Migration Files

### 1. Initial Schema (001_initial_schema.sql)

```sql
-- Migration: 001_initial_schema.sql
-- Created: February 2026
-- Description: Core tables for ExamFlex SA

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- USERS & AUTHENTICATION
-- ============================================

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    avatar VARCHAR(500),
    region VARCHAR(50), -- Province: gauteng, kzn, wc, etc.
    grade INTEGER CHECK (grade IN (10, 11, 12)),
    tier VARCHAR(20) DEFAULT 'starter' CHECK (tier IN ('starter', 'pro', 'elite')),
    referral_code VARCHAR(20) UNIQUE,
    referral_count INTEGER DEFAULT 0,
    profile_complete BOOLEAN DEFAULT FALSE,
    onboarding_step VARCHAR(50) DEFAULT 'welcome',
    google_id VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User subjects (many-to-many)
CREATE TABLE user_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subject_id VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, subject_id)
);

-- Indexes for users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_referral_code ON users(referral_code);
CREATE INDEX idx_users_tier ON users(tier);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- ============================================
-- SUBJECTS
-- ============================================

CREATE TABLE subjects (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(10) NOT NULL,
    category VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default NSC subjects
INSERT INTO subjects (id, name, code, category) VALUES
('math', 'Mathematics', 'MAT', 'Mathematics'),
('math_lit', 'Mathematical Literacy', 'MLT', 'Mathematics'),
('phys_sci', 'Physical Sciences', 'PHY', 'Sciences'),
('life_sci', 'Life Sciences', 'LIF', 'Sciences'),
('accounting', 'Accounting', 'ACC', 'Commerce'),
('business', 'Business Studies', 'BUS', 'Commerce'),
('economics', 'Economics', 'ECO', 'Commerce'),
('geography', 'Geography', 'GEO', 'Humanities'),
('history', 'History', 'HIS', 'Humanities'),
('english', 'English Home Language', 'ENG', 'Languages'),
('afrikaans', 'Afrikaans First Additional', 'AFR', 'Languages'),
('isi_zulu', 'isiZulu Home Language', 'ZUL', 'Languages'),
('cat', 'Computer Applications Technology', 'CAT', 'Technology'),
('it', 'Information Technology', 'INF', 'Technology'),
('tourism', 'Tourism', 'TUR', 'Services');

-- ============================================
-- EXAM PAPERS & QUESTIONS
-- ============================================

CREATE TABLE exam_papers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subject_id VARCHAR(50) REFERENCES subjects(id),
    year INTEGER NOT NULL CHECK (year >= 2010 AND year <= EXTRACT(YEAR FROM CURRENT_DATE)),
    period VARCHAR(20) NOT NULL CHECK (period IN ('term1', 'term2', 'term3', 'term4', 'final')),
    grade_type VARCHAR(10) NOT NULL CHECK (grade_type IN ('hg', 'sg')), -- Higher Grade, Standard Grade
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
_id, year,    UNIQUE(subject period, grade_type)
);

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    paper_id UUID REFERENCES exam_papers(id) ON DELETE CASCADE,
    question_number INTEGER NOT NULL,
    content TEXT NOT NULL,
    options JSONB, -- For multiple choice: ["A", "B", "C", "D"]
    correct_answer TEXT NOT NULL,
    marks INTEGER DEFAULT 1,
    grade_type VARCHAR(10) CHECK (grade_type IN ('hg', 'sg')),
    input_type VARCHAR(20) DEFAULT 'multiple_choice' CHECK (input_type IN ('multiple_choice', 'keypad')),
    explanation TEXT,
    topic VARCHAR(100),
    difficulty VARCHAR(20) DEFAULT 'medium' CHECK (difficulty IN ('easy', 'medium', 'hard')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for papers and questions
CREATE INDEX idx_papers_subject ON exam_papers(subject_id);
CREATE INDEX idx_papers_year ON exam_papers(year);
CREATE INDEX idx_papers_period ON exam_papers(period);
CREATE INDEX idx_questions_paper ON questions(paper_id);
CREATE INDEX idx_questions_topic ON questions(topic);

-- ============================================
-- QUIZ & ATTEMPTS
-- ============================================

CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    paper_id UUID REFERENCES exam_papers(id),
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    total_marks INTEGER DEFAULT 0,
    grading_mode VARCHAR(20) DEFAULT 'medium' CHECK (grading_mode IN ('strict', 'medium', 'lenient')),
    status VARCHAR(20) DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned'))
);

CREATE TABLE question_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_attempt_id UUID REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id),
    user_answer TEXT,
    is_correct BOOLEAN,
    marks_obtained DECIMAL(5,2),
    time_taken_seconds INTEGER,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for quiz
CREATE INDEX idx_quiz_user ON quiz_attempts(user_id);
CREATE INDEX idx_quiz_paper ON quiz_attempts(paper_id);
CREATE INDEX idx_attempts_quiz ON question_attempts(quiz_attempt_id);

-- ============================================
-- STUDY SCHEDULES
-- ============================================

CREATE TABLE study_schedules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subject_id VARCHAR(50) REFERENCES subjects(id),
    scheduled_date DATE NOT NULL,
    duration_minutes INTEGER DEFAULT 30,
    topic VARCHAR(255),
    completed BOOLEAN DEFAULT FALSE,
    completed_at TIMESTAMP,
    reminder_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_schedule_user_date ON study_schedules(user_id, scheduled_date);

-- ============================================
-- SUBSCRIPTIONS & PAYMENTS
-- ============================================

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    tier VARCHAR(20) NOT NULL CHECK (tier IN ('starter', 'pro', 'elite')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    auto_renew BOOLEAN DEFAULT FALSE,
    cancelled_at TIMESTAMP,
    parent_id UUID REFERENCES users(id), -- For family/child subscriptions
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'ZAR',
    payment_method VARCHAR(50),
    transaction_id VARCHAR(255) UNIQUE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    failed_at TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_subscriptions_user ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_parent ON subscriptions(parent_id);
CREATE INDEX idx_payments_user ON payments(user_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================
-- NOTIFICATIONS
-- ============================================

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('reminder', 'achievement', 'referral', 'subscription', 'study_plan', 'progress', 'system')),
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB,
    channel VARCHAR(20) DEFAULT 'in_app' CHECK (channel IN ('in_app', 'push', 'email')),
    is_read BOOLEAN DEFAULT FALSE,
    scheduled_for TIMESTAMP,
    sent_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_for);

-- ============================================
-- ANALYTICS
-- ============================================

CREATE TABLE user_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    questions_attempted INTEGER DEFAULT 0,
    correct_answers INTEGER DEFAULT 0,
    time_spent_minutes INTEGER DEFAULT 0,
    streak_days INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, date)
);

CREATE TABLE achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    achievement_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, achievement_type)
);

-- Indexes
CREATE INDEX idx_analytics_user_date ON user_analytics(user_id, date DESC);
CREATE INDEX idx_achievements_user ON achievements(user_id);

-- ============================================
-- REFERALS
-- ============================================

CREATE TABLE referrals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    referrer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    referee_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reward_months INTEGER DEFAULT 3,
    applied BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(referee_id)
);

CREATE INDEX idx_referrals_referrer ON referrals(referrer_id);

-- ============================================
-- TIMESTAMPS TRIGGER
-- ============================================

-- Update updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_papers_updated_at
    BEFORE UPDATE ON exam_papers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- SEED DATA
-- ============================================

-- Create admin user (password: admin123 - CHANGE IN PRODUCTION)
INSERT INTO users (email, name, password_hash, tier, region, grade, referral_code, profile_complete, onboarding_step)
VALUES 
    ('admin@examflex.sa', 'Admin User', '$2b$10$YourHashHere', 'elite', 'gauteng', 12, 'ADMIN001', true, 'complete'),
    ('demo@examflex.sa', 'Demo Student', '$2b$10$YourHashHere', 'starter', 'gauteng', 12, 'DEMO2024', true, 'complete');

-- ============================================
-- VIEWS
-- ============================================

-- User progress view
CREATE OR REPLACE VIEW user_progress AS
SELECT 
    u.id as user_id,
    u.name,
    u.tier,
    u.region,
    u.grade,
    COUNT(DISTINCT qa.id) as total_questions,
    COUNT(DISTINCT CASE WHEN qa.is_correct THEN qa.id END) as correct_answers,
    COALESCE(ROUND(
        COUNT(DISTINCT CASE WHEN qa.is_correct THEN qa.id END)::numeric / 
        NULLIF(COUNT(DISTINCT qa.id), 0) * 100, 2
    ), 0) as accuracy_percentage,
    MAX(qa.attempted_at) as last_activity
FROM users u
LEFT JOIN quiz_attempts qa ON qa.user_id = u.id
LEFT JOIN question_attempts qat ON qat.quiz_attempt_id = qa.id
GROUP BY u.id, u.name, u.tier, u.region, u.grade;

-- Subscription status view
CREATE OR REPLACE VIEW subscription_status AS
SELECT 
    s.id as subscription_id,
    s.user_id,
    u.email,
    s.tier,
    s.start_date,
    s.end_date,
    s.is_active,
    s.auto_renew,
    CASE 
        WHEN s.end_date < CURRENT_DATE THEN 'expired'
        WHEN s.end_date <= CURRENT_DATE + INTERVAL '7 days' THEN 'expiring_soon'
        ELSE 'active'
    END as status
FROM subscriptions s
JOIN users u ON u.id = s.user_id;

-- ============================================
-- END OF MIGRATION 001
-- ============================================
```

---

## Additional Migrations

### 2. Add Payment Gateway Tables (002_payment_gateway.sql)

```sql
-- Migration: 002_payment_gateway.sql
-- Description: Payment gateway integration tables

-- Payment methods
CREATE TABLE payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- card, eft, cash
    provider VARCHAR(20), -- payfast, stripe, yoco
    last_four VARCHAR(4),
    expiry_month INTEGER,
    expiry_year INTEGER,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Invoices
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subscription_id UUID REFERENCES subscriptions(id),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'ZAR',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid', 'void', 'refunded')),
    due_date DATE,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Webhooks log
CREATE TABLE webhook_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    provider VARCHAR(20) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_webhooks_provider ON webhook_logs(provider, event_type);
```

### 3. Add Push Notifications (003_push_notifications.sql)

```sql
-- Migration: 003_push_notifications.sql
-- Description: Push notification tokens and settings

-- User push tokens
CREATE TABLE push_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(500) NOT NULL,
    device_type VARCHAR(20) NOT NULL CHECK (device_type IN ('ios', 'android', 'web')),
    device_id VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, token)
);

-- Email preferences
CREATE TABLE notification_preferences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,
    study_reminders BOOLEAN DEFAULT TRUE,
    achievement_notifications BOOLEAN DEFAULT TRUE,
    marketing_emails BOOLEAN DEFAULT FALSE,
    frequency VARCHAR(20) DEFAULT 'daily' CHECK (frequency IN ('realtime', 'daily', 'weekly')),
    quiet_hours_start TIME DEFAULT '21:00',
    quiet_hours_end TIME DEFAULT '07:00',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## Environment Variables

Create a `.env` file:

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=exam_flex

# App
NODE_ENV=development
PORT=3000
JWT_SECRET=your_super_secret_jwt_key

# Payment Gateway (example: PayFast)
PAYFAST_MERCHANT_ID=your_merchant_id
PAYFAST_PASSPHRASE=your_passphrase
PAYFAST_MODE=test

# Email (SMTP)
SMTP_HOST=smtp.mailtrap.io
SMTP_PORT=2525
SMTP_USER=your_user
SMTP_PASS=your_pass

# Push Notifications (FCM)
FCM_SERVER_KEY=your_fcm_key

# External APIs
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_secret
```

---

## Running Migrations

```bash
# Install TypeORM CLI globally
npm install -g typeorm

# Generate a new migration
npm run migration:generate -- src/migrations/InitSchema

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

---

*Document Version: 1.0*
*For: ExamFlex SA*
*Last Updated: February 2026*
