#!/bin/bash

# V12Nexus Performance Check Script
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
PERFORMANCE_CHECK_CONTAINER_NAME="${PROJECT_NAME}-performance-check"
NETWORK_NAME="${PROJECT_NAME}-performance-check-network"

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
    log_info "Cleaning up performance check environment..."

    # Stop and remove performance check container
    if [ "$(docker ps -q -f name=${PERFORMANCE_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${PERFORMANCE_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${PERFORMANCE_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${PERFORMANCE_CHECK_CONTAINER_NAME}
    fi

    # Remove performance check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_performance() {
    local component="${2:-all}"
    log_info "Checking performance for ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run performance:check"
    log_success "Performance check completed for ${component}"
}

benchmark_performance() {
    local component="${2:-all}"
    log_info "Benchmarking performance for ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CHECK_CONTAINER_NAME}-benchmark \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run performance:benchmark"
    log_success "Performance benchmark completed for ${component}"
}

profile_performance() {
    local component="${2:-all}"
    log_info "Profiling performance for ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CHECK_CONTAINER_NAME}-profile \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run performance:profile"
    log_success "Performance profiling completed for ${component}"
}

create_performance_check_network() {
    log_info "Creating performance check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Performance check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_performance_check_network
            check_performance "$@"
            ;;
        "benchmark")
            create_performance_check_network
            benchmark_performance "$@"
            ;;
        "profile")
            create_performance_check_network
            profile_performance "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|benchmark|profile} [component]"
            echo ""
            echo "Performance check operations:"
            echo "  check     - Check performance (default)"
            echo "  benchmark - Benchmark performance"
            echo "  profile   - Profile performance"
            echo "  cleanup   - Clean up performance check environment"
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
            echo "  $0 benchmark backend"
            echo "  $0 profile all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
