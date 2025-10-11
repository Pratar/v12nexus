#!/bin/bash

# V12Nexus Health Check Script
# Based on architectural documentation and mathematical model from v12.tex

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="v12nexus"
HEALTH_CONTAINER_NAME="${PROJECT_NAME}-health"
NETWORK_NAME="${PROJECT_NAME}-health-network"

# Utility functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Cleanup function
cleanup() {
    log_info "Cleaning up health check environment..."

    # Stop and remove health container
    if [ "$(docker ps -q -f name=${HEALTH_CONTAINER_NAME})" ]; then
        docker stop ${HEALTH_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${HEALTH_CONTAINER_NAME})" ]; then
        docker rm ${HEALTH_CONTAINER_NAME}
    fi

    # Remove health network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_database() {
    log_info "Checking database health..."
    docker run --rm \
        --name ${HEALTH_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run health:database"
    log_success "Database health check completed"
}

check_blockchain() {
    log_info "Checking blockchain health..."
    docker run --rm \
        --name ${HEALTH_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run health:blockchain"
    log_success "Blockchain health check completed"
}

check_api() {
    log_info "Checking API health..."
    docker run --rm \
        --name ${HEALTH_CONTAINER_NAME}-api \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run health:api"
    log_success "API health check completed"
}

check_all() {
    log_info "Checking all components health..."
    docker run --rm \
        --name ${HEALTH_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run health:all"
    log_success "All components health check completed"
}

create_health_network() {
    log_info "Creating health check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Health check network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_health_network
            check_database
            ;;
        "blockchain")
            create_health_network
            check_blockchain
            ;;
        "api")
            create_health_network
            check_api
            ;;
        "all")
            create_health_network
            check_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|api|all|cleanup}"
            echo ""
            echo "Health check types:"
            echo "  database   - Check database health only"
            echo "  blockchain - Check blockchain health only"
            echo "  api        - Check API health only"
            echo "  all        - Check all components health (default)"
            echo "  cleanup    - Clean up health check environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
