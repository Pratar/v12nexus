#!/bin/bash

# V12Nexus Deploy Script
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
DEPLOY_CONTAINER_NAME="${PROJECT_NAME}-deploy"
NETWORK_NAME="${PROJECT_NAME}-deploy-network"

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
    log_info "Cleaning up deploy environment..."

    # Stop and remove deploy container
    if [ "$(docker ps -q -f name=${DEPLOY_CONTAINER_NAME})" ]; then
        docker stop ${DEPLOY_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${DEPLOY_CONTAINER_NAME})" ]; then
        docker rm ${DEPLOY_CONTAINER_NAME}
    fi

    # Remove deploy network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
deploy_frontend() {
    log_info "Deploying frontend..."
    docker run --rm \
        --name ${DEPLOY_CONTAINER_NAME}-frontend \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/dist/frontend:/app/dist" \
        -e NODE_ENV=production \
        -e REACT_APP_API_URL=http://localhost:3001 \
        -e REACT_APP_BLOCKCHAIN_RPC_URL=http://localhost:8545 \
        nginx:alpine \
        sh -c "cp -r /app/dist/* /usr/share/nginx/html && nginx -g 'daemon off;'"
    log_success "Frontend deployed successfully"
}

deploy_backend() {
    log_info "Deploying backend..."
    docker run --rm \
        --name ${DEPLOY_CONTAINER_NAME}-backend \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/dist/backend:/app/dist" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm start"
    log_success "Backend deployed successfully"
}

deploy_smart_contracts() {
    log_info "Deploying smart contracts..."
    docker run --rm \
        --name ${DEPLOY_CONTAINER_NAME}-contracts \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/dist/smart-contracts:/app/dist" \
        -e NODE_ENV=production \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run deploy"
    log_success "Smart contracts deployed successfully"
}

deploy_all() {
    log_info "Deploying all components..."
    docker run --rm \
        --name ${DEPLOY_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run deploy:all"
    log_success "All components deployed successfully"
}

create_deploy_network() {
    log_info "Creating deploy network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Deploy network created"
}

# Main script
main() {
    case "${1:-all}" in
        "frontend")
            create_deploy_network
            deploy_frontend
            ;;
        "backend")
            create_deploy_network
            deploy_backend
            ;;
        "contracts")
            create_deploy_network
            deploy_smart_contracts
            ;;
        "all")
            create_deploy_network
            deploy_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {frontend|backend|contracts|all|cleanup}"
            echo ""
            echo "Deploy types:"
            echo "  frontend  - Deploy frontend only"
            echo "  backend   - Deploy backend only"
            echo "  contracts - Deploy smart contracts only"
            echo "  all       - Deploy all components (default)"
            echo "  cleanup   - Clean up deploy environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
