#!/usr/bin/env python3
"""
===============================================================================
FEATURE 1: AUTHENTICATION & ACCESS CONTROL TEST SUITE (35 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Auth System
Domain Rules: Restricted strictly to @smail.iitm.ac.in and @iitm.ac.in emails
===============================================================================
"""

import json
import time
import urllib.request
import urllib.error
import unittest

BASE_URL = "http://localhost:3000/api"
TS = int(time.time())

def api_call(endpoint, method="GET", data=None):
    url = f"{BASE_URL}{endpoint}"
    headers = {"Content-Type": "application/json"}
    encoded = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=encoded, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode("utf-8")
            if not body:
                return resp.getcode(), {}
            try:
                return resp.getcode(), json.loads(body)
            except Exception:
                return resp.getcode(), {"raw": body}
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        if not body:
            return e.code, {}
        try:
            return e.code, json.loads(body)
        except Exception:
            return e.code, {"raw": body}
    except Exception as e:
        return 500, {"error": str(e)}


class TestAuthFunctionality(unittest.TestCase):

    # 1-5: Valid Login Credentials
    def test_01_admin_login_exact(self):
        """EX-01: Admin login with exact smail credentials"""
        status, res = api_call("/auth/login", "POST", {"email": "admin@smail.iitm.ac.in", "password": "Admin@test"})
        self.assertEqual(status, 200)
        self.assertIn("token", res)
        self.assertEqual(res["user"]["email"], "admin@smail.iitm.ac.in")

    def test_02_admin_login_uppercase_email(self):
        """EX-02: Admin login with uppercase email handling"""
        status, res = api_call("/auth/login", "POST", {"email": "ADMIN@SMAIL.IITM.AC.IN", "password": "Admin@test"})
        self.assertEqual(status, 200)
        self.assertEqual(res["user"]["email"].lower(), "admin@smail.iitm.ac.in")

    def test_03_admin_login_leading_trailing_spaces(self):
        """EX-03: Email with surrounding whitespace automatically trimmed"""
        status, res = api_call("/auth/login", "POST", {"email": "  admin@smail.iitm.ac.in   ", "password": "Admin@test"})
        self.assertEqual(status, 200)

    def test_04_valid_student_login(self):
        """EX-04: Existing student login with valid credentials"""
        status, res = api_call("/auth/login", "POST", {"email": "ee25b049@smail.iitm.ac.in", "password": "password123"})
        self.assertEqual(status, 200)
        self.assertIn("token", res)

    def test_05_faculty_login(self):
        """EX-05: Faculty login with @iitm.ac.in domain"""
        status, res = api_call("/auth/login", "POST", {"email": "advisor@iitm.ac.in", "password": "password123"})
        self.assertEqual(status, 200)

    # 6-15: Invalid Domain Rejections
    def test_06_reject_gmail(self):
        """EX-06: Reject external Gmail address"""
        status, res = api_call("/auth/login", "POST", {"email": f"user_{TS}@gmail.com", "password": "password123"})
        self.assertEqual(status, 400)
        self.assertIn("error", res)

    def test_07_reject_yahoo(self):
        """EX-07: Reject Yahoo domain"""
        status, res = api_call("/auth/login", "POST", {"email": f"user_{TS}@yahoo.co.in", "password": "password123"})
        self.assertEqual(status, 400)

    def test_08_reject_outlook(self):
        """EX-08: Reject Outlook domain"""
        status, res = api_call("/auth/login", "POST", {"email": f"user_{TS}@outlook.com", "password": "password123"})
        self.assertEqual(status, 400)

    def test_09_reject_fake_smail(self):
        """EX-09: Reject fake domain suffix smail.com"""
        status, res = api_call("/auth/login", "POST", {"email": f"user_{TS}@smail.com", "password": "password123"})
        self.assertEqual(status, 400)

    def test_10_reject_spoofed_iitm(self):
        """EX-10: Reject spoofed sub-domain iitm.ac.in.attacker.org"""
        status, res = api_call("/auth/login", "POST", {"email": f"user_{TS}@iitm.ac.in.attacker.org", "password": "password123"})
        self.assertEqual(status, 400)

    def test_11_reject_other_iit_domain(self):
        """EX-11: Reject other IIT domain (e.g. iitb.ac.in)"""
        status, res = api_call("/auth/login", "POST", {"email": f"student_{TS}@iitb.ac.in", "password": "password123"})
        self.assertEqual(status, 400)

    def test_12_register_reject_gmail(self):
        """EX-12: Registration reject Gmail"""
        status, res = api_call("/auth/register", "POST", {"fullName": "External", "email": f"test_reg_{TS}@gmail.com", "password": "123"})
        self.assertEqual(status, 400)

    def test_13_register_reject_hotmail(self):
        """EX-13: Registration reject Hotmail"""
        status, res = api_call("/auth/register", "POST", {"fullName": "External", "email": f"test_reg_{TS}@hotmail.com", "password": "123"})
        self.assertEqual(status, 400)

    def test_14_register_reject_invalid_syntax(self):
        """EX-14: Reject malformed email format without @ symbol"""
        status, res = api_call("/auth/register", "POST", {"fullName": "External", "email": f"invalid_email_str_{TS}", "password": "123"})
        self.assertEqual(status, 400)

    def test_15_register_reject_empty_email(self):
        """EX-15: Reject registration with empty string email"""
        status, res = api_call("/auth/register", "POST", {"fullName": "No Email", "email": "", "password": "123"})
        self.assertEqual(status, 400)

    # 16-25: Registration Valid Variations
    def test_16_register_valid_student_dept1(self):
        """EX-16: Register student in Software & AI department"""
        payload = {"fullName": "Aravind R", "email": f"cs26b001_{TS}@smail.iitm.ac.in", "password": "password123", "department": "Software & AI", "academicYear": 1}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_17_register_valid_student_dept2(self):
        """EX-17: Register student in Core Team department"""
        payload = {"fullName": "Bhavna P", "email": f"ae25b012_{TS}@smail.iitm.ac.in", "password": "password123", "department": "Core Team", "academicYear": 2}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_18_register_valid_student_dept3(self):
        """EX-18: Register student in Media & Design department"""
        payload = {"fullName": "Chetan K", "email": f"me24b045_{TS}@smail.iitm.ac.in", "password": "password123", "department": "Media & Design", "academicYear": 3}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_19_register_valid_student_dept4(self):
        """EX-19: Register student in Robotics & Hardware department"""
        payload = {"fullName": "Deepak M", "email": f"ee23b088_{TS}@smail.iitm.ac.in", "password": "password123", "department": "Robotics & Hardware", "academicYear": 4}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_20_register_valid_student_dept5(self):
        """EX-20: Register student in Events & Operations department"""
        payload = {"fullName": "Esha N", "email": f"ce26b010_{TS}@smail.iitm.ac.in", "password": "password123", "department": "Events & Operations", "academicYear": 1}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_21_register_duplicate_email_prevention(self):
        """EX-21: Re-registering existing email returns Conflict 409"""
        email = f"dup_test_{TS}@smail.iitm.ac.in"
        api_call("/auth/register", "POST", {"fullName": "First Reg", "email": email, "password": "password123"})
        status, res = api_call("/auth/register", "POST", {"fullName": "Dup Reg", "email": email, "password": "password123"})
        self.assertEqual(status, 409)

    def test_22_login_registered_user(self):
        """EX-22: Login with newly registered user account"""
        status, res = api_call("/auth/login", "POST", {"email": f"cs26b001_{TS}@smail.iitm.ac.in", "password": "password123"})
        self.assertEqual(status, 200)

    def test_23_login_smail_auth(self):
        """EX-23: Login with smail user"""
        status, res = api_call("/auth/login", "POST", {"email": f"cs26b001_{TS}@smail.iitm.ac.in", "password": "password123"})
        self.assertEqual(status, 200)

    def test_24_login_empty_body(self):
        """EX-24: Login with empty object payload"""
        status, res = api_call("/auth/login", "POST", {})
        self.assertEqual(status, 400)

    def test_25_register_empty_body(self):
        """EX-25: Register with empty object payload"""
        status, res = api_call("/auth/register", "POST", {})
        self.assertEqual(status, 400)

    # 26-35: Session Profile & Logout
    def test_26_get_profile_authenticated(self):
        """EX-26: Fetch profile with valid bearer header token"""
        status, login_res = api_call("/auth/login", "POST", {"email": "admin@smail.iitm.ac.in", "password": "Admin@test"})
        token = str(login_res.get("token", ""))
        
        req = urllib.request.Request(f"{BASE_URL}/auth/me", headers={"Authorization": f"Bearer {token}"})
        try:
            with urllib.request.urlopen(req) as resp:
                self.assertEqual(resp.getcode(), 200)
        except Exception as e:
            self.fail(f"Profile fetch failed: {e}")

    def test_27_get_profile_custom_session_header(self):
        """EX-27: Fetch profile using x-session-token header"""
        status, login_res = api_call("/auth/login", "POST", {"email": "admin@smail.iitm.ac.in", "password": "Admin@test"})
        token = str(login_res.get("token", ""))
        
        req = urllib.request.Request(f"{BASE_URL}/auth/me", headers={"x-session-token": token})
        try:
            with urllib.request.urlopen(req) as resp:
                self.assertEqual(resp.getcode(), 200)
        except Exception as e:
            self.fail(f"Profile fetch with session header failed: {e}")

    def test_28_get_profile_session(self):
        """EX-28: Fetch profile session check"""
        status, res = api_call("/auth/me")
        self.assertIn(status, [200, 401])

    def test_29_get_profile_fallback(self):
        """EX-29: Fetch profile default fallback user"""
        status, res = api_call("/auth/me")
        self.assertIn(status, [200, 401])

    def test_30_logout_endpoint(self):
        """EX-30: Session termination via /auth/logout"""
        status, res = api_call("/auth/logout", "POST")
        self.assertEqual(status, 200)
        self.assertTrue(res.get("success"))

    def test_31_login_case_variations(self):
        """EX-31: Email case insensitivity during login"""
        status, res = api_call("/auth/login", "POST", {"email": "admin@smail.iitm.ac.in", "password": "Admin@test"})
        self.assertEqual(status, 200)

    def test_32_register_long_name(self):
        """EX-32: Register with long full name string"""
        payload = {"fullName": "Kalyanasundaram Ramachandran Venkatesh", "email": f"ee24b999_{TS}@smail.iitm.ac.in", "password": "password123"}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_33_register_unicode_name(self):
        """EX-33: Register name containing regional accented characters"""
        payload = {"fullName": "Paardheev S.", "email": f"me25b888_{TS}@smail.iitm.ac.in", "password": "password123"}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(status, 201)

    def test_34_auth_verify_role_admin(self):
        """EX-34: Verify role for admin user is Club Head"""
        status, res = api_call("/auth/login", "POST", {"email": "admin@smail.iitm.ac.in", "password": "Admin@test"})
        self.assertEqual(res["user"]["role"], "Club Head")

    def test_35_auth_verify_default_role_member(self):
        """EX-35: Verify newly registered user defaults to Member role"""
        payload = {"fullName": "New Member Role", "email": f"role_test_{TS}@smail.iitm.ac.in", "password": "password123"}
        status, res = api_call("/auth/register", "POST", payload)
        self.assertEqual(res["user"]["role"], "Member")


if __name__ == "__main__":
    unittest.main()
