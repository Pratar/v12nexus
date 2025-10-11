#!/bin/bash

# V12Nexus Security Check Script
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
SECURITY_CHECK_CONTAINER_NAME="${PROJECT_NAME}-security-check"
NETWORK_NAME="${PROJECT_NAME}-security-check-network"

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
    log_info "Cleaning up security check environment..."

    # Stop and remove security check container
    if [ "$(docker ps -q -f name=${SECURITY_CHECK_CONTAINER_NAME})" ]; then
        docker stop ${SECURITY_CHECK_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${SECURITY_CHECK_CONTAINER_NAME})" ]; then
        docker rm ${SECURITY_CHECK_CONTAINER_NAME}
    fi

    # Remove security check network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
check_security() {
    local component="${2:-all}"
    log_info "Checking security for ${component}..."
    docker run --rm \
        --name ${SECURITY_CHECK_CONTAINER_NAME}-check \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run security:check"
    log_success "Security check completed for ${component}"
}

scan_vulnerabilities() {
    local component="${2:-all}"
    log_info "Scanning vulnerabilities for ${component}..."
    docker run --rm \
        --name ${SECURITY_CHECK_CONTAINER_NAME}-scan \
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
    log_success "Vulnerability scan completed for ${component}"
}

audit_security() {
    local component="${2:-all}"
    log_info "Auditing security for ${component}..."
    docker run --rm \
        --name ${SECURITY_CHECK_CONTAINER_NAME}-audit \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run security:audit"
    log_success "Security audit completed for ${component}"
}

create_security_check_network() {
    log_info "Creating security check network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Security check network created"
}

# Main script
main() {
    case "${1:-check}" in
        "check")
            create_security_check_network
            check_security "$@"
            ;;
        "scan")
            create_security_check_network
            scan_vulnerabilities "$@"
            ;;
        "audit")
            create_security_check_network
            audit_security "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {check|scan|audit} [component]"
            echo ""
            echo "Security check operations:"
            echo "  check - Check security (default)"
            echo "  scan  - Scan vulnerabilities"
            echo "  audit - Audit security"
            echo "  cleanup - Clean up security check environment"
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
            echo "  $0 scan backend"
            echo "  $0 audit all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
