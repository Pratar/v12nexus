#!/bin/bash

# V12Nexus Init Script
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
INIT_CONTAINER_NAME="${PROJECT_NAME}-init"
NETWORK_NAME="${PROJECT_NAME}-init-network"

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
    log_info "Cleaning up init environment..."

    # Stop and remove init container
    if [ "$(docker ps -q -f name=${INIT_CONTAINER_NAME})" ]; then
        docker stop ${INIT_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${INIT_CONTAINER_NAME})" ]; then
        docker rm ${INIT_CONTAINER_NAME}
    fi

    # Remove init network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
init_database() {
    log_info "Initializing database..."
    docker run --rm \
        --name ${INIT_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run init:database"
    log_success "Database initialized"
}

init_blockchain() {
    log_info "Initializing blockchain..."
    docker run --rm \
        --name ${INIT_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run init:blockchain"
    log_success "Blockchain initialized"
}

init_all() {
    log_info "Initializing all components..."
    docker run --rm \
        --name ${INIT_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run init:all"
    log_success "All components initialized"
}

create_init_network() {
    log_info "Creating init network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Init network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_init_network
            init_database
            ;;
        "blockchain")
            create_init_network
            init_blockchain
            ;;
        "all")
            create_init_network
            init_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|all|cleanup}"
            echo ""
            echo "Init types:"
            echo "  database   - Initialize database only"
            echo "  blockchain - Initialize blockchain only"
            echo "  all        - Initialize all components (default)"
            echo "  cleanup    - Clean up init environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
