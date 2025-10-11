#!/bin/bash

# V12Nexus Performance Script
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
PERFORMANCE_CONTAINER_NAME="${PROJECT_NAME}-performance"
NETWORK_NAME="${PROJECT_NAME}-performance-network"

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
    log_info "Cleaning up performance environment..."

    # Stop and remove performance container
    if [ "$(docker ps -q -f name=${PERFORMANCE_CONTAINER_NAME})" ]; then
        docker stop ${PERFORMANCE_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${PERFORMANCE_CONTAINER_NAME})" ]; then
        docker rm ${PERFORMANCE_CONTAINER_NAME}
    fi

    # Remove performance network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
benchmark() {
    local component="${2:-all}"
    log_info "Benchmarking ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CONTAINER_NAME}-benchmark \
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
    log_success "Benchmark completed for ${component}"
}

profile() {
    local component="${2:-all}"
    log_info "Profiling ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CONTAINER_NAME}-profile \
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
    log_success "Profiling completed for ${component}"
}

optimize() {
    local component="${2:-all}"
    log_info "Optimizing ${component}..."
    docker run --rm \
        --name ${PERFORMANCE_CONTAINER_NAME}-optimize \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run performance:optimize"
    log_success "Optimization completed for ${component}"
}

create_performance_network() {
    log_info "Creating performance network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Performance network created"
}

# Main script
main() {
    case "${1:-benchmark}" in
        "benchmark")
            create_performance_network
            benchmark "$@"
            ;;
        "profile")
            create_performance_network
            profile "$@"
            ;;
        "optimize")
            create_performance_network
            optimize "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {benchmark|profile|optimize} [component]"
            echo ""
            echo "Performance operations:"
            echo "  benchmark - Benchmark performance (default)"
            echo "  profile   - Profile performance"
            echo "  optimize  - Optimize performance"
            echo "  cleanup   - Clean up performance environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 benchmark frontend"
            echo "  $0 profile backend"
            echo "  $0 optimize all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
