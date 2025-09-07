#!/usr/bin/env bash
BASE="http://localhost:3000"

echo "Create college..."
COLLEGE=$(curl -s -X POST $BASE/colleges -H "Content-Type: application/json" -d '{"name":"Test College"}')
echo "$COLLEGE"
COLLEGE_ID=$(echo $COLLEGE | jq -r '.id' 2>/dev/null || echo $COLLEGE | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

echo "Create students..."
S1=$(curl -s -X POST $BASE/students -H "Content-Type: application/json" -d "{\"college_id\":\"$COLLEGE_ID\",\"name\":\"Alice\",\"email\":\"alice@example.com\"}")
S2=$(curl -s -X POST $BASE/students -H "Content-Type: application/json" -d "{\"college_id\":\"$COLLEGE_ID\",\"name\":\"Bob\",\"email\":\"bob@example.com\"}")
echo "$S1"
echo "$S2"
ST1=$(echo $S1 | jq -r '.id' 2>/dev/null || echo $S1 | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
ST2=$(echo $S2 | jq -r '.id' 2>/dev/null || echo $S2 | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

echo "Create event..."
EV=$(curl -s -X POST $BASE/events -H "Content-Type: application/json" -d "{\"college_id\":\"$COLLEGE_ID\",\"title\":\"ML Workshop\",\"event_type\":\"Workshop\",\"event_date\":\"2025-09-10\",\"capacity\":50}")
echo "$EV"
EV_ID=$(echo $EV | jq -r '.id' 2>/dev/null || echo $EV | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

echo "Register students..."
R1=$(curl -s -X POST $BASE/register -H "Content-Type: application/json" -d "{\"event_id\":\"$EV_ID\",\"student_id\":\"$ST1\"}")
R2=$(curl -s -X POST $BASE/register -H "Content-Type: application/json" -d "{\"event_id\":\"$EV_ID\",\"student_id\":\"$ST2\"}")
echo "$R1"
echo "$R2"
REG1=$(echo $R1 | jq -r '.id' 2>/dev/null || echo $R1 | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')

echo "Mark attendance for first registration..."
curl -s -X POST $BASE/attendance -H "Content-Type: application/json" -d "{\"registration_id\":\"$REG1\",\"present\":true}" | jq || true

echo "Submit feedback for first registration..."
curl -s -X POST $BASE/feedback -H "Content-Type: application/json" -d "{\"registration_id\":\"$REG1\",\"rating\":5,\"comment\":\"Great!\"}" | jq || true

echo "Get event popularity..."
curl -s "$BASE/reports/event-popularity?college_id=$COLLEGE_ID" | jq || true

echo "Get student participation..."
curl -s "$BASE/reports/student-participation?college_id=$COLLEGE_ID" | jq || true

echo "Get top students..."
curl -s "$BASE/reports/top-students?college_id=$COLLEGE_ID" | jq || true
