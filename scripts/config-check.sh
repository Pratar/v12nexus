#!/bin/bash

# V12Nexus Config Check Script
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
CONFIG_CHECK_CONTAINER_NAME="${PROJECT_NAME}-config-check"
NETWORK_NAME="${PROJECT_NAME}-config-check-network"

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
    log_info "Cleaning up config check environment..."

    # Stop and remove config check container
    if [ "$(docker ps -q -f name=${CONFIG_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${CONFIG_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${CONFIG_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${CONFIG_CHECK_CONTAINER_NAME}
    fi

    # Remove config check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_config() {
    local component="${2:-all}"
    log_info "Checking configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run config:check"
    log_success "Configuration check completed for ${component}"
}

validate_config() {
    local component="${2:-all}"
    log_info "Validating configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CHECK_CONTAINER_NAME}-validate \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run config:validate"
    log_success "Configuration validation completed for ${component}"
}

update_config() {
    local component="${2:-all}"
    log_info "Updating configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CHECK_CONTAINER_NAME}-update \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run config:update"
    log_success "Configuration updated for ${component}"
}

create_config_check_network() {
    log_info "Creating config check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Config check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_config_check_network
            check_config "$@"
            ;;
        "validate")
            create_config_check_network
            validate_config "$@"
            ;;
        "update")
            create_config_check_network
            update_config "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|validate|update} [component]"
            echo ""
            echo "Config check operations:"
            echo "  check   - Check configuration (default)"
            echo "  validate - Validate configuration"
            echo "  update  - Update configuration"
            echo "  cleanup - Clean up config check environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 check frontend"
            echo "  $0 validate backend"
            echo "  $0 update all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
