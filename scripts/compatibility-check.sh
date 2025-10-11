#!/bin/bash

# V12Nexus Compatibility Check Script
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
COMPATIBILITY_CHECK_CONTAINER_NAME="${PROJECT_NAME}-compatibility-check"
NETWORK_NAME="${PROJECT_NAME}-compatibility-check-network"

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
    log_info "Cleaning up compatibility check environment..."

    # Stop and remove compatibility check container
    if [ "$(docker ps -q -f name=${COMPATIBILITY_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${COMPATIBILITY_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${COMPATIBILITY_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${COMPATIBILITY_CHECK_CONTAINER_NAME}
    fi

    # Remove compatibility check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_compatibility() {
    local component="${2:-all}"
    log_info "Checking compatibility for ${component}..."
    docker run --rm \
        --name ${COMPATIBILITY_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run compatibility:check"
    log_success "Compatibility check completed for ${component}"
}

test_compatibility() {
    local component="${2:-all}"
    log_info "Testing compatibility for ${component}..."
    docker run --rm \
        --name ${COMPATIBILITY_CHECK_CONTAINER_NAME}-test \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run compatibility:test"
    log_success "Compatibility test completed for ${component}"
}

report_compatibility() {
    local component="${2:-all}"
    log_info "Generating compatibility report for ${component}..."
    docker run --rm \
        --name ${COMPATIBILITY_CHECK_CONTAINER_NAME}-report \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run compatibility:report"
    log_success "Compatibility report generated for ${component}"
}

create_compatibility_check_network() {
    log_info "Creating compatibility check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Compatibility check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_compatibility_check_network
            check_compatibility "$@"
            ;;
        "test")
            create_compatibility_check_network
            test_compatibility "$@"
            ;;
        "report")
            create_compatibility_check_network
            report_compatibility "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|test|report} [component]"
            echo ""
            echo "Compatibility check operations:"
            echo "  check  - Check compatibility (default)"
            echo "  test   - Test compatibility"
            echo "  report - Generate compatibility report"
            echo "  cleanup - Clean up compatibility check environment"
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
            echo "  $0 test backend"
            echo "  $0 report all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
