// src/server-optimized.ts
// V12Nexus MVP Server - Optimized Version
// MKK/GIOS methodology implementation

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data with enhanced structure
const mockUsers = new Map([
  ['testuser', {
    id: 'testuser',
    username: 'testuser',
    email: 'test@example.com',
    reputation: {
      score: 100,
      level: 'SPROUT',
      contributions: 5,
      lastUpdated: new Date()
    }
  }],
  ['admin', {
    id: 'admin',
    username: 'admin',
    email: 'admin@v12nexus.com',
    reputation: {
      score: 500,
      level: 'TREE',
      contributions: 25,
      lastUpdated: new Date()
    }
  }]
]);

const mockContributions = new Map();
const mockValidations = new Map();

// Utility functions
const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

const calculateReputationLevel = (score: number) => {
  if (score >= 1000) return 'ECOSYSTEM';
  if (score >= 500) return 'FOREST';
  if (score >= 200) return 'TREE';
  if (score >= 100) return 'SAPLING';
  if (score >= 50) return 'SPROUT';
  return 'SEEDLING';
};

// Routes
app.get('/health', (req, res) => {
  const uptime = process.uptime();
  const memoryUsage = process.memoryUsage();

  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.round(uptime),
    version: '1.0.0-MVP-Optimized',
    memory: {
      used: Math.round(memoryUsage.heapUsed / 1024 / 1024),
      total: Math.round(memoryUsage.heapTotal / 1024 / 1024)
    },
    stats: {
      users: mockUsers.size,
      contributions: mockContributions.size,
      validations: mockValidations.size
    }
  });
});

app.get('/api/users/:userId', (req, res) => {
  const { userId } = req.params;
  const user = mockUsers.get(userId);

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
  const contributionId = generateId('contrib');

  const newContribution = {
    id: contributionId,
    userId: contribution.userId || 'testuser',
    type: contribution.type || 'CODE',
    value: contribution.value || 10,
    description: contribution.description || 'Test contribution',
    status: 'submitted',
    createdAt: new Date(),
    verified: false
  };

  mockContributions.set(contributionId, newContribution);

  res.json({
    success: true,
    data: newContribution
  });
});

app.get('/api/reputation/:userId', (req, res) => {
  const { userId } = req.params;
  const user = mockUsers.get(userId);

  if (user) {
    // Calculate dynamic reputation based on contributions
    const userContributions = Array.from(mockContributions.values())
      .filter(c => c.userId === userId);

    const totalValue = userContributions.reduce((sum, c) => sum + c.value, 0);
    const reputationScore = Math.max(user.reputation.score, totalValue);
    const reputationLevel = calculateReputationLevel(reputationScore);

    res.json({
      success: true,
      data: {
        userId,
        score: reputationScore,
        level: reputationLevel,
        contributions: userContributions.length,
        lastUpdated: new Date()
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
  const contribution = mockContributions.get(contributionId);

  if (contribution) {
    const validationId = generateId('valid');
    const validation = {
      id: validationId,
      contributionId,
      status: 'approved',
      score: 0.85,
      validatorId: 'system',
      timestamp: new Date()
    };

    mockValidations.set(validationId, validation);

    res.json({
      success: true,
      data: validation
    });
  } else {
    res.status(404).json({
      success: false,
      error: {
        code: 'CONTRIBUTION_NOT_FOUND',
        message: 'Contribution not found'
      }
    });
  }
});

app.get('/api/stats', (req, res) => {
  res.json({
    success: true,
    data: {
      totalUsers: mockUsers.size,
      totalContributions: mockContributions.size,
      totalValidations: mockValidations.size,
      systemUptime: process.uptime(),
      memoryUsage: process.memoryUsage()
    }
  });
});

// MVP Timer and Enhanced Logging
const MVP_DURATION = 5 * 60 * 1000; // 5 minutes
const startTime = Date.now();
let requestCount = 0;

console.log('🚀 V12Nexus MVP Server Starting (Optimized Version)...');
console.log(`⏰ MVP will run for ${MVP_DURATION / 1000} seconds`);
console.log(`📊 Enhanced logging enabled for performance monitoring`);

// Request counter middleware
app.use((req, res, next) => {
  requestCount++;
  next();
});

// Performance monitoring with enhanced metrics
setInterval(() => {
  const uptime = Date.now() - startTime;
  const memoryUsage = process.memoryUsage();
  const cpuUsage = process.cpuUsage();

  console.log(`📈 MVP Status - Uptime: ${Math.round(uptime / 1000)}s, Memory: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB, Requests: ${requestCount}`);

  if (uptime >= MVP_DURATION) {
    console.log('⏰ MVP Timer expired - Shutting down gracefully');
    console.log('📊 Final Performance Report:');
    console.log(`   - Total Runtime: ${Math.round(uptime / 1000)}s`);
    console.log(`   - Peak Memory: ${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`);
    console.log(`   - Total Requests: ${requestCount}`);
    console.log(`   - Average Requests/sec: ${Math.round(requestCount / (uptime / 1000))}`);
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
  console.log(`📊 Stats endpoint: http://localhost:${PORT}/api/stats`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Received SIGINT - Shutting down gracefully');
  const uptime = Date.now() - startTime;
  console.log(`📊 Final Report - Runtime: ${Math.round(uptime / 1000)}s, Requests: ${requestCount}`);
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Received SIGTERM - Shutting down gracefully');
  const uptime = Date.now() - startTime;
  console.log(`📊 Final Report - Runtime: ${Math.round(uptime / 1000)}s, Requests: ${requestCount}`);
  process.exit(0);
});
