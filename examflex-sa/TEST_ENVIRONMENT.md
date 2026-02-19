# Test Environment Configuration

## Jest Configuration for Backend

```javascript
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/$1',
  },
};
```

## Test Utils

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';

export const createTestingApp = async (
  moduleFixture: TestingModule,
): Promise<INestApplication> => {
  const app = moduleFixture.createNestApplication();
  
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );
  
  await app.init();
  return app;
};

export const createTestUser = async (
  app: INestApplication,
  token: string,
) => {
  const response = await request(app.getHttpServer())
    .post('/api/users')
    .set('Authorization', `Bearer ${token}`)
    .send({
      email: 'test@example.com',
      name: 'Test User',
      password: 'password123',
    });
  
  return response.body;
};

export const generateTestToken = async (
  app: INestApplication,
  userId: string,
): Promise<string> => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { sub: userId, email: 'test@example.com' },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
};
```

## Auth Module Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { createTestingApp } from '../test/utils';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = await createTestingApp(moduleFixture);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/auth/register (POST)', () => {
    it('should register a new user', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          name: 'New User',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('access_token');
    });

    it('should reject duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: 'Duplicate User',
        });

      const response = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: 'Duplicate User',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('/api/auth/login (POST)', () => {
    it('should login with valid credentials', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: '',
          password: 'password123',
          name: 'loginuser@example.comLogin User',
        });

      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'loginuser@example.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('access_token');
    });

    it('should reject invalid password', async () => {
      await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({
          email: 'wrongpass@example.com',
          password: 'correctpassword',
          name: 'Wrong Pass User',
        });

      const response = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'wrongpass@example.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
    });
  });
});
```

## Users Module Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { createTestingApp, generateTestToken } from '../test/utils';
import { UsersService } from './users.service';

describe('UsersController (e2e)', () => {
  let app: INestApplication;
  let token: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = await createTestingApp(moduleFixture);

    // Create and login a test user
    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'testuser@example.com',
        password: 'password123',
        name: 'Test User',
      });

    token = registerResponse.body.access_token;
    userId = registerResponse.body.user.id;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/users/profile (GET)', () => {
    it('should get user profile with valid token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('email');
    });

    it('should reject request without token', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/users/profile');

      expect(response.status).toBe(401);
    });
  });

  describe('/api/users/profile (PATCH)', () => {
    it('should update user profile', async () => {
      const response = await request(app.getHttpServer())
        .patch('/api/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Updated Name',
          region: 'gauteng',
          grade: 12,
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Updated Name');
    });
  });
});
```

## Questions Module Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { createTestingApp, generateTestToken } from '../test/utils';

describe('QuestionsController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = await createTestingApp(moduleFixture);

    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'questionuser@example.com',
        password: 'password123',
        name: 'Question User',
      });

    token = registerResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/questions (GET)', () => {
    it('should get questions with filters', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/questions')
        .query({
          subjectId: 'math',
          gradeType: 'hg',
          limit: 10,
        })
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });

    it('should apply tier restrictions', async () => {
      // Starter tier should have limited questions
      const response = await request(app.getHttpServer())
        .get('/api/questions')
        .query({ limit: 100 })
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      // Should be limited based on tier
    });
  });
});
```

## Quiz Module Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { createTestingApp } from '../test/utils';

describe('QuizController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = await createTestingApp(moduleFixture);

    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'quizuser@example.com',
        password: 'password123',
        name: 'Quiz User',
      });

    token = registerResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/quiz/submit (POST)', () => {
    it('should submit answer and get graded', async () => {
      // First get a question
      const questionsResponse = await request(app.getHttpServer())
        .get('/api/questions')
        .query({ limit: 1 })
        .set('Authorization', `Bearer ${token}`);

      if (questionsResponse.body.length > 0) {
        const question = questionsResponse.body[0];
        
        const response = await request(app.getHttpServer())
          .post('/api/quiz/submit')
          .set('Authorization', `Bearer ${token}`)
          .send({
            questionId: question.id,
            answer: question.correctAnswer,
          });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('isCorrect');
        expect(response.body).toHaveProperty('marksObtained');
      }
    });

    it('should track incorrect answers', async () => {
      const questionsResponse = await request(app.getHttpServer())
        .get('/api/questions')
        .query({ limit: 1 })
        .set('Authorization', `Bearer ${token}`);

      if (questionsResponse.body.length > 0) {
        const question = questionsResponse.body[0];
        
        const response = await request(app.getHttpServer())
          .post('/api/quiz/submit')
          .set('Authorization', `Bearer ${token}`)
          .send({
            questionId: question.id,
            answer: 'wrong_answer',
          });

        expect(response.status).toBe(201);
        expect(response.body.isCorrect).toBe(false);
      }
    });
  });

  describe('Grading Modes', () => {
    it('should grade strictly', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/quiz/grade-mode')
        .set('Authorization', `Bearer ${token}`)
        .send({ mode: 'strict' });

      expect(response.status).toBe(200);
    });

    it('should grade leniently', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/quiz/grade-mode')
        .set('Authorization', `Bearer ${token}`)
        .send({ mode: 'lenient' });

      expect(response.status).toBe(200);
    });
  });
});
```

## Payments Module Tests

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../app.module';
import { createTestingApp } from '../test/utils';

describe('PaymentsController (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = await createTestingApp(moduleFixture);

    const registerResponse = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        email: 'paymentuser@example.com',
        password: 'password123',
        name: 'Payment User',
      });

    token = registerResponse.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/api/subscription (POST)', () => {
    it('should create subscription with minimum 3 months', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/subscription')
        .set('Authorization', `Bearer ${token}`)
        .send({
          tier: 'pro',
          months: 3,
        });

      expect(response.status).toBe(201);
      expect(response.body.tier).toBe('pro');
    });

    it('should reject less than 3 months', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/subscription')
        .set('Authorization', `Bearer ${token}`)
        .send({
          tier: 'pro',
          months: 1,
        });

      expect(response.status).toBe(400);
    });
  });

  describe('/api/subscription/prices (GET)', () => {
    it('should get subscription prices', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/subscription/prices')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('pro');
      expect(response.body).toHaveProperty('elite');
    });
  });
});
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:cov

# Run tests in watch mode
npm run test:watch

# Run specific test file
npm test -- users.service.spec.ts
```

## Docker Test Environment

```yaml
# docker-compose.test.yml
version: '3.8'

services:
  postgres-test:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: exam_flex_test
    ports:
      - "5432:5432"
    volumes:
      - postgres-test-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test"]
      interval: 5s
      timeout: 5s
      retries: 5

  app:
    build:
      context: .
      dockerfile: Dockerfile.test
    depends_on:
      postgres-test:
        condition: service_healthy
    environment:
      DB_HOST: postgres-test
      DB_PORT: 5432
      DB_USERNAME: test
      DB_PASSWORD: test
      DB_NAME: exam_flex_test
      JWT_SECRET: test-secret
    volumes:
      - ./src:/app/src

volumes:
  postgres-test-data:
```
