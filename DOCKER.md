# Docker Configuration for V12 Nexus

This directory contains Docker configuration files for local development, testing, and production deployment of the V12 Nexus application.

## 🐳 Docker Files Overview

### Core Docker Files
- `Dockerfile` - Production-optimized image with multi-stage build
- `Dockerfile.dev` - Development image with hot reload and debugging tools
- `.dockerignore` - Optimized build context exclusions

### Docker Compose Files
- `docker-compose.yml` - Main compose file with profile-based services
- `docker-compose.dev.yml` - Development environment with all services
- `docker-compose.test.yml` - Testing environment with test databases
- `docker-compose.prod.yml` - Production environment with monitoring

## 🚀 Quick Start

### Development Environment
```bash
# Start development environment
npm run docker:dev

# Or manually
docker-compose --profile dev up -d

# View logs
npm run docker:dev:logs

# Check status
npm run docker:dev:status

# Stop environment
npm run docker:dev:stop
```

### Testing Environment
```bash
# Run tests
npm run docker:test

# Run coverage
npm run docker:coverage

# Or manually
docker-compose --profile test up --build
```

### Production Environment
```bash
# Start production environment
docker-compose --profile prod up -d

# View logs
docker-compose --profile prod logs -f
```

## 📊 Services Overview

### Development Services (`--profile dev`)
- **v12nexus-dev** (Port 3000) - Main application with hot reload
- **postgres-dev** (Port 5432) - PostgreSQL database
- **redis-dev** (Port 6379) - Redis cache and sessions
- **mongodb-dev** (Port 27017) - MongoDB for knowledge management
- **elasticsearch-dev** (Port 9200) - Elasticsearch for search
- **minio-dev** (Port 9000/9001) - S3-compatible file storage
- **mailhog-dev** (Port 1025/8025) - Email testing
- **jaeger-dev** (Port 16686) - Distributed tracing
- **prometheus-dev** (Port 9090) - Metrics collection
- **grafana-dev** (Port 3001) - Metrics visualization

### Test Services (`--profile test`)
- **v12nexus-test** - Test application
- **postgres-test** - Test database
- **redis-test** - Test cache
- **mongodb-test** - Test knowledge database
- **v12nexus-coverage** - Coverage reporting

### Production Services (`--profile prod`)
- **v12nexus-app** (Port 3000) - Production application
- **postgres-prod** - Production database
- **redis-prod** - Production cache
- **mongodb-prod** - Production knowledge database
- **nginx-prod** (Port 80/443) - Reverse proxy
- **prometheus-prod** (Port 9090) - Production metrics
- **grafana-prod** (Port 3001) - Production dashboards

## 🔧 Configuration

### Environment Variables
Create `.env` file with required variables:

```bash
# Database
DATABASE_URL=postgresql://v12nexus:password@postgres-dev:5432/v12nexus_dev
REDIS_URL=redis://redis-dev:6379
MONGODB_URL=mongodb://v12nexus:password@mongodb-dev:27017/v12nexus_knowledge

# Security
JWT_SECRET=your-jwt-secret
ENCRYPTION_KEY=your-encryption-key

# Production
POSTGRES_DB=v12nexus_prod
POSTGRES_USER=v12nexus
POSTGRES_PASSWORD=your-production-password
REDIS_PASSWORD=your-redis-password
MONGO_ROOT_USERNAME=v12nexus
MONGO_ROOT_PASSWORD=your-mongo-password
GRAFANA_PASSWORD=your-grafana-password
GRAFANA_SECRET_KEY=your-grafana-secret
```

### Database Initialization
The `scripts/init-db.sql` file automatically creates:
- Database schemas and tables
- Indexes for performance
- Triggers for updated_at timestamps
- Sample data for development

### Monitoring Configuration
- **Prometheus** (`monitoring/prometheus.yml`) - Metrics collection
- **Grafana** (`monitoring/grafana/`) - Dashboard configuration
- **Nginx** (`nginx/nginx.conf`) - Reverse proxy with SSL

## 🛠️ Development Workflow

### 1. Start Development Environment
```bash
npm run docker:dev
```

### 2. Access Services
- Application: http://localhost:3000
- Grafana: http://localhost:3001
- MailHog: http://localhost:8025
- Jaeger: http://localhost:16686
- Prometheus: http://localhost:9090
- MinIO: http://localhost:9001

### 3. View Logs
```bash
# All services
npm run docker:dev:logs

# Specific service
npm run docker:dev:logs v12nexus-dev
```

### 4. Run Tests
```bash
npm run docker:test
```

### 5. Clean Up
```bash
npm run docker:dev:cleanup
```

## 🔍 Troubleshooting

### Common Issues

1. **Port conflicts**: Check if ports are already in use
2. **Permission issues**: Ensure Docker has proper permissions
3. **Memory issues**: Increase Docker memory allocation
4. **Database connection**: Check database service health

### Debug Commands
```bash
# Check service status
docker-compose --profile dev ps

# Check service logs
docker-compose --profile dev logs service-name

# Restart specific service
docker-compose --profile dev restart service-name

# Rebuild service
docker-compose --profile dev up --build service-name
```

### Health Checks
All services include health checks:
- Application: `/health` endpoint
- Database: Connection tests
- Cache: Ping tests
- Search: Cluster health checks

## 📈 Performance Optimization

### Development
- Hot reload enabled
- Source code mounted as volume
- Development dependencies included
- Debug logging enabled

### Production
- Multi-stage builds for smaller images
- Non-root user for security
- Resource limits configured
- Health checks enabled
- SSL/TLS termination
- Gzip compression
- Rate limiting

## 🔒 Security Features

- Non-root containers
- Security headers
- Rate limiting
- SSL/TLS support
- Network isolation
- Resource limits
- Health checks

## 📝 Maintenance

### Regular Tasks
- Update base images
- Review security patches
- Monitor resource usage
- Clean up unused volumes
- Backup important data

### Backup Strategy
```bash
# Backup databases
docker-compose --profile prod exec postgres-prod pg_dump -U v12nexus v12nexus_prod > backup.sql

# Backup volumes
docker run --rm -v v12nexus_postgres_prod_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .
```

This Docker configuration provides a complete development, testing, and production environment for the V12 Nexus application with all necessary services and monitoring tools.
