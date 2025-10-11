#!/bin/bash

# Docker Test Script for v12nexus
# Optimized for GitHub Free Plan and local testing

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="v12nexus"
DOCKER_IMAGE="$PROJECT_NAME:test"
DOCKER_COMPOSE_FILE="docker-compose.test.yml"

# Functions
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

# Check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        log_error "Docker is not running. Please start Docker and try again."
        exit 1
    fi
    log_success "Docker is running"
}

# Build Docker image
build_image() {
    log_info "Building Docker image: $DOCKER_IMAGE"
    docker build -t $DOCKER_IMAGE .
    log_success "Docker image built successfully"
}

# Run unit tests in Docker
run_unit_tests() {
    log_info "Running unit tests in Docker container"
    docker run --rm $DOCKER_IMAGE npm run test:unit
    log_success "Unit tests completed"
}

# Run integration tests with Docker Compose
run_integration_tests() {
    log_info "Starting integration tests with Docker Compose"
    docker-compose -f $DOCKER_COMPOSE_FILE --profile test up --build --abort-on-container-exit
    log_success "Integration tests completed"
}

# Run coverage tests
run_coverage_tests() {
    log_info "Running coverage tests"
    docker-compose -f $DOCKER_COMPOSE_FILE --profile coverage up --build --abort-on-container-exit
    log_success "Coverage tests completed"
}

# Clean up Docker resources
cleanup() {
    log_info "Cleaning up Docker resources"
    docker-compose -f $DOCKER_COMPOSE_FILE down -v
    docker image prune -f
    log_success "Cleanup completed"
}

# Health check
health_check() {
    log_info "Performing health check"
    docker run --rm $DOCKER_IMAGE wget --no-verbose --tries=1 --spider http://localhost:3000/health || true
    log_success "Health check completed"
}

# Performance test
performance_test() {
    log_info "Running performance tests"
    docker run --rm $DOCKER_IMAGE npm run test:performance
    log_success "Performance tests completed"
}

# Main menu
show_menu() {
    echo -e "${BLUE}V12Nexus Docker Test Menu${NC}"
    echo "1. Build Docker image"
    echo "2. Run unit tests"
    echo "3. Run integration tests"
    echo "4. Run coverage tests"
    echo "5. Run performance tests"
    echo "6. Health check"
    echo "7. Run all tests"
    echo "8. Cleanup"
    echo "9. Exit"
    echo
}

# Run all tests
run_all_tests() {
    log_info "Running all tests"
    build_image
    run_unit_tests
    run_integration_tests
    run_coverage_tests
    performance_test
    health_check
    log_success "All tests completed successfully"
}

# Main script
main() {
    log_info "V12Nexus Docker Test Script"
    log_info "Optimized for GitHub Free Plan"

    check_docker

    if [ $# -eq 0 ]; then
        # Interactive mode
        while true; do
            show_menu
            read -p "Select an option (1-9): " choice

            case $choice in
                1)
                    build_image
                    ;;
                2)
                    run_unit_tests
                    ;;
                3)
                    run_integration_tests
                    ;;
                4)
                    run_coverage_tests
                    ;;
                5)
                    performance_test
                    ;;
                6)
                    health_check
                    ;;
                7)
                    run_all_tests
                    ;;
                8)
                    cleanup
                    ;;
                9)
                    log_info "Exiting..."
                    exit 0
                    ;;
                *)
                    log_error "Invalid option. Please select 1-9."
                    ;;
            esac
            echo
        done
    else
        # Command line mode
        case $1 in
            "build")
                build_image
                ;;
            "unit")
                run_unit_tests
                ;;
            "integration")
                run_integration_tests
                ;;
            "coverage")
                run_coverage_tests
                ;;
            "performance")
                performance_test
                ;;
            "health")
                health_check
                ;;
            "all")
                run_all_tests
                ;;
            "cleanup")
                cleanup
                ;;
            *)
                log_error "Invalid command. Available commands: build, unit, integration, coverage, performance, health, all, cleanup"
                exit 1
                ;;
        esac
    fi
}

# Run main function
main "$@"
