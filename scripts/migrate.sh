#!/bin/bash

# V12Nexus Migrate Script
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
MIGRATE_CONTAINER_NAME="${PROJECT_NAME}-migrate"
NETWORK_NAME="${PROJECT_NAME}-migrate-network"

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
    log_info "Cleaning up migrate environment..."

    # Stop and remove migrate container
    if [ "$(docker ps -q -f name=${MIGRATE_CONTAINER_NAME})" ]; then
        docker stop ${MIGRATE_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${MIGRATE_CONTAINER_NAME})" ]; then
        docker rm ${MIGRATE_CONTAINER_NAME}
    fi

    # Remove migrate network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
migrate_database() {
    local version="${2:-latest}"
    log_info "Migrating database to version ${version}..."
    docker run --rm \
        --name ${MIGRATE_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run migrate:database"
    log_success "Database migrated to version ${version}"
}

migrate_blockchain() {
    local version="${2:-latest}"
    log_info "Migrating blockchain to version ${version}..."
    docker run --rm \
        --name ${MIGRATE_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run migrate:blockchain"
    log_success "Blockchain migrated to version ${version}"
}

migrate_all() {
    local version="${2:-latest}"
    log_info "Migrating all components to version ${version}..."
    docker run --rm \
        --name ${MIGRATE_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run migrate:all"
    log_success "All components migrated to version ${version}"
}

create_migrate_network() {
    log_info "Creating migrate network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Migrate network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_migrate_network
            migrate_database "$@"
            ;;
        "blockchain")
            create_migrate_network
            migrate_blockchain "$@"
            ;;
        "all")
            create_migrate_network
            migrate_all "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|all} [version]"
            echo ""
            echo "Migrate operations:"
            echo "  database   - Migrate database only"
            echo "  blockchain - Migrate blockchain only"
            echo "  all        - Migrate all components (default)"
            echo "  cleanup    - Clean up migrate environment"
            echo ""
            echo "Examples:"
            echo "  $0 database 1.0.0"
            echo "  $0 blockchain latest"
            echo "  $0 all 1.0.0"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
