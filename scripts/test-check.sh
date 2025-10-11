#!/bin/bash

# V12Nexus Test Check Script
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
TEST_CHECK_CONTAINER_NAME="${PROJECT_NAME}-test-check"
NETWORK_NAME="${PROJECT_NAME}-test-check-network"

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
    log_info "Cleaning up test check environment..."

    # Stop and remove test check container
    if [ "$(docker ps -q -f name=${TEST_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${TEST_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${TEST_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${TEST_CHECK_CONTAINER_NAME}
    fi

    # Remove test check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_tests() {
    local component="${2:-all}"
    log_info "Checking tests for ${component}..."
    docker run --rm \
        --name ${TEST_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run test:check"
    log_success "Test check completed for ${component}"
}

run_tests() {
    local component="${2:-all}"
    log_info "Running tests for ${component}..."
    docker run --rm \
        --name ${TEST_CHECK_CONTAINER_NAME}-run \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run test:run"
    log_success "Tests completed for ${component}"
}

report_tests() {
    local component="${2:-all}"
    log_info "Generating test report for ${component}..."
    docker run --rm \
        --name ${TEST_CHECK_CONTAINER_NAME}-report \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run test:report"
    log_success "Test report generated for ${component}"
}

create_test_check_network() {
    log_info "Creating test check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Test check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_test_check_network
            check_tests "$@"
            ;;
        "run")
            create_test_check_network
            run_tests "$@"
            ;;
        "report")
            create_test_check_network
            report_tests "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|run|report} [component]"
            echo ""
            echo "Test check operations:"
            echo "  check  - Check tests (default)"
            echo "  run    - Run tests"
            echo "  report - Generate test report"
            echo "  cleanup - Clean up test check environment"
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
            echo "  $0 run backend"
            echo "  $0 report all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
