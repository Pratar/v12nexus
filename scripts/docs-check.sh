#!/bin/bash

# V12Nexus Docs Check Script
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
DOCS_CHECK_CONTAINER_NAME="${PROJECT_NAME}-docs-check"
NETWORK_NAME="${PROJECT_NAME}-docs-check-network"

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
    log_info "Cleaning up docs check environment..."

    # Stop and remove docs check container
    if [ "$(docker ps -q -f name=${DOCS_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${DOCS_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${DOCS_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${DOCS_CHECK_CONTAINER_NAME}
    fi

    # Remove docs check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_docs() {
    local component="${2:-all}"
    log_info "Checking documentation for ${component}..."
    docker run --rm \
        --name ${DOCS_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run docs:check"
    log_success "Documentation check completed for ${component}"
}

generate_docs() {
    local component="${2:-all}"
    log_info "Generating documentation for ${component}..."
    docker run --rm \
        --name ${DOCS_CHECK_CONTAINER_NAME}-generate \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run docs:generate"
    log_success "Documentation generated for ${component}"
}

validate_docs() {
    local component="${2:-all}"
    log_info "Validating documentation for ${component}..."
    docker run --rm \
        --name ${DOCS_CHECK_CONTAINER_NAME}-validate \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run docs:validate"
    log_success "Documentation validation completed for ${component}"
}

create_docs_check_network() {
    log_info "Creating docs check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Docs check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_docs_check_network
            check_docs "$@"
            ;;
        "generate")
            create_docs_check_network
            generate_docs "$@"
            ;;
        "validate")
            create_docs_check_network
            validate_docs "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|generate|validate} [component]"
            echo ""
            echo "Docs check operations:"
            echo "  check    - Check documentation (default)"
            echo "  generate - Generate documentation"
            echo "  validate - Validate documentation"
            echo "  cleanup  - Clean up docs check environment"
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
            echo "  $0 generate backend"
            echo "  $0 validate all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
