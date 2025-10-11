#!/bin/bash

# V12Nexus Quality Check Script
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
QUALITY_CHECK_CONTAINER_NAME="${PROJECT_NAME}-quality-check"
NETWORK_NAME="${PROJECT_NAME}-quality-check-network"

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
    log_info "Cleaning up quality check environment..."

    # Stop and remove quality check container
    if [ "$(docker ps -q -f name=${QUALITY_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${QUALITY_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${QUALITY_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${QUALITY_CHECK_CONTAINER_NAME}
    fi

    # Remove quality check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_quality() {
    local component="${2:-all}"
    log_info "Checking quality for ${component}..."
    docker run --rm \
        --name ${QUALITY_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run quality:check"
    log_success "Quality check completed for ${component}"
}

fix_quality() {
    local component="${2:-all}"
    log_info "Fixing quality issues for ${component}..."
    docker run --rm \
        --name ${QUALITY_CHECK_CONTAINER_NAME}-fix \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run quality:fix"
    log_success "Quality issues fixed for ${component}"
}

report_quality() {
    local component="${2:-all}"
    log_info "Generating quality report for ${component}..."
    docker run --rm \
        --name ${QUALITY_CHECK_CONTAINER_NAME}-report \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run quality:report"
    log_success "Quality report generated for ${component}"
}

create_quality_check_network() {
    log_info "Creating quality check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Quality check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_quality_check_network
            check_quality "$@"
            ;;
        "fix")
            create_quality_check_network
            fix_quality "$@"
            ;;
        "report")
            create_quality_check_network
            report_quality "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|fix|report} [component]"
            echo ""
            echo "Quality check operations:"
            echo "  check  - Check quality (default)"
            echo "  fix    - Fix quality issues"
            echo "  report - Generate quality report"
            echo "  cleanup - Clean up quality check environment"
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
            echo "  $0 fix backend"
            echo "  $0 report all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
