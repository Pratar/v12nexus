#!/bin/bash

# V12Nexus Restore Script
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
RESTORE_CONTAINER_NAME="${PROJECT_NAME}-restore"
NETWORK_NAME="${PROJECT_NAME}-restore-network"
BACKUP_DIR="./backups"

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
    log_info "Cleaning up restore environment..."

    # Stop and remove restore container
    if [ "$(docker ps -q -f name=${RESTORE_CONTAINER_NAME})" ]; then
        docker stop ${RESTORE_CONTAINER_NAME}
    fi

    if [ "$(docker ps -aq -f name=${RESTORE_CONTAINER_NAME})" ]; then
        docker rm ${RESTORE_CONTAINER_NAME}
    fi

    # Remove restore network
    if [ "$(docker network ls -q -f name=${NETWORK_NAME})" ]; then
        docker network rm ${NETWORK_NAME}
    fi

    log_success "Cleanup completed"
}

# Set trap for cleanup
trap cleanup EXIT

# Main functions
restore_database() {
    local backup_file="${2:-latest}"
    log_info "Restoring database from ${backup_file}..."

    if [ ! -f "${BACKUP_DIR}/database_${backup_file}.sql" ]; then
        log_error "Backup file not found: ${BACKUP_DIR}/database_${backup_file}.sql"
        exit 1
    fi

    docker run --rm \
        --name ${RESTORE_CONTAINER_NAME}-database \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/${BACKUP_DIR}:/backup" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run restore:database"
    log_success "Database restored from ${backup_file}"
}

restore_blockchain() {
    local backup_file="${2:-latest}"
    log_info "Restoring blockchain from ${backup_file}..."

    if [ ! -f "${BACKUP_DIR}/blockchain_${backup_file}.json" ]; then
        log_error "Backup file not found: ${BACKUP_DIR}/blockchain_${backup_file}.json"
        exit 1
    fi

    docker run --rm \
        --name ${RESTORE_CONTAINER_NAME}-blockchain \
        --network ${NETWORK_NAME} \
        -v "$(pwd)/${BACKUP_DIR}:/backup" \
        -e NODE_ENV=production \
        -e DATABASE_URL=postgresql://user:password@postgres:5432/v12nexus \
        -e REDIS_URL=redis://redis:6379/0 \
        -e JWT_SECRET=production-jwt-secret \
        -e BLOCKCHAIN_RPC_URL=http://ganache:8545 \
        -e BLOCKCHAIN_PRIVATE_KEY=0x1234567890123456789012345678901234567890123456789012345678901234 \
        node:18-alpine \
        sh -c "cd /app && npm install --production && npm run restore:blockchain"
    log_success "Blockchain restored from ${backup_file}"
}

restore_all() {
    local backup_file="${2:-latest}"
    log_info "Restoring all components from ${backup_file}..."

    if [ ! -f "${BACKUP_DIR}/full_backup_${backup_file}.tar.gz" ]; then
        log_error "Backup file not found: ${BACKUP_DIR}/full_backup_${backup_file}.tar.gz"
        exit 1
    fi

    docker run --rm \
        --name ${RESTORE_CONTAINER_NAME}-all \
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
        sh -c "cd /app && npm install --production && npm run restore:all"
    log_success "All components restored from ${backup_file}"
}

create_restore_network() {
    log_info "Creating restore network..."
    docker network create ${NETWORK_NAME} || true
    log_success "Restore network created"
}

# Main script
main() {
    case "${1:-all}" in
        "database")
            create_restore_network
            restore_database "$@"
            ;;
        "blockchain")
            create_restore_network
            restore_blockchain "$@"
            ;;
        "all")
            create_restore_network
            restore_all "$@"
            ;;
        "cleanup")
            cleanup
            ;;
        *)
            echo "Usage: $0 {database|blockchain|all} [backup_file]"
            echo ""
            echo "Restore types:"
            echo "  database   - Restore database only"
            echo "  blockchain - Restore blockchain only"
            echo "  all        - Restore all components (default)"
            echo "  cleanup    - Clean up restore environment"
            echo ""
            echo "Examples:"
            echo "  $0 database 20240101_120000"
            echo "  $0 blockchain latest"
            echo "  $0 all 20240101_120000"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
