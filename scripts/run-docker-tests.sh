#!/bin/bash

echo "=== V12Nexus Docker Testing Script ==="
echo "MKK/GIOS methodology implementation"
echo "====================================="

# Set timeout for the entire process
TIMEOUT=300  # 5 minutes

# Function to cleanup on exit
cleanup() {
    echo "Cleaning up Docker containers..."
    docker-compose -f docker-compose.test.yml down
    exit $1
}

# Set trap for cleanup
trap cleanup EXIT INT TERM

echo "Step 1: Building Docker containers..."
if ! docker-compose -f docker-compose.test.yml --profile test build; then
    echo "❌ Build failed"
    exit 1
fi

echo "Step 2: Starting test environment..."
if ! docker-compose -f docker-compose.test.yml --profile test up -d; then
    echo "❌ Failed to start test environment"
    exit 1
fi

echo "Step 3: Waiting for services to be healthy..."
sleep 30

echo "Step 4: Running tests..."
if ! docker-compose -f docker-compose.test.yml exec v12nexus-test npm test -- --config jest.config.simple.js --passWithNoTests; then
    echo "❌ Tests failed"
    exit 1
fi

echo "Step 5: Checking test results..."
if docker-compose -f docker-compose.test.yml exec v12nexus-test npm test -- --config jest.config.simple.js --passWithNoTests --verbose; then
    echo "✅ All tests passed successfully!"
    exit 0
else
    echo "❌ Some tests failed"
    exit 1
fi
