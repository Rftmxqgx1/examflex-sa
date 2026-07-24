const express = require('express');
const helmet = require('helmet');
const cors = require('cors');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// CORS configuration
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parsing with validation
app.use(express.json({ limit: '10mb' }));

// Test endpoints
app.get('/test-health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'examflex-sa-test', 
    timestamp: new Date().toISOString(),
    security: {
      headers: 'enabled',
      cors: 'enabled',
      validation: 'enabled'
    }
  });
});

app.post('/test-validation', (req, res) => {
  const { email, password, name } = req.body;
  
  // Basic validation
  const errors = [];
  
  if (!email || !email.includes('@')) {
    errors.push('Valid email required');
  }
  
  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed', 
      details: errors 
    });
  }
  
  res.json({ 
    message: 'Validation passed',
    received: { email, name: name.trim() }
  });
});

app.get('/test-protected', (req, res) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      error: 'Authorization required',
      message: 'Please provide a valid JWT token'
    });
  }
  
  // Mock JWT validation (in real app, verify with JWT library)
  const token = authHeader.substring(7);
  if (token === 'mock-valid-token') {
    res.json({ 
      message: 'Access granted',
      user: { id: '123', email: 'test@example.com', tier: 'pro' }
    });
  } else {
    res.status(401).json({ 
      error: 'Invalid token',
      message: 'JWT token is invalid or expired'
    });
  }
});

// Rate limiting simulation
let requestCount = {};
setInterval(() => { requestCount = {}; }, 60000); // Reset every minute

app.use((req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  requestCount[ip] = (requestCount[ip] || 0) + 1;
  
  if (requestCount[ip] > 100) {
    return res.status(429).json({ 
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please try again later.'
    });
  }
  
  res.setHeader('X-RateLimit-Limit', '100');
  res.setHeader('X-RateLimit-Remaining', Math.max(0, 100 - requestCount[ip]));
  
  next();
});

// Vercel uses export handler
module.exports = (req, res) => {
  app(req, res);
};
