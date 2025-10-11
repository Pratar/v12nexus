#!/bin/bash

# V12Nexus Update Dependencies Script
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
UPDATE_DEPS_CONTAINER_NAME="${PROJECT_NAME}-update-deps"
NETWORK_NAME="${PROJECT_NAME}-update-deps-network"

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
    log_info "Cleaning up update dependencies environment..."

    # Stop and remove update deps container
    if [ "$(docker ps -q -f name=${UPDATE_DEPS_CONTAINER_NAME})" ]; then
        docker stop ${UPDATE_DEPS_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${UPDATE_DEPS_CONTAINER_NAME})" ]; then
        docker rm ${UPDATE_DEPS_CONTAINER_NAME}
    fi

    # Remove update deps network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
update_dependencies() {
    local component="${2:-all}"
    log_info "Updating dependencies for ${component}..."
    docker run --rm \
        --name ${UPDATE_DEPS_CONTAINER_NAME}-update \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run update:dependencies"
    log_success "Dependencies updated for ${component}"
}

audit_dependencies() {
    local component="${2:-all}"
    log_info "Auditing dependencies for ${component}..."
    docker run --rm \
        --name ${UPDATE_DEPS_CONTAINER_NAME}-audit \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run audit:dependencies"
    log_success "Dependencies audited for ${component}"
}

fix_dependencies() {
    local component="${2:-all}"
    log_info "Fixing dependencies for ${component}..."
    docker run --rm \
        --name ${UPDATE_DEPS_CONTAINER_NAME}-fix \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run fix:dependencies"
    log_success "Dependencies fixed for ${component}"
}

create_update_deps_network() {
    log_info "Creating update dependencies network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Update dependencies network created"
}

# Main script
main() {
    case "${1:-update}" in
        "update")
            create_update_deps_network
            update_dependencies "$@"
            ;;
        "audit")
            create_update_deps_network
            audit_dependencies "$@"
            ;;
        "fix")
            create_update_deps_network
            fix_dependencies "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {update|audit|fix} [component]"
            echo ""
            echo "Update dependencies operations:"
            echo "  update - Update dependencies (default)"
            echo "  audit  - Audit dependencies"
            echo "  fix    - Fix dependencies"
            echo "  cleanup - Clean up update dependencies environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 update frontend"
            echo "  $0 audit backend"
            echo "  $0 fix all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
