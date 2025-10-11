#!/bin/bash

# V12Nexus Update Script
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
UPDATE_CONTAINER_NAME="${PROJECT_NAME}-update"
NETWORK_NAME="${PROJECT_NAME}-update-network"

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
    log_info "Cleaning up update environment..."

    # Stop and remove update container
    if [ "$(docker ps -q -f name=${UPDATE_CONTAINER_NAME})" ]; then
        docker stop ${UPDATE_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${UPDATE_CONTAINER_NAME})" ]; then
        docker rm ${UPDATE_CONTAINER_NAME}
    fi

    # Remove update network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
update_dependencies() {
    log_info "Updating dependencies..."
    docker run --rm \
        --name ${UPDATE_CONTAINER_NAME}-dependencies \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        node:18-alpine \
        sh -c "cd /app && npm update"
    log_success "Dependencies updated"
}

update_database() {
    log_info "Updating database..."
    docker run --rm \
        --name ${UPDATE_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run update:database"
    log_success "Database updated"
}

update_blockchain() {
    log_info "Updating blockchain..."
    docker run --rm \
        --name ${UPDATE_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run update:blockchain"
    log_success "Blockchain updated"
}

update_all() {
    log_info "Updating all components..."
    docker run --rm \
        --name ${UPDATE_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run update:all"
    log_success "All components updated"
}

create_update_network() {
    log_info "Creating update network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Update network created"
}

# Main script
main() {
    case "${1:-all}" in
        "dependencies")
            create_update_network
            update_dependencies
            ;;
        "database")
            create_update_network
            update_database
            ;;
        "blockchain")
            create_update_network
            update_blockchain
            ;;
        "all")
            create_update_network
            update_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {dependencies|database|blockchain|all|cleanup}"
            echo ""
            echo "Update types:"
            echo "  dependencies - Update dependencies only"
            echo "  database     - Update database only"
            echo "  blockchain   - Update blockchain only"
            echo "  all          - Update all components (default)"
            echo "  cleanup      - Clean up update environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
