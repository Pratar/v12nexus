#!/bin/bash

# V12Nexus Rollback Script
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
ROLLBACK_CONTAINER_NAME="${PROJECT_NAME}-rollback"
NETWORK_NAME="${PROJECT_NAME}-rollback-network"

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
    log_info "Cleaning up rollback environment..."

    # Stop and remove rollback container
    if [ "$(docker ps -q -f name=${ROLLBACK_CONTAINER_NAME})" ]; then
        docker stop ${ROLLBACK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${ROLLBACK_CONTAINER_NAME})" ]; then
        docker rm ${ROLLBACK_CONTAINER_NAME}
    fi

    # Remove rollback network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
rollback_database() {
    local version="${2:-previous}"
    log_info "Rolling back database to version ${version}..."
    docker run --rm \
        --name ${ROLLBACK_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run rollback:database"
    log_success "Database rolled back to version ${version}"
}

rollback_blockchain() {
    local version="${2:-previous}"
    log_info "Rolling back blockchain to version ${version}..."
    docker run --rm \
        --name ${ROLLBACK_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run rollback:blockchain"
    log_success "Blockchain rolled back to version ${version}"
}

rollback_all() {
    local version="${2:-previous}"
    log_info "Rolling back all components to version ${version}..."
    docker run --rm \
        --name ${ROLLBACK_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run rollback:all"
    log_success "All components rolled back to version ${version}"
}

create_rollback_network() {
    log_info "Creating rollback network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Rollback network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_rollback_network
            rollback_database "$@"
            ;;
        "blockchain")
            create_rollback_network
            rollback_blockchain "$@"
            ;;
        "all")
            create_rollback_network
            rollback_all "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|all} [version]"
            echo ""
            echo "Rollback operations:"
            echo "  database   - Rollback database only"
            echo "  blockchain - Rollback blockchain only"
            echo "  all        - Rollback all components (default)"
            echo "  cleanup    - Clean up rollback environment"
            echo ""
            echo "Examples:"
            echo "  $0 database 0.9.0"
            echo "  $0 blockchain previous"
            echo "  $0 all 0.9.0"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
