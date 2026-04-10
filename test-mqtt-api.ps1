# MQTT API Testing Script
# Run this in PowerShell or bash to test the MQTT API endpoints

# Test 1: Check MQTT Status
echo "Test 1: Check MQTT Status"
curl -X GET http://localhost:3000/mqtt/status | jq .
echo "`n---`n"

# Test 2: Publish Message
echo "Test 2: Publish Message to /test/topic"
curl -X POST http://localhost:3000/mqtt/publish `
  -H "Content-Type: application/json" `
  -d '{
    "topic": "/test/topic",
    "message": "Hello from API!",
    "qos": 1
  }' | jq .
echo "`n---`n"

# Test 3: Subscribe to Topic
echo "Test 3: Subscribe to Topic"
curl -X POST http://localhost:3000/mqtt/subscribe `
  -H "Content-Type: application/json" `
  -d '{
    "topic": "/api/test",
    "qos": 1
  }' | jq .
echo "`n---`n"

# Test 4: Subscribe to Multiple Topics
echo "Test 4: Subscribe to Multiple Topics"
curl -X POST http://localhost:3000/mqtt/subscribe-multiple `
  -H "Content-Type: application/json" `
  -d '{
    "topics": ["/sensor/temp", "/sensor/humidity", "/sensor/pressure"],
    "qos": 1
  }' | jq .
echo "`n---`n"

# Test 5: Get All Subscribed Topics
echo "Test 5: Get All Subscribed Topics"
curl -X GET http://localhost:3000/mqtt/topics | jq .
echo "`n---`n"

# Test 6: Publish JSON Data
echo "Test 6: Publish JSON Data"
curl -X POST http://localhost:3000/mqtt/publish `
  -H "Content-Type: application/json" `
  -d '{
    "topic": "/sensor/data",
    "message": "{\"temperature\": 25.5, \"humidity\": 65, \"timestamp\": \"2026-04-09T14:00:00Z\"}",
    "qos": 1
  }' | jq .
echo "`n---`n"

# Test 7: Unsubscribe from Topic
echo "Test 7: Unsubscribe from Topic"
curl -X POST http://localhost:3000/mqtt/unsubscribe `
  -H "Content-Type: application/json" `
  -d '{
    "topic": "/api/test"
  }' | jq .
echo "`n---`n"

echo "All tests completed!"
