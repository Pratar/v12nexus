# Quick Start Guide

Get up and running with V12Nexus in minutes!

## 🚀 **Prerequisites**

- Node.js 24+ (LTS)
- Docker 24+ with Docker Compose
- Git 2.30+
- npm 10+ or yarn 1.22+

## ⚡ **Quick Installation**

### **1. Clone the Repository**
```bash
git clone https://github.com/v12nexus/v12nexus.git
cd v12nexus
```

### **2. Install Dependencies**
```bash
npm install
```

### **3. Configure Environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

### **4. Start with Docker**
```bash
# Development environment
docker-compose --profile dev up -d

# Or production environment
docker-compose --profile prod up -d
```

### **5. Verify Installation**
```bash
# Check if services are running
docker-compose ps

# Test the API
curl http://localhost:3000/health
```

## 🎯 **First Steps**

### **1. Create Your First User**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Your Name",
    "email": "your@email.com",
    "password": "securepassword123",
    "walletAddress": "0x1234567890123456789012345678901234567890"
  }'
```

### **2. Authenticate**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "your@email.com",
    "password": "securepassword123"
  }'
```

### **3. Check Your Reputation**
```bash
curl -X GET http://localhost:3000/api/reputation/user/YOUR_USER_ID \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### **4. Make Your First Contribution**
```bash
curl -X POST http://localhost:3000/api/contributions \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "CODE",
    "description": "My first code contribution",
    "value": 10,
    "content": "console.log(\"Hello V12Nexus!\");"
  }'
```

## 🔧 **Development Setup**

### **Local Development**
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test

# Run linting
npm run lint
```

### **Docker Development**
```bash
# Start development environment
docker-compose --profile dev up -d

# View logs
docker-compose logs -f v12nexus-dev

# Run tests in container
docker-compose exec v12nexus-dev npm test
```

## 📊 **Understanding Reputation**

### **Reputation Levels**
- **SEEDLING** (0-50): New contributors
- **SPROUT** (51-150): Active contributors
- **TREE** (151-500): Experienced contributors
- **FOREST** (501+): Community leaders

### **Contribution Types**
- **CODE** (1.0x): Software development
- **EDUCATION** (1.2x): Educational content
- **MENTORING** (1.5x): Mentoring others
- **REVIEW** (0.8x): Code reviews
- **DOCUMENTATION** (0.7x): Documentation
- **TESTING** (0.6x): Testing and QA

### **Reputation Calculation**
Your reputation is calculated using the formula:
```
R_u(t) = Σ w_i · C_i(t) · V_i(t) · B_i(t)
```

## 🎮 **Interactive Demo**

### **Using the Test Script**
```bash
# Run interactive Docker test script
./scripts/docker-test.sh

# Or run specific tests
./scripts/docker-test.sh unit
./scripts/docker-test.sh integration
./scripts/docker-test.sh all
```

### **API Testing**
```bash
# Test all endpoints
npm run test:integration

# Test performance
npm run test:performance

# Test load
npm run test:load
```

## 🔍 **Monitoring**

### **Health Checks**
- **Application**: `GET /health`
- **Database**: `GET /health/db`
- **Redis**: `GET /health/redis`
- **MongoDB**: `GET /health/mongodb`

### **Metrics**
- **Prometheus**: http://localhost:9090
- **Grafana**: http://localhost:3001
- **Jaeger**: http://localhost:16686

## 🚨 **Troubleshooting**

### **Common Issues**

#### **Docker Issues**
```bash
# Check Docker status
docker info

# Clean up resources
docker system prune -a

# Rebuild containers
docker-compose build --no-cache
```

#### **Database Connection Issues**
```bash
# Check PostgreSQL
docker-compose exec postgres-dev pg_isready

# Check Redis
docker-compose exec redis-dev redis-cli ping

# Check MongoDB
docker-compose exec mongodb-dev mongosh --eval "db.adminCommand('ping')"
```

#### **Application Issues**
```bash
# Check application logs
docker-compose logs v12nexus-dev

# Restart application
docker-compose restart v12nexus-dev
```

## 📚 **Next Steps**

1. **Read the Documentation**: Explore the [Architecture Overview](Architecture-Overview)
2. **Understand the Modules**: Learn about [Core Modules](Core-Modules)
3. **API Reference**: Check the [API Documentation](API-Documentation)
4. **Contributing**: Read [Contributing Guidelines](Contributing-Guidelines)
5. **Security**: Review [Security Best Practices](Security-Best-Practices)

## 🆘 **Need Help?**

- **Documentation**: Browse this Wiki
- **Issues**: [GitHub Issues](https://github.com/v12nexus/v12nexus/issues)
- **Discussions**: [GitHub Discussions](https://github.com/v12nexus/v12nexus/discussions)
- **Security**: [Security Policy](SECURITY.md)

---

**Ready to dive deeper?** Check out the [Architecture Overview](Architecture-Overview) or [API Documentation](API-Documentation)!
