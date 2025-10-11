#!/bin/bash

# V12Nexus Logs Check Script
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
LOGS_CHECK_CONTAINER_NAME="${PROJECT_NAME}-logs-check"
NETWORK_NAME="${PROJECT_NAME}-logs-check-network"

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
    log_info "Cleaning up logs check environment..."

    # Stop and remove logs check container
    if [ "$(docker ps -q -f name=${LOGS_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${LOGS_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${LOGS_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${LOGS_CHECK_CONTAINER_NAME}
    fi

    # Remove logs check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_logs() {
    local component="${2:-all}"
    log_info "Checking logs for ${component}..."
    docker run --rm \
        --name ${LOGS_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:check"
    log_success "Logs check completed for ${component}"
}

analyze_logs() {
    local component="${2:-all}"
    log_info "Analyzing logs for ${component}..."
    docker run --rm \
        --name ${LOGS_CHECK_CONTAINER_NAME}-analyze \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:analyze"
    log_success "Logs analysis completed for ${component}"
}

export_logs() {
    local component="${2:-all}"
    log_info "Exporting logs for ${component}..."
    docker run --rm \
        --name ${LOGS_CHECK_CONTAINER_NAME}-export \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:export"
    log_success "Logs exported for ${component}"
}

create_logs_check_network() {
    log_info "Creating logs check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Logs check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_logs_check_network
            check_logs "$@"
            ;;
        "analyze")
            create_logs_check_network
            analyze_logs "$@"
            ;;
        "export")
            create_logs_check_network
            export_logs "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|analyze|export} [component]"
            echo ""
            echo "Logs check operations:"
            echo "  check   - Check logs (default)"
            echo "  analyze - Analyze logs"
            echo "  export  - Export logs"
            echo "  cleanup - Clean up logs check environment"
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
            echo "  $0 analyze backend"
            echo "  $0 export all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
