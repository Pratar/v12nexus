#!/bin/bash

# V12Nexus Clean Script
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

# Main functions
clean_dependencies() {
    log_info "Cleaning dependencies..."
    rm -rf node_modules
    rm -rf package-lock.json
    rm -rf yarn.lock
    log_success "Dependencies cleaned"
}

clean_build() {
    log_info "Cleaning build artifacts..."
    rm -rf dist
    rm -rf build
    rm -rf .next
    rm -rf out
    log_success "Build artifacts cleaned"
}

clean_cache() {
    log_info "Cleaning cache..."
    rm -rf .cache
    rm -rf .parcel-cache
    rm -rf .eslintcache
    rm -rf .stylelintcache
    log_success "Cache cleaned"
}

clean_logs() {
    log_info "Cleaning logs..."
    rm -rf logs
    rm -rf *.log
    rm -rf npm-debug.log*
    rm -rf yarn-debug.log*
    rm -rf yarn-error.log*
    log_success "Logs cleaned"
}

clean_docker() {
    log_info "Cleaning Docker..."
    docker system prune -f
    docker volume prune -f
    docker network prune -f
    log_success "Docker cleaned"
}

clean_all() {
    log_info "Cleaning all..."
    clean_dependencies
    clean_build
    clean_cache
    clean_logs
    clean_docker
    log_success "All cleaned"
}

# Main script
main() {
    case "${1:-all}" in
        "dependencies")
            clean_dependencies
            ;;
        "build")
            clean_build
            ;;
        "cache")
            clean_cache
            ;;
        "logs")
            clean_logs
            ;;
        "docker")
            clean_docker
            ;;
        "all")
            clean_all
            ;;
        *)
            echo "Usage: $0 {dependencies|build|cache|logs|docker|all}"
            echo ""
            echo "Clean types:"
            echo "  dependencies - Clean node_modules and lock files"
            echo "  build        - Clean build artifacts"
            echo "  cache        - Clean cache files"
            echo "  logs         - Clean log files"
            echo "  docker       - Clean Docker system"
            echo "  all          - Clean everything (default)"
            exit 1
            ;;
    esac
}

# Run main function
main "$@"
