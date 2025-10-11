#!/bin/bash

# V12Nexus Security Script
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
SECURITY_CONTAINER_NAME="${PROJECT_NAME}-security"
NETWORK_NAME="${PROJECT_NAME}-security-network"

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
    log_info "Cleaning up security environment..."

    # Stop and remove security container
    if [ "$(docker ps -q -f name=${SECURITY_CONTAINER_NAME})" ]; then
        docker stop ${SECURITY_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${SECURITY_CONTAINER_NAME})" ]; then
        docker rm ${SECURITY_CONTAINER_NAME}
    fi

    # Remove security network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
scan_vulnerabilities() {
    local component="${2:-all}"
    log_info "Scanning vulnerabilities for ${component}..."
    docker run --rm \
        --name ${SECURITY_CONTAINER_NAME}-scan \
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
        --name ${SECURITY_CONTAINER_NAME}-audit \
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

check_compliance() {
    local component="${2:-all}"
    log_info "Checking compliance for ${component}..."
    docker run --rm \
        --name ${SECURITY_CONTAINER_NAME}-compliance \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run security:compliance"
    log_success "Compliance check completed for ${component}"
}

create_security_network() {
    log_info "Creating security network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Security network created"
}

# Main script
main() {
    case "${1:-scan}" in
        "scan")
            create_security_network
            scan_vulnerabilities "$@"
            ;;
        "audit")
            create_security_network
            audit_security "$@"
            ;;
        "compliance")
            create_security_network
            check_compliance "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {scan|audit|compliance} [component]"
            echo ""
            echo "Security operations:"
            echo "  scan       - Scan vulnerabilities (default)"
            echo "  audit      - Audit security"
            echo "  compliance - Check compliance"
            echo "  cleanup    - Clean up security environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 scan frontend"
            echo "  $0 audit backend"
            echo "  $0 compliance all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
