#!/bin/bash

# Quick Test Script for AI Chatbot Subscription System
# Make sure PostgreSQL is running and the server is started before running this

BASE_URL="http://localhost:3000"

echo "=========================================="
echo "AI Chatbot Subscription System - Quick Test"
echo "=========================================="
echo ""

# Test 1: Health Check
echo "1. Testing Health Check..."
HEALTH=$(curl -s $BASE_URL/health)
echo "Response: $HEALTH"
echo ""

# Test 2: Create User
echo "2. Creating a test user..."
USER_RESPONSE=$(curl -s -X POST $BASE_URL/api/users \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "name": "Test User"}')
echo "Response: $USER_RESPONSE"
USER_ID=$(echo $USER_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*' | head -1)
echo "User ID: $USER_ID"
echo ""

if [ -z "$USER_ID" ]; then
  echo "ERROR: Could not create user. Make sure the server is running!"
  exit 1
fi

# Test 3: Send First Chat Message (Free Quota)
echo "3. Sending first chat message (using free quota)..."
MESSAGE1=$(curl -s -X POST $BASE_URL/api/chat/users/$USER_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"question": "What is artificial intelligence?"}')
echo "Response: $MESSAGE1"
echo ""

# Test 4: Send Second Chat Message
echo "4. Sending second chat message..."
MESSAGE2=$(curl -s -X POST $BASE_URL/api/chat/users/$USER_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"question": "How does machine learning work?"}')
echo "Response: $MESSAGE2"
echo ""

# Test 5: Send Third Chat Message
echo "5. Sending third chat message (last free message)..."
MESSAGE3=$(curl -s -X POST $BASE_URL/api/chat/users/$USER_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"question": "What is deep learning?"}')
echo "Response: $MESSAGE3"
echo ""

# Test 6: Try 4th Message (Should Fail - Quota Exceeded)
echo "6. Trying to send 4th message (should fail - quota exceeded)..."
MESSAGE4=$(curl -s -X POST $BASE_URL/api/chat/users/$USER_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"question": "What is a neural network?"}')
echo "Response: $MESSAGE4"
echo ""

# Test 7: Create Subscription
echo "7. Creating a Pro subscription bundle..."
SUB_RESPONSE=$(curl -s -X POST $BASE_URL/api/subscriptions/users/$USER_ID/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"tier": "Pro", "billingCycle": "monthly", "price": 29.99, "autoRenew": true}')
echo "Response: $SUB_RESPONSE"
BUNDLE_ID=$(echo $SUB_RESPONSE | grep -o '"id":[0-9]*' | grep -o '[0-9]*' | head -1)
echo "Bundle ID: $BUNDLE_ID"
echo ""

# Test 8: Send Message with Subscription
echo "8. Sending message using subscription quota..."
MESSAGE5=$(curl -s -X POST $BASE_URL/api/chat/users/$USER_ID/messages \
  -H "Content-Type: application/json" \
  -d '{"question": "What is TypeScript?"}')
echo "Response: $MESSAGE5"
echo ""

# Test 9: Get Chat History
echo "9. Getting chat history..."
HISTORY=$(curl -s $BASE_URL/api/chat/users/$USER_ID/messages)
echo "Response: $HISTORY"
echo ""

# Test 10: Get Subscriptions
echo "10. Getting user subscriptions..."
SUBS=$(curl -s $BASE_URL/api/subscriptions/users/$USER_ID/subscriptions)
echo "Response: $SUBS"
echo ""

echo "=========================================="
echo "Quick Test Completed!"
echo "=========================================="
echo ""
echo "Summary:"
echo "- User ID: $USER_ID"
echo "- Bundle ID: $BUNDLE_ID"
echo "- All tests executed"
echo ""
echo "You can now test manually using the commands in TESTING_GUIDE.md"

