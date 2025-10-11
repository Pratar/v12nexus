# DEPLOYMENT.md - V12Nexus Deployment Guide

## 🚀 **Deployment Overview**

This document provides comprehensive deployment instructions for V12Nexus, optimized for GitHub Free Plan and various deployment environments.

## 📋 **Prerequisites**

### **System Requirements**
- Node.js 24+ (LTS)
- Docker 24+ with Docker Compose
- Git 2.30+
- npm 10+ or yarn 1.22+

### **Environment Variables**
Create `.env` file with the following variables:

```bash
# Application
NODE_ENV=production
PORT=3000
LOG_LEVEL=info

# Database
DATABASE_URL=postgresql://username:password@localhost:5432/v12nexus
POSTGRES_DB=v12nexus
POSTGRES_USER=v12nexus
POSTGRES_PASSWORD=your_secure_password

# Redis
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=your_redis_password

# MongoDB
MONGODB_URL=mongodb://username:password@localhost:27017/v12nexus
MONGO_ROOT_USERNAME=v12nexus
MONGO_ROOT_PASSWORD=your_mongo_password
MONGO_DATABASE=v12nexus

# Security
JWT_SECRET=your_jwt_secret_key_minimum_32_characters
ENCRYPTION_KEY=your_encryption_key_32_characters

# Monitoring
GRAFANA_PASSWORD=your_grafana_password
GRAFANA_SECRET_KEY=your_grafana_secret_key
```

## 🐳 **Docker Deployment**

### **Quick Start**
```bash
# Clone repository
git clone https://github.com/v12nexus/v12nexus.git
cd v12nexus

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Build and start services
docker-compose --profile prod up -d

# Check status
docker-compose ps
```

### **Development Environment**
```bash
# Start development environment
docker-compose --profile dev up -d

# View logs
docker-compose logs -f v12nexus-dev

# Stop development environment
docker-compose --profile dev down
```

### **Testing Environment**
```bash
# Run tests
docker-compose --profile test up --build --abort-on-container-exit

# Run coverage tests
docker-compose --profile coverage up --build --abort-on-container-exit

# Clean up test environment
docker-compose --profile test down -v
```

## 🔧 **Manual Deployment**

### **1. Install Dependencies**
```bash
npm ci --production
```

### **2. Build Application**
```bash
npm run build
```

### **3. Start Application**
```bash
# Development
npm run dev

# Production
npm run start:prod
```

### **4. Run Tests**
```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# All tests
npm run test
```

## 🌐 **Cloud Deployment**

### **GitHub Actions (Free Plan)**

The project includes optimized GitHub Actions workflows:

- **CI/CD Pipeline**: `.github/workflows/ci-cd.yml`
- **Test Deployment**: `.github/workflows/test-deploy.yml`
- **Security Scanning**: `.github/workflows/codeql.yml`

#### **Workflow Features**
- ✅ Optimized for GitHub Free Plan (2000 minutes/month)
- ✅ Parallel job execution
- ✅ Docker image caching
- ✅ Security scanning
- ✅ Automated testing

#### **Deployment Triggers**
- **Push to main**: Full CI/CD pipeline
- **Push to develop**: Test deployment
- **Pull requests**: Quality checks and unit tests
- **Manual trigger**: Workflow dispatch

### **Docker Hub Deployment**
```bash
# Build and push to Docker Hub
docker build -t your-username/v12nexus:latest .
docker push your-username/v12nexus:latest

# Deploy from Docker Hub
docker run -d -p 3000:3000 --env-file .env your-username/v12nexus:latest
```

### **AWS ECS Deployment**
```bash
# Build and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account.dkr.ecr.us-east-1.amazonaws.com
docker build -t v12nexus .
docker tag v12nexus:latest your-account.dkr.ecr.us-east-1.amazonaws.com/v12nexus:latest
docker push your-account.dkr.ecr.us-east-1.amazonaws.com/v12nexus:latest
```

### **Google Cloud Run**
```bash
# Build and deploy to Cloud Run
gcloud builds submit --tag gcr.io/your-project/v12nexus
gcloud run deploy v12nexus --image gcr.io/your-project/v12nexus --platform managed --region us-central1
```

## 📊 **Monitoring and Health Checks**

### **Health Check Endpoints**
- **Application**: `GET /health`
- **Database**: `GET /health/db`
- **Redis**: `GET /health/redis`
- **MongoDB**: `GET /health/mongodb`

### **Monitoring Stack**
- **Prometheus**: Metrics collection
- **Grafana**: Visualization and dashboards
- **Jaeger**: Distributed tracing

### **Access Monitoring**
```bash
# Prometheus
http://localhost:9090

# Grafana
http://localhost:3001
Username: admin
Password: (from GRAFANA_PASSWORD env var)

# Jaeger
http://localhost:16686
```

## 🔒 **Security Configuration**

### **Production Security Checklist**
- [ ] Change all default passwords
- [ ] Use HTTPS in production
- [ ] Configure firewall rules
- [ ] Enable database encryption
- [ ] Set up log monitoring
- [ ] Configure backup strategy
- [ ] Enable security scanning

### **Environment-Specific Security**
```bash
# Production
NODE_ENV=production
LOG_LEVEL=warn
CORS_ORIGIN=https://yourdomain.com

# Development
NODE_ENV=development
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:3000
```

## 🚨 **Troubleshooting**

### **Common Issues**

#### **Docker Issues**
```bash
# Check Docker status
docker info

# Clean up Docker resources
docker system prune -a

# Rebuild containers
docker-compose build --no-cache
```

#### **Database Connection Issues**
```bash
# Check database connectivity
docker-compose exec postgres-prod pg_isready -U v12nexus

# Check Redis connectivity
docker-compose exec redis-prod redis-cli ping

# Check MongoDB connectivity
docker-compose exec mongodb-prod mongosh --eval "db.adminCommand('ping')"
```

#### **Application Issues**
```bash
# Check application logs
docker-compose logs v12nexus-app

# Check application health
curl http://localhost:3000/health

# Restart application
docker-compose restart v12nexus-app
```

### **Performance Optimization**

#### **Database Optimization**
```sql
-- PostgreSQL optimization
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
SELECT pg_reload_conf();
```

#### **Redis Optimization**
```bash
# Redis configuration
redis-cli CONFIG SET maxmemory 512mb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

#### **Application Optimization**
```bash
# Enable production optimizations
NODE_ENV=production
NODE_OPTIONS="--max-old-space-size=2048"
```

## 📈 **Scaling**

### **Horizontal Scaling**
```bash
# Scale application instances
docker-compose up -d --scale v12nexus-app=3

# Use load balancer
docker-compose up -d nginx-prod
```

### **Database Scaling**
```bash
# Read replicas
docker-compose up -d postgres-read-replica

# Redis clustering
docker-compose up -d redis-cluster
```

## 🔄 **Backup and Recovery**

### **Database Backup**
```bash
# PostgreSQL backup
docker-compose exec postgres-prod pg_dump -U v12nexus v12nexus > backup.sql

# MongoDB backup
docker-compose exec mongodb-prod mongodump --db v12nexus --out /backup

# Redis backup
docker-compose exec redis-prod redis-cli BGSAVE
```

### **Application Backup**
```bash
# Backup application data
docker-compose exec v12nexus-app tar -czf /backup/app-data.tar.gz /app/data

# Backup configuration
cp .env .env.backup
cp docker-compose.prod.yml docker-compose.prod.yml.backup
```

## 📝 **Deployment Checklist**

### **Pre-Deployment**
- [ ] Review and update environment variables
- [ ] Run all tests locally
- [ ] Check Docker images are built
- [ ] Verify database migrations
- [ ] Review security configuration

### **Deployment**
- [ ] Deploy to staging environment
- [ ] Run integration tests
- [ ] Deploy to production
- [ ] Verify health checks
- [ ] Monitor application logs

### **Post-Deployment**
- [ ] Check all services are running
- [ ] Verify monitoring is working
- [ ] Test critical user flows
- [ ] Check performance metrics
- [ ] Update documentation

## 🆘 **Support**

For deployment issues:
1. Check logs: `docker-compose logs -f`
2. Review this documentation
3. Check GitHub Issues: https://github.com/v12nexus/v12nexus/issues
4. Contact support: support@v12nexus.com

---

**Last Updated**: October 2025
**Version**: 1.0.0
