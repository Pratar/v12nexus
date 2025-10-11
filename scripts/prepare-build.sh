#!/bin/bash

# V12Nexus Final Build Preparation Script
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
BUILD_PREP_CONTAINER_NAME="${PROJECT_NAME}-build-prep"
NETWORK_NAME="${PROJECT_NAME}-build-prep-network"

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
    log_info "Cleaning up build preparation environment..."

    # Stop and remove build prep container
    if [ "$(docker ps -q -f name=${BUILD_PREP_CONTAINER_NAME})" ]; then
        docker stop ${BUILD_PREP_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${BUILD_PREP_CONTAINER_NAME})" ]; then
        docker rm ${BUILD_PREP_CONTAINER_NAME}
    fi

    # Remove build prep network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
run_full_test_suite() {
    log_info "Running full test suite..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-tests \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm test"
    log_success "Full test suite completed"
}

validate_performance() {
    log_info "Validating performance metrics..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-performance \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run validate:performance"
    log_success "Performance validation completed"
}

run_security_scan() {
    log_info "Running security vulnerability scan..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-security \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run security:scan"
    log_success "Security scan completed"
}

validate_documentation() {
    log_info "Validating documentation completeness..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-docs \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run validate:documentation"
    log_success "Documentation validation completed"
}

prepare_deployment() {
    log_info "Preparing production deployment..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-deploy \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run prepare:deployment"
    log_success "Deployment preparation completed"
}

run_all_checks() {
    log_info "Running all build preparation checks..."
    docker run --rm \
        --name ${BUILD_PREP_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run prepare:build"
    log_success "All build preparation checks completed"
}

create_build_prep_network() {
    log_info "Creating build preparation network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Build preparation network created"
}

# Main script
main() {
    case "${1:-all}" in
        "tests")
            create_build_prep_network
            run_full_test_suite
            ;;
        "performance")
            create_build_prep_network
            validate_performance
            ;;
        "security")
            create_build_prep_network
            run_security_scan
            ;;
        "docs")
            create_build_prep_network
            validate_documentation
            ;;
        "deploy")
            create_build_prep_network
            prepare_deployment
            ;;
        "all")
            create_build_prep_network
            run_all_checks
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {tests|performance|security|docs|deploy|all|cleanup}"
            echo ""
            echo "Build preparation operations:"
            echo "  tests      - Run full test suite"
            echo "  performance - Validate performance metrics"
            echo "  security   - Run security vulnerability scan"
            echo "  docs       - Validate documentation completeness"
            echo "  deploy     - Prepare production deployment"
            echo "  all        - Run all build preparation checks (default)"
            echo "  cleanup    - Clean up build preparation environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
