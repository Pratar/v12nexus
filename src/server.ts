// src/server.ts
// V12Nexus MVP Server with Timer and Logging
// MKK/GIOS methodology implementation

import cors from 'cors';
import express from 'express';
import { APIController } from './api/rest/controllers/APIController';
import { AuthService } from './core/auth/services/AuthService';
import { ReputationService } from './core/reputation/services/ReputationService';
import { ValidationService } from './core/validation/services/ValidationService';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Services
const apiController = new APIController();
const reputationService = new ReputationService();
const validationService = new ValidationService();
const authService = new AuthService();

// Routes
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/api/users/:userId', (req, res) => {
  apiController.getUserProfile(req, res);
});

app.post('/api/contributions', (req, res) => {
  apiController.submitContribution(req, res);
});

app.get('/api/reputation/:userId', (req, res) => {
  apiController.calculateReputation(req, res);
});

app.get('/api/validation/:contributionId', (req, res) => {
  apiController.validateContribution(req, res);
});

// MVP Timer and Logging
const MVP_DURATION = 5 * 60 * 1000; // 5 minutes
const startTime = Date.now();

console.log('🚀 V12Nexus MVP Server Starting...');
console.log(`⏰ MVP will run for ${MVP_DURATION / 1000} seconds`);
console.log(`📊 Logging enabled for performance monitoring`);

// Performance monitoring
setInterval(() => {
  const uptime = Date.now() - startTime;
  const memoryUsage = process.memoryUsage();

  console.log(`📈 MVP Status - Uptime: ${Math.round(uptime / 1000)}s, Memory: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`);

  if (uptime >= MVP_DURATION) {
    console.log('⏰ MVP Timer expired - Shutting down gracefully');
    console.log('📊 Final Performance Report:');
    console.log(`   - Total Runtime: ${Math.round(uptime / 1000)}s`);
    console.log(`   - Peak Memory: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`);
    console.log(`   - Status: MVP completed successfully`);

    process.exit(0);
  }
}, 10000); // Log every 10 seconds

// Error handling
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: err.message
    }
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌐 V12Nexus MVP Server running on port ${PORT}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📝 API endpoints available at http://localhost:${PORT}/api/`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT - Shutting down gracefully');
  const uptime = Date.now() - startTime;
  console.log(`📊 Final Report - Runtime: ${Math.round(uptime / 1000)}s`);
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM - Shutting down gracefully');
  const uptime = Date.now() - startTime;
  console.log(`📊 Final Report - Runtime: ${Math.round(uptime / 1000)}s`);
  process.exit(0);
});
