#!/bin/bash

# V12Nexus Config Script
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
CONFIG_CONTAINER_NAME="${PROJECT_NAME}-config"
NETWORK_NAME="${PROJECT_NAME}-config-network"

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
    log_info "Cleaning up config environment..."

    # Stop and remove config container
    if [ "$(docker ps -q -f name=${CONFIG_CONTAINER_NAME})" ]; then
        docker stop ${CONFIG_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${CONFIG_CONTAINER_NAME})" ]; then
        docker rm ${CONFIG_CONTAINER_NAME}
    fi

    # Remove config network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
show_config() {
    local component="${2:-all}"
    log_info "Showing configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CONTAINER_NAME}-show \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run config:show"
    log_success "Configuration shown for ${component}"
}

update_config() {
    local component="${2:-all}"
    log_info "Updating configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CONTAINER_NAME}-update \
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

validate_config() {
    local component="${2:-all}"
    log_info "Validating configuration for ${component}..."
    docker run --rm \
        --name ${CONFIG_CONTAINER_NAME}-validate \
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
    log_success "Configuration validated for ${component}"
}

create_config_network() {
    log_info "Creating config network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Config network created"
}

# Main script
main() {
    case "${1:-show}" in
        "show")
            create_config_network
            show_config "$@"
            ;;
        "update")
            create_config_network
            update_config "$@"
            ;;
        "validate")
            create_config_network
            validate_config "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {show|update|validate} [component]"
            echo ""
            echo "Config operations:"
            echo "  show     - Show configuration (default)"
            echo "  update   - Update configuration"
            echo "  validate - Validate configuration"
            echo "  cleanup  - Clean up config environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 show frontend"
            echo "  $0 update backend"
            echo "  $0 validate all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
