#!/bin/bash
# scripts/docker-dev.sh - Development environment management

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
}

# Function to start development environment
start_dev() {
    print_status "Starting development environment..."
    docker-compose --profile dev up -d
    print_success "Development environment started!"
    print_status "Services available at:"
    echo "  - Application: http://localhost:3000"
    echo "  - Grafana: http://localhost:3001"
    echo "  - MailHog: http://localhost:8025"
    echo "  - Jaeger: http://localhost:16686"
    echo "  - Prometheus: http://localhost:9090"
    echo "  - MinIO: http://localhost:9001"
}

# Function to stop development environment
stop_dev() {
    print_status "Stopping development environment..."
    docker-compose --profile dev down
    print_success "Development environment stopped!"
}

# Function to restart development environment
restart_dev() {
    print_status "Restarting development environment..."
    docker-compose --profile dev restart
    print_success "Development environment restarted!"
}

# Function to show logs
show_logs() {
    if [ -z "$1" ]; then
        docker-compose --profile dev logs -f
    else
        docker-compose --profile dev logs -f "$1"
    fi
}

# Function to run tests
run_tests() {
    print_status "Running tests..."
    docker-compose --profile test up --build
    print_success "Tests completed!"
}

# Function to run coverage
run_coverage() {
    print_status "Running test coverage..."
    docker-compose --profile coverage up --build
    print_success "Coverage completed!"
}

# Function to clean up
cleanup() {
    print_status "Cleaning up Docker resources..."
    docker-compose --profile dev down -v
    docker system prune -f
    print_success "Cleanup completed!"
}

# Function to show status
show_status() {
    print_status "Development environment status:"
    docker-compose --profile dev ps
}

# Function to show help
show_help() {
    echo "Usage: $0 [COMMAND]"
    echo ""
    echo "Commands:"
    echo "  start     Start development environment"
    echo "  stop      Stop development environment"
    echo "  restart   Restart development environment"
    echo "  logs      Show logs (optionally for specific service)"
    echo "  test      Run tests"
    echo "  coverage  Run test coverage"
    echo "  status    Show status of services"
    echo "  cleanup   Clean up Docker resources"
    echo "  help      Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 start"
    echo "  $0 logs v12nexus-dev"
    echo "  $0 test"
}

# Main script logic
main() {
    check_docker
    
    case "${1:-help}" in
        start)
            start_dev
            ;;
        stop)
            stop_dev
            ;;
        restart)
            restart_dev
            ;;
        logs)
            show_logs "$2"
            ;;
        test)
            run_tests
            ;;
        coverage)
            run_coverage
            ;;
        status)
            show_status
            ;;
        cleanup)
            cleanup
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "Unknown command: $1"
            show_help
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
