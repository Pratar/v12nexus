#!/bin/bash

# V12Nexus Backup Script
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
BACKUP_CONTAINER_NAME="${PROJECT_NAME}-backup"
NETWORK_NAME="${PROJECT_NAME}-backup-network"
BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")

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
    log_info "Cleaning up backup environment..."

    # Stop and remove backup container
    if [ "$(docker ps -q -f name=${BACKUP_CONTAINER_NAME})" ]; then
        docker stop ${BACKUP_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${BACKUP_CONTAINER_NAME})" ]; then
        docker rm ${BACKUP_CONTAINER_NAME}
    fi

    # Remove backup network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
backup_database() {
    log_info "Backing up database..."
    mkdir -p ${BACKUP_DIR}
    docker run --rm \
        --name ${BACKUP_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/${BACKUP_DIR}:/backup" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run backup:database"
    log_success "Database backed up to ${BACKUP_DIR}/database_${TIMESTAMP}.sql"
}

backup_blockchain() {
    log_info "Backing up blockchain..."
    mkdir -p ${BACKUP_DIR}
    docker run --rm \
        --name ${BACKUP_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/${BACKUP_DIR}:/backup" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run backup:blockchain"
    log_success "Blockchain backed up to ${BACKUP_DIR}/blockchain_${TIMESTAMP}.json"
}

backup_all() {
    log_info "Backing up all components..."
    mkdir -p ${BACKUP_DIR}
    docker run --rm \
        --name ${BACKUP_CONTAINER_NAME}-all \
        --network ${NETWORK_NAME} \
        -v "$(pwd):/app" \
        -v "$(pwd)/${BACKUP_DIR}:/backup" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run backup:all"
    log_success "All components backed up to ${BACKUP_DIR}/full_backup_${TIMESTAMP}.tar.gz"
}

create_backup_network() {
    log_info "Creating backup network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Backup network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_backup_network
            backup_database
            ;;
        "blockchain")
            create_backup_network
            backup_blockchain
            ;;
        "all")
            create_backup_network
            backup_all
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|all|cleanup}"
            echo ""
            echo "Backup types:"
            echo "  database   - Backup database only"
            echo "  blockchain - Backup blockchain only"
            echo "  all        - Backup all components (default)"
            echo "  cleanup    - Clean up backup environment"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
