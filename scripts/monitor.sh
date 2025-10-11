#!/bin/bash

# V12Nexus Monitor Script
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
MONITOR_CONTAINER_NAME="${PROJECT_NAME}-monitor"
NETWORK_NAME="${PROJECT_NAME}-monitor-network"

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
    log_info "Cleaning up monitor environment..."

    # Stop and remove monitor container
    if [ "$(docker ps -q -f name=${MONITOR_CONTAINER_NAME})" ]; then
        docker stop ${MONITOR_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${MONITOR_CONTAINER_NAME})" ]; then
        docker rm ${MONITOR_CONTAINER_NAME}
    fi

    # Remove monitor network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
monitor_system() {
    log_info "Monitoring system..."
    docker run --rm \
        --name ${MONITOR_CONTAINER_NAME}-system \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/monitoring:/app/src" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run monitor"
    log_success "System monitoring completed"
}

monitor_performance() {
    log_info "Monitoring performance..."
    docker run --rm \
        --name ${MONITOR_CONTAINER_NAME}-performance \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/monitoring:/app/src" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run monitor:performance"
    log_success "Performance monitoring completed"
}

monitor_security() {
    log_info "Monitoring security..."
    docker run --rm \
        --name ${MONITOR_CONTAINER_NAME}-security \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/src/monitoring:/app/src" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run monitor:security"
    log_success "Security monitoring completed"
}

monitor_all() {
    log_info "Monitoring all aspects..."
    docker run --rm \
        --name ${MONITOR_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run monitor:all"
    log_success "All monitoring completed"
}

create_monitor_network() {
    log_info "Creating monitor network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Monitor network created"
}

# Main script
main() {
    case "${1:-all}" in
        "system")
            create_monitor_network
            monitor_system
            ;;
        "performance")
            create_monitor_network
            monitor_performance
            ;;
        "security")
            create_monitor_network
            monitor_security
            ;;
        "all")
            create_monitor_network
            monitor_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {system|performance|security|all|cleanup}"
            echo ""
            echo "Monitor types:"
            echo "  system      - Monitor system health"
            echo "  performance - Monitor performance metrics"
            echo "  security    - Monitor security events"
            echo "  all         - Monitor all aspects (default)"
            echo "  cleanup     - Clean up monitor environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
