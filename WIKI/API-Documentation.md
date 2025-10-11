# API Documentation

Complete API reference for V12Nexus decentralized reputation ecosystem.

## 🔗 **Base URLs**

- **Development**: `http://localhost:3000/api`
- **Staging**: `https://staging-api.v12nexus.com/api`
- **Production**: `https://api.v12nexus.com/api`

## 🔐 **Authentication**

All API endpoints require authentication via JWT tokens.

### **Headers**
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### **Authentication Endpoints**

#### **Register User**
```http
POST /auth/register
```

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "walletAddress": "0x1234567890123456789012345678901234567890"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com",
      "walletAddress": "0x1234567890123456789012345678901234567890",
      "reputation": {
        "score": 0,
        "level": "SEEDLING"
      }
    },
    "session": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "refresh_token_here",
      "expiresAt": "2025-11-11T10:00:00Z"
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

#### **Login User**
```http
POST /auth/login
```

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123",
      "name": "John Doe",
      "email": "john@example.com",
      "reputation": {
        "score": 150,
        "level": "SPROUT"
      }
    },
    "session": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "refreshToken": "refresh_token_here",
      "expiresAt": "2025-11-11T10:00:00Z"
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

#### **Refresh Token**
```http
POST /auth/refresh
```

**Request Body**:
```json
{
  "refreshToken": "refresh_token_here"
}
```

## 👤 **User Management**

### **Get User Profile**
```http
GET /users/{userId}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "John Doe",
    "email": "john@example.com",
    "walletAddress": "0x1234567890123456789012345678901234567890",
    "reputation": {
      "score": 150,
      "level": "SPROUT",
      "contributions": 25,
      "lastUpdated": "2025-10-11T09:30:00Z"
    },
    "roles": ["CONTRIBUTOR", "VALIDATOR"],
    "isActive": true,
    "createdAt": "2025-09-01T10:00:00Z",
    "updatedAt": "2025-10-11T09:30:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Update User Profile**
```http
PUT /users/{userId}
```

**Request Body**:
```json
{
  "name": "John Smith",
  "walletAddress": "0x9876543210987654321098765432109876543210"
}
```

## 🏆 **Reputation System**

### **Get User Reputation**
```http
GET /reputation/{userId}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "rep_123",
    "userId": "user_123",
    "score": 150,
    "level": "SPROUT",
    "contributions": [
      {
        "id": "contrib_1",
        "type": "CODE",
        "value": 10,
        "description": "Fixed bug in authentication",
        "verified": true,
        "validationScore": 0.9,
        "createdAt": "2025-10-10T10:00:00Z"
      }
    ],
    "lastUpdated": "2025-10-11T09:30:00Z",
    "createdAt": "2025-09-01T10:00:00Z",
    "updatedAt": "2025-10-11T09:30:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Calculate Reputation**
```http
POST /reputation/calculate
```

**Request Body**:
```json
{
  "userId": "user_123",
  "contributions": [
    {
      "type": "CODE",
      "value": 10,
      "description": "New feature implementation",
      "verified": true,
      "validationScore": 0.95
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "score": 160,
    "level": "SPROUT",
    "change": 10,
    "calculation": {
      "baseScore": 9.5,
      "bonusMultiplier": 1.05,
      "finalScore": 10.0
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## ✅ **Validation System**

### **Validate Contribution**
```http
POST /validation/validate
```

**Request Body**:
```json
{
  "contributionId": "contrib_123",
  "level": "PEER_REVIEW",
  "validatorId": "validator_456"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "validation_123",
    "contributionId": "contrib_123",
    "validatorId": "validator_456",
    "level": "PEER_REVIEW",
    "status": "APPROVED",
    "score": 0.85,
    "feedback": "Good implementation with minor improvements needed",
    "criteriaResults": [
      {
        "criteria": "CODE_QUALITY",
        "score": 0.9,
        "passed": true
      },
      {
        "criteria": "DOCUMENTATION",
        "score": 0.7,
        "passed": true
      }
    ],
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Get Validation Rules**
```http
GET /validation/rules
```

**Response**:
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
      "isActive": true
    },
    {
      "id": "rule_2",
      "name": "Documentation Review",
      "description": "Checks documentation completeness",
      "level": "PEER_REVIEW",
      "weight": 0.2,
      "isActive": true
    }
  ],
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 📝 **Contributions**

### **Create Contribution**
```http
POST /contributions
```

**Request Body**:
```json
{
  "type": "CODE",
  "description": "Implemented new authentication feature",
  "value": 15,
  "content": "// Authentication implementation\nfunction authenticate(user) {\n  return validateUser(user);\n}",
  "tags": ["authentication", "security", "backend"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "contrib_123",
    "userId": "user_123",
    "type": "CODE",
    "description": "Implemented new authentication feature",
    "value": 15,
    "content": "// Authentication implementation\nfunction authenticate(user) {\n  return validateUser(user);\n}",
    "tags": ["authentication", "security", "backend"],
    "verified": false,
    "validationScore": 0,
    "status": "PENDING",
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Get User Contributions**
```http
GET /contributions/user/{userId}
```

**Query Parameters**:
- `type`: Filter by contribution type
- `status`: Filter by status (PENDING, APPROVED, REJECTED)
- `limit`: Number of results (default: 20)
- `offset`: Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "contributions": [
      {
        "id": "contrib_123",
        "type": "CODE",
        "description": "Implemented new authentication feature",
        "value": 15,
        "verified": true,
        "validationScore": 0.9,
        "status": "APPROVED",
        "createdAt": "2025-10-11T10:00:00Z"
      }
    ],
    "pagination": {
      "total": 25,
      "limit": 20,
      "offset": 0,
      "hasMore": true
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 🧠 **Knowledge Management**

### **Create Knowledge Item**
```http
POST /knowledge/items
```

**Request Body**:
```json
{
  "title": "Introduction to Blockchain",
  "description": "A comprehensive guide to blockchain technology",
  "type": "TUTORIAL",
  "difficulty": "BEGINNER",
  "content": "# Introduction to Blockchain\n\nBlockchain is a distributed ledger technology...",
  "tags": ["blockchain", "tutorial", "beginner"],
  "prerequisites": [],
  "estimatedDuration": 60
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "knowledge_123",
    "title": "Introduction to Blockchain",
    "description": "A comprehensive guide to blockchain technology",
    "type": "TUTORIAL",
    "difficulty": "BEGINNER",
    "authorId": "user_123",
    "content": "# Introduction to Blockchain\n\nBlockchain is a distributed ledger technology...",
    "tags": ["blockchain", "tutorial", "beginner"],
    "prerequisites": [],
    "estimatedDuration": 60,
    "status": "DRAFT",
    "rating": 0,
    "viewCount": 0,
    "completionCount": 0,
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Search Knowledge Items**
```http
GET /knowledge/search
```

**Query Parameters**:
- `q`: Search query
- `type`: Filter by type
- `difficulty`: Filter by difficulty
- `tags`: Filter by tags (comma-separated)
- `limit`: Number of results (default: 20)
- `offset`: Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "knowledge_123",
        "title": "Introduction to Blockchain",
        "description": "A comprehensive guide to blockchain technology",
        "type": "TUTORIAL",
        "difficulty": "BEGINNER",
        "rating": 4.5,
        "viewCount": 150,
        "tags": ["blockchain", "tutorial", "beginner"]
      }
    ],
    "pagination": {
      "total": 50,
      "limit": 20,
      "offset": 0,
      "hasMore": true
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 🗳️ **Governance**

### **Create Proposal**
```http
POST /governance/proposals
```

**Request Body**:
```json
{
  "title": "Increase minimum contribution value",
  "description": "Proposal to increase minimum contribution value from 5 to 10 points",
  "type": "PARAMETER_CHANGE",
  "votingDuration": 604800000
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "proposal_123",
    "title": "Increase minimum contribution value",
    "description": "Proposal to increase minimum contribution value from 5 to 10 points",
    "type": "PARAMETER_CHANGE",
    "proposerId": "user_123",
    "status": "ACTIVE",
    "votingStart": "2025-10-11T10:00:00Z",
    "votingEnd": "2025-10-18T10:00:00Z",
    "votes": [],
    "threshold": 0.6,
    "quorum": 0.3,
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Cast Vote**
```http
POST /governance/votes
```

**Request Body**:
```json
{
  "proposalId": "proposal_123",
  "choice": "YES",
  "rationale": "This change will improve contribution quality"
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "vote_123",
    "proposalId": "proposal_123",
    "voterId": "user_456",
    "choice": "YES",
    "weight": 150,
    "rationale": "This change will improve contribution quality",
    "timestamp": "2025-10-11T10:00:00Z",
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 🔗 **Smart Contracts**

### **Deploy Contract**
```http
POST /smart-contracts/deploy
```

**Request Body**:
```json
{
  "templateId": "reward_distribution",
  "parameters": {
    "rewardPool": "1000000",
    "distributionPeriod": "2592000"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "contract_123",
    "templateId": "reward_distribution",
    "address": "0x1234567890123456789012345678901234567890",
    "status": "DEPLOYED",
    "parameters": {
      "rewardPool": "1000000",
      "distributionPeriod": "2592000"
    },
    "deployedAt": "2025-10-11T10:00:00Z",
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **Execute Contract Function**
```http
POST /smart-contracts/{contractId}/execute
```

**Request Body**:
```json
{
  "functionName": "distributeReward",
  "parameters": ["user_123", "100"]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "execution_123",
    "contractId": "contract_123",
    "functionName": "distributeReward",
    "parameters": ["user_123", "100"],
    "transactionHash": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    "gasUsed": 50000,
    "status": "success",
    "blockNumber": 12345678,
    "createdAt": "2025-10-11T10:00:00Z",
    "updatedAt": "2025-10-11T10:00:00Z"
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 📊 **Analytics**

### **Get System Metrics**
```http
GET /analytics/metrics
```

**Response**:
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 1000,
      "active": 750,
      "newThisMonth": 50
    },
    "contributions": {
      "total": 5000,
      "approved": 4500,
      "pending": 500
    },
    "reputation": {
      "averageScore": 120,
      "totalScore": 120000,
      "levelDistribution": {
        "SEEDLING": 400,
        "SPROUT": 300,
        "TREE": 200,
        "FOREST": 100
      }
    },
    "knowledge": {
      "totalItems": 200,
      "published": 180,
      "averageRating": 4.2
    },
    "governance": {
      "activeProposals": 5,
      "totalVotes": 2500,
      "participationRate": 0.75
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

## 🔍 **Health & Monitoring**

### **Health Check**
```http
GET /health
```

**Response**:
```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2025-10-11T10:00:00Z",
    "services": {
      "database": "healthy",
      "redis": "healthy",
      "mongodb": "healthy",
      "elasticsearch": "healthy"
    },
    "metrics": {
      "uptime": "99.9%",
      "responseTime": "45ms",
      "memoryUsage": "512MB",
      "cpuUsage": "25%"
    }
  }
}
```

## ❌ **Error Responses**

### **Error Format**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input parameters",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  },
  "timestamp": "2025-10-11T10:00:00Z"
}
```

### **HTTP Status Codes**
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `422`: Validation Error
- `500`: Internal Server Error

### **Common Error Codes**
- `AUTHENTICATION_REQUIRED`: Missing or invalid authentication
- `VALIDATION_ERROR`: Input validation failed
- `RESOURCE_NOT_FOUND`: Requested resource doesn't exist
- `INSUFFICIENT_PERMISSIONS`: User lacks required permissions
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `SERVICE_UNAVAILABLE`: Service temporarily unavailable

## 🔄 **Rate Limiting**

### **Rate Limits**
- **Authentication**: 10 requests per minute
- **General API**: 100 requests per minute
- **File Upload**: 5 requests per minute
- **Heavy Operations**: 20 requests per minute

### **Rate Limit Headers**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## 📝 **SDK Examples**

### **JavaScript/TypeScript**
```typescript
import { V12NexusClient } from '@v12nexus/client';

const client = new V12NexusClient({
  baseUrl: 'https://api.v12nexus.com',
  apiKey: 'your_api_key'
});

// Authenticate user
const session = await client.auth.login({
  email: 'user@example.com',
  password: 'password123'
});

// Get user reputation
const reputation = await client.reputation.getUserReputation('user_123');

// Create contribution
const contribution = await client.contributions.create({
  type: 'CODE',
  description: 'New feature implementation',
  value: 10,
  content: 'console.log("Hello World");'
});
```

### **Python**
```python
from v12nexus import V12NexusClient

client = V12NexusClient(
    base_url='https://api.v12nexus.com',
    api_key='your_api_key'
)

# Authenticate user
session = client.auth.login(
    email='user@example.com',
    password='password123'
)

# Get user reputation
reputation = client.reputation.get_user_reputation('user_123')

# Create contribution
contribution = client.contributions.create(
    type='CODE',
    description='New feature implementation',
    value=10,
    content='print("Hello World")'
)
```

---

**API Version**: 1.0.0
**Last Updated**: October 2025
**Base URL**: `https://api.v12nexus.com/api`
