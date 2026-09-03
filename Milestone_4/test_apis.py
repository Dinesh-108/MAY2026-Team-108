#!/usr/bin/env python3
"""
===============================================================================
VECTOR STACK IIT MADRAS API TEST SUITE (Pytest & Unittest Compatible)
Milestone 4 Deliverable - Automated API Integration & Unit Tests
===============================================================================
Target Server: http://localhost:3000/api
Run with pytest:  pytest Milestone_4/test_apis.py -v
Run standalone:  python3 Milestone_4/test_apis.py
===============================================================================
"""

import json
import time
import urllib.error
import urllib.request
import unittest

BASE_URL = "http://localhost:3000/api"


def make_request(endpoint, method="GET", data=None, headers=None):
    url = f"{BASE_URL}{endpoint}"
    if headers is None:
        headers = {}
    
    headers["Content-Type"] = "application/json"
    encoded_data = json.dumps(data).encode("utf-8") if data is not None else None

    req = urllib.request.Request(url, data=encoded_data, headers=headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as response:
            status_code = response.getcode()
            response_body = response.read().decode("utf-8")
            return status_code, json.loads(response_body) if response_body else {}
    except urllib.error.HTTPError as e:
        error_body = e.read().decode("utf-8")
        parsed_error = json.loads(error_body) if error_body else {}
        return e.code, parsed_error
    except Exception as e:
        return 500, {"error": str(e)}


class TestVectorStackAPIs(unittest.TestCase):

    def test_01_health_check(self):
        """TC-01: Health Check Endpoint"""
        status, body = make_request("/health")
        self.assertEqual(status, 200, f"Expected 200 OK, got {status}")
        self.assertEqual(body.get("status"), "ok")
        self.assertIn("timestamp", body)

    def test_02_login_valid_admin(self):
        """TC-02: Valid Admin Login (@smail.iitm.ac.in)"""
        payload = {
            "email": "admin@smail.iitm.ac.in",
            "password": "Admin@test"
        }
        status, body = make_request("/auth/login", method="POST", data=payload)
        self.assertEqual(status, 200)
        self.assertIn("token", body)
        self.assertIn("user", body)
        self.assertEqual(body["user"]["email"], "admin@smail.iitm.ac.in")

    def test_03_login_invalid_domain_rejected(self):
        """TC-03: Rejection of non-smail email domain"""
        payload = {
            "email": "student@gmail.com",
            "password": "Password123"
        }
        status, body = make_request("/auth/login", method="POST", data=payload)
        self.assertEqual(status, 400)
        self.assertIn("error", body)
        self.assertIn("smail.iitm.ac.in", body["error"])

    def test_04_login_empty_body(self):
        """TC-04: Rejection of empty payload"""
        payload = {}
        status, body = make_request("/auth/login", method="POST", data=payload)
        self.assertEqual(status, 400)
        self.assertIn("error", body)

    def test_05_register_valid_smail_student(self):
        """TC-05: Student self-registration with valid smail domain"""
        unique_email = f"test_{int(time.time())}@smail.iitm.ac.in"
        payload = {
            "fullName": "Paardheev Student",
            "email": unique_email,
            "password": "password123",
            "department": "Software & AI",
            "academicYear": 2
        }
        status, body = make_request("/auth/register", method="POST", data=payload)
        self.assertEqual(status, 201)
        self.assertIn("token", body)
        self.assertIn("user", body)
        self.assertEqual(body["user"]["email"], unique_email)

    def test_06_register_non_smail_domain_rejected(self):
        """TC-06: Registration attempt with generic non-IITM email"""
        payload = {
            "fullName": "External Applicant",
            "email": "applicant@yahoo.com",
            "password": "password123"
        }
        status, body = make_request("/auth/register", method="POST", data=payload)
        self.assertEqual(status, 400)
        self.assertIn("error", body)

    def test_07_list_announcements(self):
        """TC-07: Fetch announcements feed"""
        status, body = make_request("/announcements")
        self.assertEqual(status, 200)
        self.assertIsInstance(body, list)

    def test_08_create_announcement(self):
        """TC-08: Create a broadcast announcement"""
        payload = {
            "title": "Milestone 4 Verification Review",
            "content": "All club heads must verify API compatibility before submission.",
            "priority": "High",
            "targetChannels": ["Core Team", "Software & AI"]
        }
        status, body = make_request("/announcements", method="POST", data=payload)
        self.assertEqual(status, 201)
        self.assertEqual(body.get("title"), "Milestone 4 Verification Review")

    def test_09_create_event(self):
        """TC-09: Create workshop event"""
        payload = {
            "title": "Pytest API Automation Masterclass",
            "date": "2026-08-20",
            "time": "17:00",
            "location": "CFI Conference Hall 2",
            "category": "Workshop"
        }
        status, body = make_request("/events", method="POST", data=payload)
        self.assertEqual(status, 201)
        self.assertEqual(body.get("title"), "Pytest API Automation Masterclass")

    def test_10_create_task(self):
        """TC-10: Assign task with auto-generated checkpoints"""
        payload = {
            "title": "Finalize Milestone 4 Documentation",
            "assigneeName": "Paardheev",
            "deadline": "2026-08-25",
            "priority": "High"
        }
        status, body = make_request("/tasks", method="POST", data=payload)
        self.assertEqual(status, 201)
        self.assertIn("id", body)

    def test_11_generate_attendance_qr_session(self):
        """TC-11: Generate QR token attendance session"""
        payload = {
            "eventTitle": "CFI All-Hands Sync Meeting",
            "sessionType": "Meeting"
        }
        status, body = make_request("/attendance/sessions", method="POST", data=payload)
        self.assertEqual(status, 201)
        self.assertIn("id", body)


# Pytest functional functions for direct pytest discovery
def test_pytest_health():
    status, body = make_request("/health")
    assert status == 200
    assert body.get("status") == "ok"

def test_pytest_login_domain_check():
    status, body = make_request("/auth/login", method="POST", data={
        "email": "invalid@hotmail.com", "password": "123"
    })
    assert status == 400
    assert "error" in body


if __name__ == "__main__":
    print("=" * 70)
    print(" Executing Vector Stack Pytest & Unittest Suite against http://localhost:3000/api")
    print("=" * 70)
    unittest.main()
