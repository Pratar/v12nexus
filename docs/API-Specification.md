# API Specification

Complete API specification for V12Nexus platform based on the v12.tex mathematical models.

## 🎯 **Overview**

The V12Nexus API provides comprehensive access to all platform features including reputation management, content creation, validation, and governance. This specification covers all endpoints, authentication, and integration patterns based on the mathematical models defined in v12.tex.

## 🔐 **Authentication**

### **API Keys**
```http
Authorization: Bearer <your-api-key>
```

### **JWT Tokens**
```http
Authorization: Bearer <jwt-token>
```

### **Web3 Authentication**
```http
X-Wallet-Address: <wallet-address>
X-Wallet-Signature: <signature>
X-Wallet-Message: <signed-message>
```

## 🌐 **Base URLs**

### **Production**
```
https://api.v12nexus.com/v1
```

### **Staging**
```
https://api-staging.v12nexus.com/v1
```

### **Development**
```
https://api-dev.v12nexus.com/v1
```

## 🧮 **Mathematical Model Integration**

### **Reputation Calculation Endpoint**
```http
POST /api/v1/reputation/calculate
Content-Type: application/json

{
  "userId": "user_123",
  "contributions": [
    {
      "type": "CODE",
      "value": 10,
      "quality": 0.9,
      "impact": 0.8,
      "scope": 0.7,
      "validationScore": 0.85,
      "bonusMultiplier": 1.2
    }
  ]
}
```

**Mathematical Implementation:**
```typescript
const calculateReputation = (contributions: Contribution[]): number => {
  return contributions.reduce((total, contrib) => {
    const weight = getContributionWeight(contrib.type);
    const value = contrib.quality * contrib.impact * contrib.scope;
    const validation = contrib.validationScore;
    const bonus = contrib.bonusMultiplier;

    return total + (weight * value * validation * bonus);
  }, 0);
};
```

### **Multi-Level Validation Endpoint**
```http
POST /api/v1/validation/validate
Content-Type: application/json

{
  "contributionId": "contrib_123",
  "validationLevel": "PEER_REVIEW",
  "validatorId": "validator_456",
  "scores": {
    "technicalAccuracy": 0.9,
    "codeQuality": 0.8,
    "documentation": 0.7,
    "innovation": 0.6,
    "communityValue": 0.8
  }
}
```

**Mathematical Implementation:**
```typescript
const calculateValidationScore = (
  autoScore: number,
  peerScores: number[],
  expertScore?: number
): number => {
  const peerAverage = peerScores.reduce((a, b) => a + b, 0) / peerScores.length;

  if (expertScore) {
    return (autoScore * 0.4 + peerAverage * 0.4 + expertScore * 0.2);
  }

  return (autoScore * 0.4 + peerAverage * 0.6);
};
```

## 👤 **User Management API**

### **Register User**
```http
POST /api/v1/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "walletAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "reputation": {
      "score": 0,
      "level": "SEEDLING",
      "contributions": 0
    },
    "createdAt": "2024-10-11T09:30:00Z"
  }
}
```

### **Get User Profile**
```http
GET /api/v1/users/{userId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "reputation": {
      "score": 150,
      "level": "SPROUT",
      "contributions": 25,
      "history": [
        {
          "timestamp": "2024-10-11T10:00:00Z",
          "score": 150,
          "change": 10,
          "reason": "contribution_validated"
        }
      ]
    },
    "permissions": {
      "canSubmitContributions": true,
      "canReviewContributions": true,
      "canVoteOnProposals": true,
      "canCreateProposals": false
    },
    "joinedAt": "2024-10-11T09:30:00Z",
    "lastActive": "2024-10-11T15:45:00Z"
  }
}
```

## 🏆 **Reputation System API**

### **Get User Reputation**
```http
GET /api/v1/reputation/{userId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "user_123",
    "score": 150,
    "level": "SPROUT",
    "contributions": [
      {
        "id": "contrib_456",
        "type": "CODE",
        "value": 10,
        "quality": 0.9,
        "impact": 0.8,
        "scope": 0.7,
        "validationScore": 0.85,
        "bonusMultiplier": 1.2,
        "finalScore": 8.5,
        "timestamp": "2024-10-11T10:00:00Z"
      }
    ],
    "levelBenefits": {
      "canReviewContributions": true,
      "canVoteOnProposals": true,
      "canCreateProposals": false,
      "canAccessAdvancedFeatures": false
    },
    "lastUpdated": "2024-10-11T10:00:00Z"
  }
}
```

### **Update Reputation**
```http
POST /api/v1/reputation/update
Content-Type: application/json

{
  "userId": "user_123",
  "contributionId": "contrib_456",
  "validationScore": 0.85,
  "bonusMultiplier": 1.2
}
```

**Mathematical Implementation:**
```typescript
const updateReputation = async (
  userId: string,
  contributionId: string,
  validationScore: number,
  bonusMultiplier: number
): Promise<ReputationUpdate> => {
  const contribution = await getContribution(contributionId);
  const user = await getUser(userId);

  const weight = getContributionWeight(contribution.type);
  const value = contribution.quality * contribution.impact * contribution.scope;
  const scoreChange = weight * value * validationScore * bonusMultiplier;

  const newScore = user.reputationScore + scoreChange;
  const newLevel = calculateReputationLevel(newScore);

  await updateUserReputation(userId, newScore, newLevel);

  return {
    userId,
    oldScore: user.reputationScore,
    newScore,
    scoreChange,
    oldLevel: user.reputationLevel,
    newLevel,
    timestamp: new Date()
  };
};
```

## 📝 **Contributions API**

### **Submit Contribution**
```http
POST /api/v1/contributions
Content-Type: application/json

{
  "type": "CODE",
  "title": "New Feature Implementation",
  "description": "Implemented user authentication feature with JWT tokens",
  "content": "// Code implementation here\nconst authService = new AuthService();",
  "quality": 0.9,
  "impact": 0.8,
  "scope": 0.7,
  "tags": ["javascript", "authentication", "security"],
  "difficulty": "INTERMEDIATE",
  "estimatedTime": 120
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "contrib_789",
    "type": "CODE",
    "title": "New Feature Implementation",
    "status": "PENDING",
    "submittedAt": "2024-10-11T11:00:00Z",
    "estimatedValidationTime": "2-3 days",
    "validationQueue": {
      "position": 5,
      "estimatedWaitTime": "4-6 hours"
    }
  }
}
```

### **Get Contribution**
```http
GET /api/v1/contributions/{contributionId}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "contrib_789",
    "type": "CODE",
    "title": "New Feature Implementation",
    "description": "Implemented user authentication feature with JWT tokens",
    "content": "// Code implementation here\nconst authService = new AuthService();",
    "author": {
      "id": "user_123",
      "name": "John Doe",
      "reputation": {
        "score": 150,
        "level": "SPROUT"
      }
    },
    "status": "VALIDATING",
    "validation": {
      "automaticScore": 0.8,
      "peerReviewScores": [0.85, 0.9, 0.8],
      "expertScore": null,
      "finalScore": 0.85,
      "feedback": [
        {
          "validatorId": "validator_456",
          "score": 0.85,
          "feedback": "Good implementation with minor improvements needed",
          "timestamp": "2024-10-11T12:00:00Z"
        }
      ]
    },
    "quality": {
      "technicalAccuracy": 0.9,
      "codeQuality": 0.8,
      "documentation": 0.7,
      "innovation": 0.6,
      "communityValue": 0.8,
      "overall": 0.76
    },
    "submittedAt": "2024-10-11T11:00:00Z",
    "updatedAt": "2024-10-11T12:00:00Z"
  }
}
```

## ✅ **Validation API**

### **Validate Contribution**
```http
POST /api/v1/validation/validate
Content-Type: application/json

{
  "contributionId": "contrib_789",
  "validationLevel": "PEER_REVIEW",
  "validatorId": "validator_456",
  "scores": {
    "technicalAccuracy": 0.9,
    "codeQuality": 0.8,
    "documentation": 0.7,
    "innovation": 0.6,
    "communityValue": 0.8
  },
  "feedback": "Good implementation with minor improvements needed",
  "suggestions": [
    "Add error handling for edge cases",
    "Improve code documentation",
    "Consider adding unit tests"
  ]
}
```

**Mathematical Implementation:**
```typescript
const validateContribution = async (
  contributionId: string,
  validationLevel: ValidationLevel,
  validatorId: string,
  scores: ValidationScores
): Promise<ValidationResult> => {
  const contribution = await getContribution(contributionId);
  const validator = await getUser(validatorId);

  // Calculate weighted score
  const weights = {
    technicalAccuracy: 0.3,
    codeQuality: 0.25,
    documentation: 0.2,
    innovation: 0.15,
    communityValue: 0.1
  };

  const weightedScore = Object.entries(scores).reduce(
    (total, [key, score]) => total + (score * weights[key]),
    0
  );

  // Apply validator reputation weight
  const validatorWeight = Math.min(validator.reputationScore / 100, 1);
  const finalScore = weightedScore * validatorWeight;

  await recordValidation(contributionId, validatorId, finalScore, validationLevel);

  return {
    contributionId,
    validatorId,
    score: finalScore,
    level: validationLevel,
    timestamp: new Date()
  };
};
```

### **Get Validation Rules**
```http
GET /api/v1/validation/rules
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "rule_1",
      "name": "Code Quality Check",
      "description": "Validates code quality metrics",
      "level": "AUTOMATIC",
      "weight": 0.3,
      "isActive": true,
      "criteria": [
        {
          "field": "syntax",
          "operator": "VALID",
          "value": true,
          "score": 1.0
        },
        {
          "field": "complexity",
          "operator": "LESS_THAN",
          "value": 10,
          "score": 0.8
        }
      ]
    }
  ]
}
```

## 🧠 **Knowledge Management API**

### **Create Content**
```http
POST /api/v1/content
Content-Type: application/json

{
  "title": "JavaScript Best Practices",
  "type": "TUTORIAL",
  "content": "# JavaScript Best Practices\n\n## Introduction\n...",
  "category": "programming",
  "tags": ["javascript", "best-practices", "tutorial"],
  "difficulty": "INTERMEDIATE",
  "estimatedTime": 30,
  "quality": {
    "completeness": 0.9,
    "accuracy": 0.95,
    "relevance": 0.85
  }
}
```

**Mathematical Implementation:**
```typescript
const calculateContentQuality = (quality: QualityMetrics): number => {
  return (
    quality.completeness * 0.3 +
    quality.accuracy * 0.4 +
    quality.relevance * 0.3
  );
};
```

### **Search Content**
```http
GET /api/v1/content/search?q=javascript&type=TUTORIAL&category=programming&page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": {
    "results": [
      {
        "id": "content_123",
        "title": "JavaScript Best Practices",
        "type": "TUTORIAL",
        "category": "programming",
        "author": {
          "id": "user_123",
          "name": "John Doe",
          "reputation": {
            "score": 150,
            "level": "SPROUT"
          }
        },
        "quality": 0.9,
        "views": 150,
        "likes": 25,
        "createdAt": "2024-10-11T10:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    },
    "filters": {
      "query": "javascript",
      "type": "TUTORIAL",
      "category": "programming"
    }
  }
}
```

## 🗳️ **Governance API**

### **Create Proposal**
```http
POST /api/v1/governance/proposals
Content-Type: application/json

{
  "title": "Platform Upgrade to v2.0",
  "description": "Proposal to upgrade platform to version 2.0 with new features",
  "type": "PLATFORM_UPGRADE",
  "category": "TECHNICAL",
  "implementationPlan": "Phase 1: Backend upgrade, Phase 2: Frontend update",
  "duration": 7
}
```

**Mathematical Implementation:**
```typescript
const calculateVotingPower = (user: User): number => {
  const baseReputation = user.reputationScore;
  const levelMultiplier = getLevelMultiplier(user.reputationLevel);
  const participationFactor = calculateParticipationFactor(user);
  const timeDecay = Math.exp(-0.1 * getDaysSinceLastActivity(user));

  return baseReputation * levelMultiplier * participationFactor * timeDecay;
};
```

### **Vote on Proposal**
```http
POST /api/v1/governance/proposals/{proposalId}/vote
Content-Type: application/json

{
  "vote": "FOR",
  "reasoning": "This upgrade will improve platform performance and user experience",
  "stake": 100
}
```

**Mathematical Implementation:**
```typescript
const calculateVoteWeight = (
  user: User,
  proposal: Proposal,
  stake: number
): number => {
  const reputationWeight = user.reputationScore;
  const stakeWeight = Math.log(1 + stake);
  const participationWeight = calculateParticipationWeight(user, proposal);

  return reputationWeight * stakeWeight * participationWeight;
};
```

## 📊 **Analytics API**

### **Get User Analytics**
```http
GET /api/v1/analytics/user/{userId}?period=month&metrics=reputation,contributions,engagement
```

**Response:**
```json
{
  "success": true,
  "data": {
    "userId": "user_123",
    "period": "month",
    "metrics": {
      "reputation": {
        "current": 150,
        "change": 25,
        "trend": "increasing",
        "history": [
          {
            "date": "2024-10-01",
            "score": 125
          },
          {
            "date": "2024-10-11",
            "score": 150
          }
        ]
      },
      "contributions": {
        "total": 25,
        "thisPeriod": 5,
        "byType": {
          "CODE": 15,
          "EDUCATION": 8,
          "REVIEW": 2
        }
      },
      "engagement": {
        "views": 500,
        "likes": 75,
        "shares": 25,
        "comments": 30
      }
    }
  }
}
```

## 🔍 **Search API**

### **Global Search**
```http
GET /api/v1/search?q=javascript&type=all&page=1&limit=20
```

**Mathematical Implementation:**
```typescript
const calculateSearchScore = (
  item: SearchItem,
  query: string,
  user: User
): number => {
  const textScore = calculateTextSimilarity(item.content, query);
  const qualityScore = item.quality;
  const reputationScore = item.author.reputationScore / 1000;
  const recencyScore = calculateRecencyScore(item.createdAt);

  return (
    textScore * 0.4 +
    qualityScore * 0.3 +
    reputationScore * 0.2 +
    recencyScore * 0.1
  );
};
```

## 🚨 **Error Handling**

### **Error Response Format**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ],
    "timestamp": "2024-10-11T12:00:00Z",
    "requestId": "req_123456"
  }
}
```

### **Error Codes**
- `VALIDATION_ERROR`: Input validation failed
- `AUTHENTICATION_ERROR`: Authentication failed
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `RATE_LIMIT_EXCEEDED`: Rate limit exceeded
- `INTERNAL_ERROR`: Internal server error

## 📈 **Rate Limiting**

### **Rate Limits**
- **Authentication**: 5 requests per 15 minutes
- **API Calls**: 1000 requests per hour
- **File Uploads**: 10 requests per hour
- **Search**: 100 requests per hour

### **Rate Limit Headers**
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1640995200
```

## 🔄 **Webhooks**

### **Webhook Events**
- `user.registered`: User registration
- `contribution.submitted`: Contribution submitted
- `contribution.validated`: Contribution validated
- `reputation.updated`: Reputation updated
- `proposal.created`: Proposal created
- `proposal.voted`: Proposal voted on

### **Webhook Payload**
```json
{
  "event": "reputation.updated",
  "timestamp": "2024-10-11T12:00:00Z",
  "data": {
    "userId": "user_123",
    "oldScore": 100,
    "newScore": 150,
    "level": "SPROUT",
    "change": 50,
    "reason": "contribution_validated"
  }
}
```

## 🛠️ **SDK Examples**

### **JavaScript SDK**
```javascript
import V12Nexus from '@v12nexus/sdk';

const client = new V12Nexus({
  apiKey: 'your-api-key',
  baseURL: 'https://api.v12nexus.com/v1'
});

// Calculate reputation
const reputation = await client.reputation.calculate({
  userId: 'user_123',
  contributions: [
    {
      type: 'CODE',
      value: 10,
      quality: 0.9,
      impact: 0.8,
      scope: 0.7,
      validationScore: 0.85,
      bonusMultiplier: 1.2
    }
  ]
});

// Submit contribution
const contribution = await client.contributions.create({
  type: 'CODE',
  title: 'New Feature',
  description: 'Implementation of new feature',
  content: '// Code here',
  quality: 0.9,
  impact: 0.8,
  scope: 0.7
});
```

### **Python SDK**
```python
from v12nexus import V12NexusClient

client = V12NexusClient(api_key='your-api-key')

# Calculate reputation
reputation = client.reputation.calculate(
    user_id='user_123',
    contributions=[
        {
            'type': 'CODE',
            'value': 10,
            'quality': 0.9,
            'impact': 0.8,
            'scope': 0.7,
            'validation_score': 0.85,
            'bonus_multiplier': 1.2
        }
    ]
)

# Submit contribution
contribution = client.contributions.create(
    type='CODE',
    title='New Feature',
    description='Implementation of new feature',
    content='# Code here',
    quality=0.9,
    impact=0.8,
    scope=0.7
)
```

## 📚 **Related Documentation**

- [Mathematical Foundation](Mathematical-Foundation) - Mathematical models
- [System Architecture](System-Architecture-Specification) - System architecture
- [User Manual](User-Manual) - User guide
- [Development Guide](Development-Guide) - Developer guide

---

**Questions about the API?** Check the [Development Guide](Development-Guide) or [User Manual](User-Manual)!
