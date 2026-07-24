import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { TestModule } from "./test.module";
import { JwtAuthGuard } from "./auth/jwt-auth.guard";
import { Reflector } from "@nestjs/core";
import { Request, Response, NextFunction } from "express";

function securityHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  next();
}

async function bootstrap() {
  const app = await NestFactory.create(TestModule);
  
  // Configure CORS properly
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:3001'];
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global validation pipe
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Global JWT guard
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector));

  // Security headers
  app.use(securityHeaders);

  const port = process.env.PORT || 3002;
  await app.listen(port);
  console.log(`ExamFlex SA test server running on http://localhost:${port}`);
  console.log('Testing endpoints:');
  console.log(`  GET  http://localhost:${port}/test-health (public)`);
  console.log(`  GET  http://localhost:${port}/test-protected (requires JWT)`);
  console.log(`  POST http://localhost:${port}/test-validation (public, validates input)`);
  console.log(`  GET  http://localhost:${port}/test-access (requires JWT)`);
}

bootstrap();
