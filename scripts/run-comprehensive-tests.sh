#!/bin/bash

# Comprehensive Test Runner for V12Nexus
# TDD approach with MKK/GIOS methodology
# Maximum efficiency with minimum actions

set -e

echo "🚀 Starting Comprehensive Test Suite for V12Nexus"
echo "📅 Date: $(date)"
echo "🔧 Method: TDD + MKK/GIOS"
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test configuration
TEST_TIMEOUT=300000
COVERAGE_THRESHOLD=85
PERFORMANCE_THRESHOLD=5000

# Function to run tests with proper error handling
run_test_suite() {
    local suite_name="$1"
    local test_pattern="$2"
    local timeout="$3"

    echo -e "\n${BLUE}🧪 Running $suite_name Tests${NC}"
    echo "Pattern: $test_pattern"
    echo "Timeout: ${timeout}ms"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm test -- --testPathPattern="$test_pattern" --testTimeout="$timeout" --verbose; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✅ $suite_name Tests PASSED (${duration}s)${NC}"
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}❌ $suite_name Tests FAILED (${duration}s)${NC}"
        return 1
    fi
}

# Function to run performance tests
run_performance_tests() {
    echo -e "\n${BLUE}⚡ Running Performance Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm run test:performance; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✅ Performance Tests PASSED (${duration}s)${NC}"
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}❌ Performance Tests FAILED (${duration}s)${NC}"
        return 1
    fi
}

# Function to run load tests
run_load_tests() {
    echo -e "\n${BLUE}🔥 Running Load Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm run test:load; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✅ Load Tests PASSED (${duration}s)${NC}"
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}❌ Load Tests FAILED (${duration}s)${NC}"
        return 1
    fi
}

# Function to generate coverage report
generate_coverage_report() {
    echo -e "\n${BLUE}📊 Generating Coverage Report${NC}"
    echo "----------------------------------------"

    if npm run test:coverage; then
        echo -e "${GREEN}✅ Coverage Report Generated${NC}"

        # Check coverage thresholds
        local coverage=$(npm run test:coverage 2>&1 | grep -o 'All files[^0-9]*[0-9]*\.[0-9]*' | grep -o '[0-9]*\.[0-9]*' | head -1)
        if [ ! -z "$coverage" ]; then
            local coverage_int=$(echo "$coverage" | cut -d. -f1)
            if [ "$coverage_int" -ge "$COVERAGE_THRESHOLD" ]; then
                echo -e "${GREEN}✅ Coverage Threshold Met: ${coverage}% >= ${COVERAGE_THRESHOLD}%${NC}"
            else
                echo -e "${YELLOW}⚠️  Coverage Below Threshold: ${coverage}% < ${COVERAGE_THRESHOLD}%${NC}"
            fi
        fi
        return 0
    else
        echo -e "${RED}❌ Coverage Report Generation Failed${NC}"
        return 1
    fi
}

# Function to run security tests
run_security_tests() {
    echo -e "\n${BLUE}🔒 Running Security Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm test -- --testPathPattern="security" --testTimeout="$TEST_TIMEOUT"; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✅ Security Tests PASSED (${duration}s)${NC}"
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}❌ Security Tests FAILED (${duration}s)${NC}"
        return 1
    fi
}

# Function to run edge case tests
run_edge_case_tests() {
    echo -e "\n${BLUE}🎯 Running Edge Case Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm test -- --testPathPattern="edge-cases" --testTimeout="$TEST_TIMEOUT"; then
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${GREEN}✅ Edge Case Tests PASSED (${duration}s)${NC}"
        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))
        echo -e "${RED}❌ Edge Case Tests FAILED (${duration}s)${NC}"
        return 1
    fi
}

# Main test execution
main() {
    local overall_start_time=$(date +%s)
    local failed_tests=0
    local total_tests=0

    echo -e "${YELLOW}🔧 Pre-test Setup${NC}"
    echo "Installing dependencies..."
    npm install --silent

    echo "Running linting..."
    if ! npm run lint; then
        echo -e "${RED}❌ Linting failed. Fix linting errors before running tests.${NC}"
        exit 1
    fi

    echo "Running type checking..."
    if ! npm run type-check; then
        echo -e "${RED}❌ Type checking failed. Fix type errors before running tests.${NC}"
        exit 1
    fi

    echo -e "\n${YELLOW}🧪 Starting Test Execution${NC}"
    echo "================================================"

    # Unit Tests
    echo -e "\n${BLUE}📋 UNIT TESTS${NC}"
    echo "================================================"

    # Reputation Module Tests
    if ! run_test_suite "Reputation Module" "tests/unit/reputation" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Validation Module Tests
    if ! run_test_suite "Validation Module" "tests/unit/validation" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Authentication Module Tests
    if ! run_test_suite "Authentication Module" "tests/unit/auth" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Knowledge Module Tests
    if ! run_test_suite "Knowledge Module" "tests/unit/knowledge" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Smart Contracts Module Tests
    if ! run_test_suite "Smart Contracts Module" "tests/unit/smart-contracts" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Governance Module Tests
    if ! run_test_suite "Governance Module" "tests/unit/governance" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # API Module Tests
    if ! run_test_suite "API Module" "tests/unit/api" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Frontend Module Tests
    if ! run_test_suite "Frontend Module" "tests/unit/frontend" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Backend Module Tests
    if ! run_test_suite "Backend Module" "tests/unit/backend" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Edge Case Tests
    if ! run_edge_case_tests; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Security Tests
    if ! run_security_tests; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Integration Tests
    echo -e "\n${BLUE}🔗 INTEGRATION TESTS${NC}"
    echo "================================================"

    if ! run_test_suite "Database Integration" "tests/integration/database-integration" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    if ! run_test_suite "Module Interactions" "tests/integration/module-interactions" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    if ! run_test_suite "Complete System Integration" "tests/integration/CompleteSystemIntegration" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # E2E Tests
    echo -e "\n${BLUE}🌐 END-TO-END TESTS${NC}"
    echo "================================================"

    if ! run_test_suite "User Journeys" "tests/e2e/user-journeys" "$TEST_TIMEOUT"; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Performance Tests
    echo -e "\n${BLUE}⚡ PERFORMANCE TESTS${NC}"
    echo "================================================"

    if ! run_performance_tests; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Load Tests
    echo -e "\n${BLUE}🔥 LOAD TESTS${NC}"
    echo "================================================"

    if ! run_load_tests; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Coverage Report
    echo -e "\n${BLUE}📊 COVERAGE ANALYSIS${NC}"
    echo "================================================"

    if ! generate_coverage_report; then
        ((failed_tests++))
    fi
    ((total_tests++))

    # Final Results
    local overall_end_time=$(date +%s)
    local overall_duration=$((overall_end_time - overall_start_time))

    echo -e "\n${YELLOW}📋 FINAL RESULTS${NC}"
    echo "================================================"
    echo "Total Test Suites: $total_tests"
    echo "Failed Test Suites: $failed_tests"
    echo "Passed Test Suites: $((total_tests - failed_tests))"
    echo "Overall Duration: ${overall_duration}s"

    if [ $failed_tests -eq 0 ]; then
        echo -e "${GREEN}🎉 ALL TESTS PASSED!${NC}"
        echo -e "${GREEN}✅ V12Nexus is ready for production deployment${NC}"
        exit 0
    else
        echo -e "${RED}❌ $failed_tests test suite(s) failed${NC}"
        echo -e "${RED}⚠️  Fix failing tests before deployment${NC}"
        exit 1
    fi
}

# Run main function
main "$@"
