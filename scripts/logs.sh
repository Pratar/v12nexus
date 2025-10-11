#!/bin/bash

# V12Nexus Log Script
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
LOG_CONTAINER_NAME="${PROJECT_NAME}-log"
NETWORK_NAME="${PROJECT_NAME}-log-network"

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
    log_info "Cleaning up log environment..."

    # Stop and remove log container
    if [ "$(docker ps -q -f name=${LOG_CONTAINER_NAME})" ]; then
        docker stop ${LOG_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${LOG_CONTAINER_NAME})" ]; then
        docker rm ${LOG_CONTAINER_NAME}
    fi

    # Remove log network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
view_logs() {
    local component="${2:-all}"
    log_info "Viewing logs for ${component}..."
    docker run --rm \
        --name ${LOG_CONTAINER_NAME}-view \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:view"
    log_success "Logs viewed for ${component}"
}

export_logs() {
    local component="${2:-all}"
    log_info "Exporting logs for ${component}..."
    docker run --rm \
        --name ${LOG_CONTAINER_NAME}-export \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:export"
    log_success "Logs exported for ${component}"
}

analyze_logs() {
    local component="${2:-all}"
    log_info "Analyzing logs for ${component}..."
    docker run --rm \
        --name ${LOG_CONTAINER_NAME}-analyze \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run logs:analyze"
    log_success "Logs analyzed for ${component}"
}

create_log_network() {
    log_info "Creating log network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Log network created"
}

# Main script
main() {
    case "${1:-view}" in
        "view")
            create_log_network
            view_logs "$@"
            ;;
        "export")
            create_log_network
            export_logs "$@"
            ;;
        "analyze")
            create_log_network
            analyze_logs "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {view|export|analyze} [component]"
            echo ""
            echo "Log operations:"
            echo "  view    - View logs (default)"
            echo "  export  - Export logs"
            echo "  analyze - Analyze logs"
            echo "  cleanup - Clean up log environment"
            echo ""
            echo "Components:"
            echo "  all        - All components (default)"
            echo "  frontend   - Frontend only"
            echo "  backend    - Backend only"
            echo "  database   - Database only"
            echo "  blockchain - Blockchain only"
            echo ""
            echo "Examples:"
            echo "  $0 view frontend"
            echo "  $0 export backend"
            echo "  $0 analyze all"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
