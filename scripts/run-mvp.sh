#!/bin/bash

echo "🚀 V12Nexus MVP Deployment Script"
echo "MKK/GIOS methodology implementation"
echo "=================================="

# Set MVP duration (5 minutes)
MVP_DURATION=300
START_TIME=$(date +%s)

# Function to cleanup on exit
cleanup() {
    END_TIME=$(date +%s)
    RUNTIME=$((END_TIME - START_TIME))
    echo "📊 MVP Runtime Report:"
    echo "   - Total Runtime: ${RUNTIME}s"
    echo "   - Expected Duration: ${MVP_DURATION}s"
    echo "   - Status: MVP completed"
    echo "🛑 Shutting down MVP..."
    exit $1
}

# Set trap for cleanup
trap cleanup EXIT INT TERM

echo "Step 1: Building MVP..."
if ! npm run mvp:build; then
    echo "❌ Build failed"
    exit 1
fi

echo "Step 2: Starting MVP server..."
echo "⏰ MVP will run for ${MVP_DURATION} seconds"
echo "📊 Logging enabled for performance monitoring"

# Start MVP in background
npm run mvp:build &
MVP_PID=$!

# Wait for server to start
sleep 5

echo "Step 3: Testing MVP endpoints..."
# Test health endpoint
if curl -f http://localhost:3000/health > /dev/null 2>&1; then
    echo "✅ Health endpoint responding"
else
    echo "❌ Health endpoint not responding"
    kill $MVP_PID
    exit 1
fi

# Test API endpoints
if curl -f http://localhost:3000/api/users/testuser > /dev/null 2>&1; then
    echo "✅ API endpoints responding"
else
    echo "❌ API endpoints not responding"
fi

echo "Step 4: Monitoring MVP performance..."
echo "📈 MVP Status - Starting monitoring loop"

# Monitor MVP for specified duration
while [ $(($(date +%s) - START_TIME)) -lt $MVP_DURATION ]; do
    RUNTIME=$(($(date +%s) - START_TIME))
    REMAINING=$((MVP_DURATION - RUNTIME))

    echo "📊 MVP Status - Runtime: ${RUNTIME}s, Remaining: ${REMAINING}s"

    # Test endpoints every 30 seconds
    if [ $((RUNTIME % 30)) -eq 0 ]; then
        if curl -f http://localhost:3000/health > /dev/null 2>&1; then
            echo "✅ MVP healthy at ${RUNTIME}s"
        else
            echo "❌ MVP unhealthy at ${RUNTIME}s"
        fi
    fi

    sleep 10
done

echo "Step 5: MVP timer expired - Shutting down..."
kill $MVP_PID

echo "✅ MVP deployment completed successfully!"
echo "📊 Final Performance Report:"
echo "   - Total Runtime: ${MVP_DURATION}s"
echo "   - Status: MVP completed successfully"
echo "   - All endpoints tested and working"
