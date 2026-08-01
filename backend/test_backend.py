import sys
import os
import json

from app import calculate_aits, app, get_db_connection

def test_aits_formula():
    print("--- Testing AITS Formula Calculations ---")
    test_cases = [
        (3, 3, 3, 10.0), # Max score
        (1, 1, 1, 1.0),  # Min score
        (3, 2, 3, 8.5),  # Brief section 2.2 example (Clarity=3, Authenticity=2, Actionability=3 -> 8.5)
        (2, 2, 2, 5.5),
        (1, 2, 1, 2.5),
    ]

    for c, a, act, expected in test_cases:
        result = calculate_aits(c, a, act)
        assert result == expected, f"Expected {expected} for ({c},{a},{act}), got {result}"
        print(f"PASS: Clarity={c}, Authenticity={a}, Actionability={act} -> Raw={c+a+act} -> AITS={result}")

def test_api_endpoints():
    print("\n--- Testing Flask API Endpoints with Test Client ---")
    client = app.test_client()

    # 1. Health check
    res = client.get('/api/health')
    assert res.status_code == 200
    print("PASS: /api/health -> 200 OK")

    # 2. Get messages
    res = client.get('/api/messages')
    assert res.status_code == 200
    msgs = json.loads(res.data)
    assert len(msgs) >= 10, f"Expected at least 10 messages, got {len(msgs)}"
    print(f"PASS: /api/messages -> 200 OK (returned {len(msgs)} messages)")

    # 3. Post a new message
    new_msg_payload = {
        "title": "Unit Test Message",
        "body": "Test message content for governance evaluation.",
        "department": "HR",
        "category": "Policy",
        "hop_tier": "Tier B",
        "ai_role": "AI-Assisted",
        "priority": "High"
    }
    res = client.post('/api/messages', json=new_msg_payload)
    assert res.status_code == 201
    created = json.loads(res.data)
    msg_id = created['message_id']
    print(f"PASS: /api/messages POST -> 201 Created (ID: {msg_id})")

    # 4. Submit rating
    rating_payload = {
        "message_id": msg_id,
        "clarity": 3,
        "authenticity": 3,
        "actionability": 3,
        "reactions": "Helpful,Clear"
    }
    res = client.post('/api/ratings', json=rating_payload)
    assert res.status_code == 201
    rat_res = json.loads(res.data)
    assert rat_res['aits_score'] == 10.0
    print(f"PASS: /api/ratings POST -> 201 Created (AITS: {rat_res['aits_score']})")

    # 5. Dashboard Stats
    res = client.get('/api/dashboard/stats')
    assert res.status_code == 200
    stats = json.loads(res.data)
    assert 'kpis' in stats
    assert 'aits_trend' in stats
    assert 'risk_alerts' in stats
    print(f"PASS: /api/dashboard/stats -> 200 OK (Overall AITS: {stats['kpis']['overall_aits']})")

    # 6. Flags list
    res = client.get('/api/flags')
    assert res.status_code == 200
    flags = json.loads(res.data)
    print(f"PASS: /api/flags -> 200 OK ({len(flags)} flagged messages found)")

    # 7. CSV Export
    res = client.get('/api/export/csv')
    assert res.status_code == 200
    assert 'text/csv' in res.content_type
    print("PASS: /api/export/csv -> 200 OK (CSV generated)")

if __name__ == '__main__':
    test_aits_formula()
    test_api_endpoints()
    print("\n=== ALL BACKEND & DATABASE TESTS PASSED! ===")
