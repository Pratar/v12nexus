#!/bin/bash

# V12Nexus Test Runner Script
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
TEST_CONTAINER_NAME="${PROJECT_NAME}-test"
NETWORK_NAME="${PROJECT_NAME}-test-network"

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
    log_info "Cleaning up test environment..."

    # Stop and remove test container
    if [ "$(docker ps -q -f name=${TEST_CONTAINER_NAME})" ]; then
        docker stop ${TEST_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${TEST_CONTAINER_NAME})" ]; then
        docker rm ${TEST_CONTAINER_NAME}
    fi

    # Remove test network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
build_test_image() {
    log_info "Building test image..."
    docker build -f Dockerfile.test -t ${PROJECT_NAME}-test:latest .
    log_success "Test image built successfully"
}

create_test_network() {
    log_info "Creating test network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Test network created"
}

run_unit_tests() {
    log_info "Running unit tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-unit \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:unit
    log_success "Unit tests completed"
}

run_integration_tests() {
    log_info "Running integration tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-integration \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:integration
    log_success "Integration tests completed"
}

run_e2e_tests() {
    log_info "Running E2E tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-e2e \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:e2e
    log_success "E2E tests completed"
}

run_performance_tests() {
    log_info "Running performance tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-performance \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:performance
    log_success "Performance tests completed"
}

run_load_tests() {
    log_info "Running load tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-load \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:load
    log_success "Load tests completed"
}

run_all_tests() {
    log_info "Running all tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm test
    log_success "All tests completed"
}

run_coverage_tests() {
    log_info "Running coverage tests..."
    docker run --rm \
        --name ${TEST_CONTAINER_NAME}-coverage \
        --network ${NETWORK_NAME} \
        -e NODE_ENV=test \
        -e DATABASE_URL=postgresql://test:test@postgres:5432/v12nexus_test \
        -e REDIS_URL=redis://redis:6379/1 \
        -e JWT_SECRET=test-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        ${PROJECT_NAME}-test:latest \
        npm run test:coverage
    log_success "Coverage tests completed"
}

# Main script
main() {
    case "${1:-all}" in
        "unit")
            build_test_image
            create_test_network
            run_unit_tests
            ;;
        "integration")
            build_test_image
            create_test_network
            run_integration_tests
            ;;
        "e2e")
            build_test_image
            create_test_network
            run_e2e_tests
            ;;
        "performance")
            build_test_image
            create_test_network
            run_performance_tests
            ;;
        "load")
            build_test_image
            create_test_network
            run_load_tests
            ;;
        "coverage")
            build_test_image
            create_test_network
            run_coverage_tests
            ;;
        "all")
            build_test_image
            create_test_network
            run_all_tests
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {unit|integration|e2e|performance|load|coverage|all|cleanup}"
            echo ""
            echo "Test types:"
            echo "  unit        - Run unit tests only"
            echo "  integration - Run integration tests only"
            echo "  e2e         - Run end-to-end tests only"
            echo "  performance - Run performance tests only"
            echo "  load        - Run load tests only"
            echo "  coverage    - Run tests with coverage report"
            echo "  all         - Run all tests (default)"
            echo "  cleanup     - Clean up test environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
