CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    code VARCHAR(20) UNIQUE NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 0,
    currency VARCHAR(3) NOT NULL DEFAULT 'ZAR',
    "durationDays" INT,
    features JSONB NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);

CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" VARCHAR NOT NULL,
    "planId" VARCHAR NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    "startDate" TIMESTAMP NOT NULL,
    "endDate" TIMESTAMP,
    "autoRenew" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_us_user_status ON user_subscriptions("userId", status);
CREATE INDEX idx_us_user_id ON user_subscriptions("userId");

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userSubscriptionId" VARCHAR NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'ZAR',
    method VARCHAR(20) NOT NULL DEFAULT 'other',
    provider VARCHAR(255),
    reference VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    "paidAt" TIMESTAMP,
    notes TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_pay_sub_status ON payments("userSubscriptionId", status);
CREATE INDEX idx_pay_sub_id ON payments("userSubscriptionId");

CREATE TABLE student_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" VARCHAR UNIQUE NOT NULL,
    "fullName" VARCHAR(255) NOT NULL,
    grade INT NOT NULL,
    subjects JSONB NOT NULL DEFAULT '[]',
    interests TEXT NOT NULL DEFAULT '',
    "futureStudies" TEXT NOT NULL DEFAULT '',
    email VARCHAR(255) NOT NULL,
    "parentEmail" VARCHAR(255),
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_sp_user_id ON student_profiles("userId");

CREATE TABLE progress_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "profileId" VARCHAR NOT NULL,
    "subjectCode" VARCHAR(10) NOT NULL,
    "topicsCompleted" INT NOT NULL DEFAULT 0,
    "totalTopics" INT NOT NULL,
    "quizScore" FLOAT,
    "weekStart" DATE NOT NULL,
    notes TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_pr_profile_subject ON progress_records("profileId", "subjectCode");
CREATE INDEX idx_pr_profile_week ON progress_records("profileId", "weekStart");

CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" VARCHAR NOT NULL,
    type VARCHAR(20) NOT NULL,
    "subjectCode" VARCHAR,
    "paperId" VARCHAR,
    rating INT,
    comment TEXT NOT NULL,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "adminNotes" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_feedback_user_id ON feedback("userId");

CREATE TABLE ai_query_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" VARCHAR,
    "sessionId" VARCHAR,
    "queryText" TEXT NOT NULL,
    "responseText" TEXT,
    language VARCHAR,
    "responseTimeMs" INT,
    "tokensUsed" INT NOT NULL DEFAULT 0,
    "modelUsed" VARCHAR,
    "subjectCode" VARCHAR,
    topics JSONB,
    success BOOLEAN NOT NULL DEFAULT true,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_aql_user_id ON ai_query_logs("userId");

CREATE TABLE papers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    "subjectCode" VARCHAR(20) NOT NULL,
    grade INT NOT NULL,
    year INT NOT NULL,
    "examType" VARCHAR(30) NOT NULL,
    "paperNumber" INT NOT NULL DEFAULT 1,
    "totalMarks" INT,
    duration INT,
    "fileUrl" VARCHAR(1024),
    "fileSize" INT,
    source VARCHAR(20) NOT NULL DEFAULT 'upload',
    province VARCHAR(60),
    language VARCHAR(30),
    "downloadCount" INT NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    checksum VARCHAR(64),
    metadata JSONB,
    "scrapedAt" TIMESTAMPTZ,
    "uploadedBy" VARCHAR(100),
    "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
    "updatedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_papers_subj_year_exam ON papers("subjectCode", year, "examType", "paperNumber");
CREATE INDEX idx_papers_year ON papers(year);
CREATE INDEX idx_papers_active ON papers("isActive");
CREATE INDEX idx_papers_subj_code ON papers("subjectCode");
CREATE INDEX idx_papers_year_idx ON papers(year);

CREATE TABLE paper_downloads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "paperId" VARCHAR NOT NULL,
    "userId" VARCHAR,
    "ipAddress" VARCHAR(45),
    "userAgent" TEXT,
    "downloadedAt" TIMESTAMP NOT NULL DEFAULT now()
);
CREATE INDEX idx_pd_paper ON paper_downloads("paperId", "downloadedAt");
CREATE INDEX idx_pd_paper_id ON paper_downloads("paperId");
CREATE INDEX idx_pd_user_id ON paper_downloads("userId");

CREATE TABLE scrape_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "runType" VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'running',
    "provincesScraped" JSONB,
    "papersFound" INT NOT NULL DEFAULT 0,
    "papersAdded" INT NOT NULL DEFAULT 0,
    "papersArchived" INT NOT NULL DEFAULT 0,
    "errorMessage" TEXT,
    "startedAt" TIMESTAMPTZ NOT NULL,
    "completedAt" TIMESTAMPTZ,
    "createdAt" TIMESTAMP NOT NULL DEFAULT now()
);
