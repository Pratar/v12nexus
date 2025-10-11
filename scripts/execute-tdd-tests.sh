#!/bin/bash

# Comprehensive TDD Test Execution Script for V12Nexus
# MKK/GIOS methodology implementation
# Maximum efficiency with minimum actions

set -e

echo "🚀 V12Nexus TDD Test Execution"
echo "📅 Date: $(date)"
echo "🔧 Method: TDD + MKK/GIOS"
echo "================================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
TEST_TIMEOUT=300000
COVERAGE_THRESHOLD=85
PERFORMANCE_THRESHOLD=5000
MAX_WORKERS=4

# Test results tracking
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0
SKIPPED_TESTS=0
TOTAL_SUITES=0
PASSED_SUITES=0
FAILED_SUITES=0

# Function to print section header
print_section() {
    echo -e "\n${BLUE}================================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}================================================${NC}"
}

# Function to print test result
print_test_result() {
    local test_name="$1"
    local status="$2"
    local duration="$3"

    if [ "$status" = "PASSED" ]; then
        echo -e "${GREEN}✅ $test_name - PASSED (${duration}s)${NC}"
    elif [ "$status" = "FAILED" ]; then
        echo -e "${RED}❌ $test_name - FAILED (${duration}s)${NC}"
    elif [ "$status" = "SKIPPED" ]; then
        echo -e "${YELLOW}⏭️  $test_name - SKIPPED (${duration}s)${NC}"
    fi
}

# Function to run test suite with TDD methodology
run_tdd_suite() {
    local suite_name="$1"
    local test_pattern="$2"
    local timeout="$3"
    local expected_coverage="$4"

    echo -e "\n${CYAN}🧪 Running $suite_name Tests${NC}"
    echo "Pattern: $test_pattern"
    echo "Timeout: ${timeout}ms"
    echo "Expected Coverage: ${expected_coverage}%"
    echo "----------------------------------------"

    local start_time=$(date +%s)
    local test_output
    local exit_code=0

    # Run tests with comprehensive configuration
    if test_output=$(npm test -- \
        --testPathPattern="$test_pattern" \
        --testTimeout="$timeout" \
        --verbose \
        --coverage \
        --coverageThreshold='{"global":{"branches":'$expected_coverage',"functions":'$expected_coverage',"lines":'$expected_coverage',"statements":'$expected_coverage'}}' \
        --maxWorkers="$MAX_WORKERS" \
        --detectOpenHandles \
        --detectLeaks \
        --forceExit \
        2>&1); then

        local end_time=$(date +%s)
        local duration=$((end_time - start_time))

        # Extract test statistics
        local passed=$(echo "$test_output" | grep -o 'Tests:.*passed' | grep -o '[0-9]*' | head -1 || echo "0")
        local failed=$(echo "$test_output" | grep -o 'Tests:.*failed' | grep -o '[0-9]*' | head -1 || echo "0")
        local skipped=$(echo "$test_output" | grep -o 'Tests:.*skipped' | grep -o '[0-9]*' | head -1 || echo "0")
        local suites=$(echo "$test_output" | grep -o 'Test Suites:.*passed' | grep -o '[0-9]*' | head -1 || echo "0")

        # Update counters
        TOTAL_TESTS=$((TOTAL_TESTS + passed + failed + skipped))
        PASSED_TESTS=$((PASSED_TESTS + passed))
        FAILED_TESTS=$((FAILED_TESTS + failed))
        SKIPPED_TESTS=$((SKIPPED_TESTS + skipped))
        TOTAL_SUITES=$((TOTAL_SUITES + suites))
        PASSED_SUITES=$((PASSED_SUITES + suites))

        print_test_result "$suite_name" "PASSED" "$duration"

        # Check coverage
        local coverage=$(echo "$test_output" | grep -o 'All files[^0-9]*[0-9]*\.[0-9]*' | grep -o '[0-9]*\.[0-9]*' | head -1 || echo "0")
        if [ ! -z "$coverage" ]; then
            local coverage_int=$(echo "$coverage" | cut -d. -f1)
            if [ "$coverage_int" -ge "$expected_coverage" ]; then
                echo -e "${GREEN}📊 Coverage: ${coverage}% (Target: ${expected_coverage}%)${NC}"
            else
                echo -e "${YELLOW}⚠️  Coverage: ${coverage}% (Target: ${expected_coverage}%)${NC}"
            fi
        fi

        return 0
    else
        local end_time=$(date +%s)
        local duration=$((end_time - start_time))

        # Extract test statistics even for failed runs
        local passed=$(echo "$test_output" | grep -o 'Tests:.*passed' | grep -o '[0-9]*' | head -1 || echo "0")
        local failed=$(echo "$test_output" | grep -o 'Tests:.*failed' | grep -o '[0-9]*' | head -1 || echo "0")
        local skipped=$(echo "$test_output" | grep -o 'Tests:.*skipped' | grep -o '[0-9]*' | head -1 || echo "0")
        local suites=$(echo "$test_output" | grep -o 'Test Suites:.*passed' | grep -o '[0-9]*' | head -1 || echo "0")
        local failed_suites=$(echo "$test_output" | grep -o 'Test Suites:.*failed' | grep -o '[0-9]*' | head -1 || echo "0")

        # Update counters
        TOTAL_TESTS=$((TOTAL_TESTS + passed + failed + skipped))
        PASSED_TESTS=$((PASSED_TESTS + passed))
        FAILED_TESTS=$((FAILED_TESTS + failed))
        SKIPPED_TESTS=$((SKIPPED_TESTS + skipped))
        TOTAL_SUITES=$((TOTAL_SUITES + suites + failed_suites))
        PASSED_SUITES=$((PASSED_SUITES + suites))
        FAILED_SUITES=$((FAILED_SUITES + failed_suites))

        print_test_result "$suite_name" "FAILED" "$duration"

        # Show error details
        echo -e "${RED}Error Details:${NC}"
        echo "$test_output" | tail -20

        return 1
    fi
}

# Function to run performance tests
run_performance_tests() {
    echo -e "\n${PURPLE}⚡ Running Performance Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm run test:performance -- --testTimeout="$TEST_TIMEOUT" --maxWorkers="$MAX_WORKERS"; then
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
    echo -e "\n${PURPLE}🔥 Running Load Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm run test:load -- --testTimeout="$TEST_TIMEOUT" --maxWorkers="$MAX_WORKERS"; then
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

# Function to run security tests
run_security_tests() {
    echo -e "\n${PURPLE}🔒 Running Security Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm test -- --testPathPattern="security" --testTimeout="$TEST_TIMEOUT" --maxWorkers="$MAX_WORKERS"; then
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
    echo -e "\n${PURPLE}🎯 Running Edge Case Tests${NC}"
    echo "----------------------------------------"

    local start_time=$(date +%s)

    if npm test -- --testPathPattern="edge-cases" --testTimeout="$TEST_TIMEOUT" --maxWorkers="$MAX_WORKERS"; then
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

# Function to generate comprehensive coverage report
generate_coverage_report() {
    echo -e "\n${CYAN}📊 Generating Comprehensive Coverage Report${NC}"
    echo "----------------------------------------"

    if npm run test:coverage -- --coverageReporters=text-lcov --coverageReporters=html --coverageReporters=json; then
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

# Function to run linting and type checking
run_pre_tests() {
    echo -e "\n${YELLOW}🔧 Pre-test Setup${NC}"
    echo "----------------------------------------"

    echo "Installing dependencies..."
    if ! npm install --silent; then
        echo -e "${RED}❌ Dependency installation failed${NC}"
        return 1
    fi

    echo "Running linting..."
    if ! npm run lint; then
        echo -e "${RED}❌ Linting failed. Fix linting errors before running tests.${NC}"
        return 1
    fi

    echo "Running type checking..."
    if ! npm run type-check; then
        echo -e "${RED}❌ Type checking failed. Fix type errors before running tests.${NC}"
        return 1
    fi

    echo -e "${GREEN}✅ Pre-test setup completed${NC}"
    return 0
}

# Function to generate final report
generate_final_report() {
    local overall_start_time="$1"
    local overall_end_time="$2"
    local overall_duration=$((overall_end_time - overall_start_time))

    echo -e "\n${BLUE}📋 FINAL TEST RESULTS${NC}"
    echo "================================================"
    echo "Total Test Suites: $TOTAL_SUITES"
    echo "Passed Test Suites: $PASSED_SUITES"
    echo "Failed Test Suites: $FAILED_SUITES"
    echo "Total Tests: $TOTAL_TESTS"
    echo "Passed Tests: $PASSED_TESTS"
    echo "Failed Tests: $FAILED_TESTS"
    echo "Skipped Tests: $SKIPPED_TESTS"
    echo "Overall Duration: ${overall_duration}s"

    # Calculate success rates
    local suite_success_rate=0
    local test_success_rate=0

    if [ $TOTAL_SUITES -gt 0 ]; then
        suite_success_rate=$((PASSED_SUITES * 100 / TOTAL_SUITES))
    fi

    if [ $TOTAL_TESTS -gt 0 ]; then
        test_success_rate=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    fi

    echo "Suite Success Rate: ${suite_success_rate}%"
    echo "Test Success Rate: ${test_success_rate}%"

    # MKK/GIOS Quality Assessment
    echo -e "\n${PURPLE}🎯 MKK/GIOS Quality Assessment${NC}"
    echo "================================================"

    if [ $test_success_rate -ge 95 ]; then
        echo -e "${GREEN}✅ Cognitive Elegance: EXCELLENT${NC}"
    elif [ $test_success_rate -ge 90 ]; then
        echo -e "${YELLOW}⚠️  Cognitive Elegance: GOOD${NC}"
    else
        echo -e "${RED}❌ Cognitive Elegance: NEEDS IMPROVEMENT${NC}"
    fi

    if [ $suite_success_rate -ge 95 ]; then
        echo -e "${GREEN}✅ Didactic Primacy: EXCELLENT${NC}"
    elif [ $suite_success_rate -ge 90 ]; then
        echo -e "${YELLOW}⚠️  Didactic Primacy: GOOD${NC}"
    else
        echo -e "${RED}❌ Didactic Primacy: NEEDS IMPROVEMENT${NC}"
    fi

    if [ $overall_duration -lt 300 ]; then
        echo -e "${GREEN}✅ Scalable Formality: EXCELLENT${NC}"
    elif [ $overall_duration -lt 600 ]; then
        echo -e "${YELLOW}⚠️  Scalable Formality: GOOD${NC}"
    else
        echo -e "${RED}❌ Scalable Formality: NEEDS IMPROVEMENT${NC}"
    fi

    if [ $FAILED_TESTS -eq 0 ]; then
        echo -e "${GREEN}✅ Pragmatic Utility: EXCELLENT${NC}"
    elif [ $FAILED_TESTS -lt $((TOTAL_TESTS / 20)) ]; then
        echo -e "${YELLOW}⚠️  Pragmatic Utility: GOOD${NC}"
    else
        echo -e "${RED}❌ Pragmatic Utility: NEEDS IMPROVEMENT${NC}"
    fi

    # Final verdict
    echo -e "\n${BLUE}🎯 FINAL VERDICT${NC}"
    echo "================================================"

    if [ $FAILED_TESTS -eq 0 ] && [ $test_success_rate -ge 95 ] && [ $suite_success_rate -ge 95 ]; then
        echo -e "${GREEN}🎉 ALL TESTS PASSED!${NC}"
        echo -e "${GREEN}✅ V12Nexus is ready for production deployment${NC}"
        echo -e "${GREEN}✅ MKK/GIOS methodology successfully implemented${NC}"
        return 0
    elif [ $FAILED_TESTS -lt $((TOTAL_TESTS / 10)) ] && [ $test_success_rate -ge 90 ]; then
        echo -e "${YELLOW}⚠️  MOSTLY PASSED${NC}"
        echo -e "${YELLOW}⚠️  V12Nexus is ready with minor issues${NC}"
        echo -e "${YELLOW}⚠️  Address failing tests before production${NC}"
        return 1
    else
        echo -e "${RED}❌ TESTS FAILED${NC}"
        echo -e "${RED}❌ V12Nexus needs significant improvements${NC}"
        echo -e "${RED}❌ Fix failing tests before deployment${NC}"
        return 1
    fi
}

# Main execution function
main() {
    local overall_start_time=$(date +%s)
    local failed_suites=0

    # Pre-test setup
    if ! run_pre_tests; then
        echo -e "${RED}❌ Pre-test setup failed. Exiting.${NC}"
        exit 1
    fi

    # Unit Tests
    print_section "UNIT TESTS"

    # Reputation Module Tests
    if ! run_tdd_suite "Reputation Module" "tests/unit/reputation" "$TEST_TIMEOUT" "95"; then
        ((failed_suites++))
    fi

    # Validation Module Tests
    if ! run_tdd_suite "Validation Module" "tests/unit/validation" "$TEST_TIMEOUT" "90"; then
        ((failed_suites++))
    fi

    # Authentication Module Tests
    if ! run_tdd_suite "Authentication Module" "tests/unit/auth" "$TEST_TIMEOUT" "90"; then
        ((failed_suites++))
    fi

    # Knowledge Module Tests
    if ! run_tdd_suite "Knowledge Module" "tests/unit/knowledge" "$TEST_TIMEOUT" "85"; then
        ((failed_suites++))
    fi

    # Smart Contracts Module Tests
    if ! run_tdd_suite "Smart Contracts Module" "tests/unit/smart-contracts" "$TEST_TIMEOUT" "95"; then
        ((failed_suites++))
    fi

    # Governance Module Tests
    if ! run_tdd_suite "Governance Module" "tests/unit/governance" "$TEST_TIMEOUT" "85"; then
        ((failed_suites++))
    fi

    # API Module Tests
    if ! run_tdd_suite "API Module" "tests/unit/api" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    # Frontend Module Tests
    if ! run_tdd_suite "Frontend Module" "tests/unit/frontend" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    # Backend Module Tests
    if ! run_tdd_suite "Backend Module" "tests/unit/backend" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    # Edge Case Tests
    if ! run_edge_case_tests; then
        ((failed_suites++))
    fi

    # Security Tests
    if ! run_security_tests; then
        ((failed_suites++))
    fi

    # Integration Tests
    print_section "INTEGRATION TESTS"

    if ! run_tdd_suite "Database Integration" "tests/integration/database-integration" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    if ! run_tdd_suite "Module Interactions" "tests/integration/module-interactions" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    if ! run_tdd_suite "Complete System Integration" "tests/integration/CompleteSystemIntegration" "$TEST_TIMEOUT" "80"; then
        ((failed_suites++))
    fi

    # E2E Tests
    print_section "END-TO-END TESTS"

    if ! run_tdd_suite "User Journeys" "tests/e2e/user-journeys" "$TEST_TIMEOUT" "70"; then
        ((failed_suites++))
    fi

    # Performance Tests
    print_section "PERFORMANCE TESTS"

    if ! run_performance_tests; then
        ((failed_suites++))
    fi

    # Load Tests
    print_section "LOAD TESTS"

    if ! run_load_tests; then
        ((failed_suites++))
    fi

    # Coverage Report
    print_section "COVERAGE ANALYSIS"

    if ! generate_coverage_report; then
        ((failed_suites++))
    fi

    # Final Results
    local overall_end_time=$(date +%s)

    if ! generate_final_report "$overall_start_time" "$overall_end_time"; then
        exit 1
    fi
}

# Run main function
main "$@"
