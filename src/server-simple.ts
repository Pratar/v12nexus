// src/server-simple.ts
// V12Nexus MVP Server - Simplified Version
// MKK/GIOS methodology implementation

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockUsers = {
  'testuser': {
    id: 'testuser',
    username: 'testuser',
    email: 'test@example.com',
    reputation: {
      score: 100,
      level: 'SPROUT'
    }
  }
};

const mockContributions = [];

// Routes
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0-MVP'
  });
});

app.get('/api/users/:userId', (req, res) => {
  const { userId } = req.params;
  const user = mockUsers[userId];

  if (user) {
    res.json({
      success: true,
      data: user
    });
  } else {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found'
      }
    });
  }
});

app.post('/api/contributions', (req, res) => {
  const contribution = req.body;
  const contributionId = `contrib_${Date.now()}`;

  mockContributions.push({
    id: contributionId,
    status: 'submitted',
    ...contribution
  });

  res.json({
    success: true,
    data: {
      id: contributionId,
      status: 'submitted',
      ...contribution
    }
  });
});

app.get('/api/reputation/:userId', (req, res) => {
  const { userId } = req.params;
  const user = mockUsers[userId];

  if (user) {
    res.json({
      success: true,
      data: {
        userId,
        score: user.reputation.score,
        level: user.reputation.level
      }
    });
  } else {
    res.status(404).json({
      success: false,
      error: {
        code: 'USER_NOT_FOUND',
        message: 'User not found'
      }
    });
  }
});

app.get('/api/validation/:contributionId', (req, res) => {
  const { contributionId } = req.params;

  res.json({
    success: true,
    data: {
      contributionId,
      status: 'approved',
      score: 0.85
    }
  });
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
app.use((err, req, res, next) => {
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
