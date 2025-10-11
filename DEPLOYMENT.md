# Project v12 Nexus - Deployment Guide

## 🚀 Deployment Overview

This document outlines the deployment process for Project v12 Nexus, a decentralized reputation ecosystem built with TypeScript/React/Node.js stack.

## 🏗️ Infrastructure Requirements

### Minimum System Requirements
- **CPU:** 2 cores, 2.4GHz
- **RAM:** 4GB minimum, 8GB recommended
- **Storage:** 20GB SSD
- **Network:** 100Mbps bandwidth
- **OS:** Ubuntu 20.04+ / CentOS 8+ / macOS 10.15+

### Production Requirements
- **CPU:** 4 cores, 3.0GHz
- **RAM:** 16GB
- **Storage:** 100GB SSD
- **Network:** 1Gbps bandwidth
- **Load Balancer:** Nginx/HAProxy
- **Database:** PostgreSQL 13+ with replication

## 🐳 Docker Deployment

### Prerequisites
```bash
# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Environment Configuration

#### Production Environment Variables
```bash
# Database Configuration
DATABASE_URL=postgresql://v12nexus:secure_password@postgres:5432/v12nexus_prod
REDIS_URL=redis://redis:6379

# Application Configuration
NODE_ENV=production
PORT=3000
API_PORT=8000

# Blockchain Configuration
ETHEREUM_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
ETHEREUM_PRIVATE_KEY=your_production_private_key
CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000

# Security
JWT_SECRET=your_production_jwt_secret_256_bits
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your_refresh_token_secret_256_bits
BCRYPT_ROUNDS=12

# External Services
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Monitoring
SENTRY_DSN=your_sentry_dsn
LOG_LEVEL=info
```

#### Development Environment Variables
```bash
# Database Configuration
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/v12nexus_dev
REDIS_URL=redis://localhost:6379

# Application Configuration
NODE_ENV=development
PORT=3000
API_PORT=8000
DEBUG=v12nexus:*

# Blockchain Configuration (Testnet)
ETHEREUM_RPC_URL=https://goerli.infura.io/v3/YOUR_INFURA_KEY
ETHEREUM_PRIVATE_KEY=your_test_private_key
CONTRACT_ADDRESS=0x0000000000000000000000000000000000000000

# Security (Development)
JWT_SECRET=development_jwt_secret
JWT_EXPIRES_IN=1d
REFRESH_TOKEN_SECRET=development_refresh_secret
BCRYPT_ROUNDS=8
```

### Docker Compose Configuration

#### Production Setup
```yaml
version: '3.8'
services:
  frontend:
    build: 
      context: ./src/frontend
      dockerfile: Dockerfile.prod
    ports:
      - "80:80"
      - "443:443"
    environment:
      - NODE_ENV=production
      - API_URL=https://api.v12nexus.com
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    build:
      context: ./src/backend
      dockerfile: Dockerfile.prod
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=v12nexus_prod
      - POSTGRES_USER=v12nexus
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init-db.sql:/docker-entrypoint-initdb.d/init-db.sql
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

#### Development Setup
```yaml
version: '3.8'
services:
  frontend:
    build: 
      context: ./src/frontend
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    volumes:
      - ./src/frontend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
      - API_URL=http://localhost:8000
    depends_on:
      - backend

  backend:
    build:
      context: ./src/backend
      dockerfile: Dockerfile.dev
    ports:
      - "8000:8000"
    volumes:
      - ./src/backend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=v12nexus_dev
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_dev_data:/data

volumes:
  postgres_dev_data:
  redis_dev_data:
```

## 🚀 Deployment Commands

### Development Deployment
```bash
# Clone repository
git clone https://github.com/v12nexus/v12nexus.git
cd v12nexus

# Copy environment file
cp env.example .env

# Edit environment variables
nano .env

# Build and start development environment
docker-compose -f docker-compose.dev.yml build
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Restart services
docker-compose -f docker-compose.dev.yml restart
```

### Production Deployment
```bash
# Clone repository
git clone https://github.com/v12nexus/v12nexus.git
cd v12nexus

# Copy production environment file
cp env.example .env.production

# Edit production environment variables
nano .env.production

# Build production images
docker-compose -f docker-compose.prod.yml build

# Deploy to production
docker-compose -f docker-compose.prod.yml up -d

# Verify deployment
docker-compose -f docker-compose.prod.yml ps

# View production logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart production services
docker-compose -f docker-compose.prod.yml restart
```

## 🔧 Build Process

### Frontend Build
```bash
# Development build
cd src/frontend
npm install
npm run build:dev

# Production build
npm run build:prod
```

### Backend Build
```bash
# Development build
cd src/backend
npm install
npm run build:dev

# Production build
npm run build:prod
```

### Smart Contracts Build
```bash
# Compile contracts
cd src/core/smart-contracts
npm install
npm run compile

# Deploy to testnet
npm run deploy:goerli

# Deploy to mainnet
npm run deploy:mainnet
```

## 🧪 Testing in Docker

### Unit Tests
```bash
# Run unit tests in container
docker-compose exec backend npm run test:unit
docker-compose exec frontend npm run test:unit
```

### Integration Tests
```bash
# Run integration tests
docker-compose exec backend npm run test:integration
```

### E2E Tests
```bash
# Run E2E tests
docker-compose exec frontend npm run test:e2e
```

### Full Test Suite
```bash
# Run all tests
docker-compose exec backend npm run test
docker-compose exec frontend npm run test
```

## 📊 Monitoring and Logging

### Application Monitoring
```bash
# View application logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Monitor resource usage
docker stats

# Check container health
docker-compose ps
```

### Database Monitoring
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U v12nexus -d v12nexus_prod

# Monitor Redis
docker-compose exec redis redis-cli monitor
```

### Performance Monitoring
```bash
# Check response times
curl -w "@curl-format.txt" -o /dev/null -s "http://localhost:8000/api/health"

# Monitor memory usage
docker-compose exec backend npm run monitor:memory
```

## 🔒 Security Configuration

### SSL/TLS Setup
```bash
# Generate SSL certificates
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes

# Configure Nginx SSL
cp nginx.ssl.conf /etc/nginx/sites-available/v12nexus
ln -s /etc/nginx/sites-available/v12nexus /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

### Firewall Configuration
```bash
# Configure UFW firewall
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
```

### Database Security
```bash
# Secure PostgreSQL
docker-compose exec postgres psql -U postgres -c "ALTER USER v12nexus PASSWORD 'secure_password';"
docker-compose exec postgres psql -U postgres -c "REVOKE ALL ON DATABASE v12nexus FROM PUBLIC;"
```

## 🔄 Backup and Recovery

### Database Backup
```bash
# Create backup
docker-compose exec postgres pg_dump -U v12nexus v12nexus_prod > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
docker-compose exec -T postgres psql -U v12nexus v12nexus_prod < backup_20241219_120000.sql
```

### Application Backup
```bash
# Backup application data
tar -czf v12nexus_backup_$(date +%Y%m%d_%H%M%S).tar.gz \
  ./uploads \
  ./logs \
  ./config
```

## 🚨 Troubleshooting

### Common Issues

#### Container Won't Start
```bash
# Check container logs
docker-compose logs container_name

# Check container status
docker-compose ps

# Restart container
docker-compose restart container_name
```

#### Database Connection Issues
```bash
# Test database connection
docker-compose exec backend npm run test:db

# Check database status
docker-compose exec postgres pg_isready -U v12nexus
```

#### Performance Issues
```bash
# Monitor resource usage
docker stats

# Check application performance
docker-compose exec backend npm run monitor:performance
```

### Health Checks
```bash
# Application health
curl http://localhost:8000/api/health

# Database health
curl http://localhost:8000/api/health/db

# Redis health
curl http://localhost:8000/api/health/redis
```

## 📈 Scaling

### Horizontal Scaling
```bash
# Scale backend services
docker-compose up -d --scale backend=3

# Scale frontend services
docker-compose up -d --scale frontend=2
```

### Load Balancer Configuration
```nginx
upstream backend {
    server backend1:8000;
    server backend2:8000;
    server backend3:8000;
}

upstream frontend {
    server frontend1:3000;
    server frontend2:3000;
}
```

---

**Deployment Owner:** DevOps Team  
**Last Updated:** 2024-12-19  
**Review Cycle:** Monthly
