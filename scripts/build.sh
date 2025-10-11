#!/bin/bash

# V12Nexus Build Script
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
BUILD_CONTAINER_NAME="${PROJECT_NAME}-build"
NETWORK_NAME="${PROJECT_NAME}-build-network"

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
    log_info "Cleaning up build environment..."

    # Stop and remove build container
    if [ "$(docker ps -q -f name=${BUILD_CONTAINER_NAME})" ]; then
        docker stop ${BUILD_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${BUILD_CONTAINER_NAME})" ]; then
        docker rm ${BUILD_CONTAINER_NAME}
    fi

    # Remove build network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
build_frontend() {
    log_info "Building frontend..."
    docker run --rm \
        --name ${BUILD_CONTAINER_NAME}-frontend \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/frontend:/app/src" \
        -v "$(pwd)/dist/frontend:/app/dist" \
        -e NODE_ENV=production \
        -e REACT_APP_API_URL=http://localhost:3001 \
        -e REACT_APP_BLOCKCHAIN_RPC_URL=http://localhost:8545 \
        node:18-alpine \
        sh -c "cd /app && npm install && npm run build"
    log_success "Frontend built successfully"
}

build_backend() {
    log_info "Building backend..."
    docker run --rm \
        --name ${BUILD_CONTAINER_NAME}-backend \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/backend:/app/src" \
        -v "$(pwd)/dist/backend:/app/dist" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install && npm run build"
    log_success "Backend built successfully"
}

build_smart_contracts() {
    log_info "Building smart contracts..."
    docker run --rm \
        --name ${BUILD_CONTAINER_NAME}-contracts \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/smart-contracts:/app/src" \
        -v "$(pwd)/dist/smart-contracts:/app/dist" \
        -e NODE_ENV=production \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install && npm run build"
    log_success "Smart contracts built successfully"
}

build_all() {
    log_info "Building all components..."
    docker run --rm \
        --name ${BUILD_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install && npm run build:all"
    log_success "All components built successfully"
}

create_build_network() {
    log_info "Creating build network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Build network created"
}

# Main script
main() {
    case "${1:-all}" in
        "frontend")
            create_build_network
            build_frontend
            ;;
        "backend")
            create_build_network
            build_backend
            ;;
        "contracts")
            create_build_network
            build_smart_contracts
            ;;
        "all")
            create_build_network
            build_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {frontend|backend|contracts|all|cleanup}"
            echo ""
            echo "Build types:"
            echo "  frontend  - Build frontend only"
            echo "  backend   - Build backend only"
            echo "  contracts - Build smart contracts only"
            echo "  all       - Build all components (default)"
            echo "  cleanup   - Clean up build environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
