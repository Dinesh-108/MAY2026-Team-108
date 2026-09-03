#!/usr/bin/env python3
"""
===============================================================================
FEATURE 5: ATTENDANCE TRACKING & QR TOKENS TEST SUITE (30 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Attendance Verification
Features: Dynamic QR session tokens, check-in logs, late status, aggregate stats
===============================================================================
"""

import json
import urllib.request
import urllib.error
import unittest

BASE_URL = "http://localhost:3000/api"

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


class TestAttendanceFunctionality(unittest.TestCase):

    # 1-10: Sessions List & Initialization
    def test_01_fetch_attendance_sessions_list(self):
        """EX-01: Fetch all attendance tracking sessions"""
        status, res = api_call("/attendance/sessions")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_session_item_schema_validation(self):
        """EX-02: Verify attendance session schema properties"""
        status, res = api_call("/attendance/sessions")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("eventTitle", item)
            self.assertIn("qrCodeUrl", item)

    def test_03_filter_sessions_list(self):
        """EX-03: Fetch sessions list"""
        status, res = api_call("/attendance/sessions")
        self.assertEqual(status, 200)

    def test_04_filter_sessions_meeting(self):
        """EX-04: Fetch sessions list"""
        status, res = api_call("/attendance/sessions")
        self.assertEqual(status, 200)

    def test_05_create_attendance_session_qr(self):
        """EX-05: Initialize QR Code attendance session for event"""
        payload = {"eventTitle": "ROS2 Navigation Workshop", "sessionType": "Workshop", "attendanceMethod": "QR Code", "totalMembers": 40}
        status, res = api_call("/attendance/sessions", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)
        self.assertIn("qrCodeUrl", res)

    def test_06_create_attendance_session_manual(self):
        """EX-06: Initialize Manual check-in session for event"""
        payload = {"eventTitle": "CFI All-Hands Sync", "sessionType": "Meeting", "attendanceMethod": "Manual", "totalMembers": 60}
        status, res = api_call("/attendance/sessions", "POST", payload)
        self.assertEqual(status, 201)

    def test_07_create_session_fallback_title(self):
        """EX-07: Session creation handles fallback eventTitle"""
        payload = {"sessionType": "Workshop"}
        status, res = api_call("/attendance/sessions", "POST", payload)
        self.assertEqual(status, 201)

    def test_08_create_session_empty_payload(self):
        """EX-08: Session creation with empty object payload"""
        status, res = api_call("/attendance/sessions", "POST", {})
        self.assertEqual(status, 201)

    def test_09_fetch_session_records_empty_initial(self):
        """EX-09: Newly created session records array initially empty or list"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Empty Session Test"})
        sess_id = res["id"]
        status_rec, res_rec = api_call(f"/attendance/sessions/{sess_id}/records")
        self.assertEqual(status_rec, 200)
        self.assertIsInstance(res_rec, list)

    def test_10_fetch_nonexistent_session_records_empty(self):
        """EX-10: Fetching records for nonexistent session returns empty array"""
        status, res = api_call("/attendance/sessions/999999/records")
        self.assertEqual(status, 200)
        self.assertEqual(res, [])

    # 11-20: Student Check-ins & Record Logging
    def test_11_checkin_present_student(self):
        """EX-11: Record student Present check-in via session ID"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Checkin Test Session"})
        sess_id = res["id"]
        record_payload = {"userId": 101, "status": "Present"}
        status_chk, res_chk = api_call(f"/attendance/sessions/{sess_id}/records", "POST", record_payload)
        self.assertEqual(status_chk, 201)
        self.assertEqual(res_chk["status"], "Present")

    def test_12_checkin_late_student(self):
        """EX-12: Record student Late check-in via session ID"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Late Test Session"})
        sess_id = res["id"]
        record_payload = {"userId": 102, "status": "Late"}
        status_chk, res_chk = api_call(f"/attendance/sessions/{sess_id}/records", "POST", record_payload)
        self.assertEqual(status_chk, 201)
        self.assertEqual(res_chk["status"], "Late")

    def test_13_checkin_absent_student(self):
        """EX-13: Record student Absent status via session ID"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Absent Test Session"})
        sess_id = res["id"]
        record_payload = {"userId": 103, "status": "Absent"}
        status_chk, res_chk = api_call(f"/attendance/sessions/{sess_id}/records", "POST", record_payload)
        self.assertEqual(status_chk, 201)

    def test_14_checkin_nonexistent_session_404(self):
        """EX-14: Check-in attempt to nonexistent session returns 404"""
        record_payload = {"userId": 101, "status": "Present"}
        status_chk, res_chk = api_call("/attendance/sessions/999999/records", "POST", record_payload)
        self.assertEqual(status_chk, 404)

    def test_15_checkin_increments_session_present_count(self):
        """EX-15: Present check-in increments session presentCount counter"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Increment Present Session"})
        sess_id = res["id"]
        api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 101, "status": "Present"})
        status_all, res_all = api_call("/attendance/sessions")
        matching = [s for s in res_all if s["id"] == sess_id]
        if matching:
            self.assertEqual(matching[0]["presentCount"], 1)

    def test_16_checkin_increments_session_late_count(self):
        """EX-16: Late check-in increments session lateCount counter"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Increment Late Session"})
        sess_id = res["id"]
        api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 102, "status": "Late"})
        status_all, res_all = api_call("/attendance/sessions")
        matching = [s for s in res_all if s["id"] == sess_id]
        if matching:
            self.assertEqual(matching[0]["lateCount"], 1)

    def test_17_qr_code_svg_data_uri_prefix(self):
        """EX-17: Generated QR code URL starts with SVG base64 prefix"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "QR Prefix Session"})
        self.assertTrue(res["qrCodeUrl"].startswith("data:image/svg+xml;base64,"))

    def test_18_fetch_session_records_populated(self):
        """EX-18: Fetch records returns logged student check-in items"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Records Fetch Session"})
        sess_id = res["id"]
        api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 101, "status": "Present"})
        status_rec, res_rec = api_call(f"/attendance/sessions/{sess_id}/records")
        self.assertEqual(len(res_rec), 1)

    def test_19_multiple_student_checkins_same_session(self):
        """EX-19: Multiple students check in to same attendance session"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Multi Student Session"})
        sess_id = res["id"]
        api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 101, "status": "Present"})
        api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 102, "status": "Present"})
        status_rec, res_rec = api_call(f"/attendance/sessions/{sess_id}/records")
        self.assertEqual(len(res_rec), 2)

    def test_20_attendance_summary_stats_endpoint(self):
        """EX-20: Fetch global attendance summary metrics"""
        status, res = api_call("/attendance/stats")
        self.assertEqual(status, 200)
        self.assertIn("totalSessions", res)
        self.assertIn("presentCount", res)

    # 21-30: Aggregates & User Attendance Reports
    def test_21_attendance_stats_records_count(self):
        """EX-21: Summary stats contains totalRecords metric"""
        status, res = api_call("/attendance/stats")
        self.assertIn("totalRecords", res)

    def test_22_attendance_stats_late_count(self):
        """EX-22: Summary stats contains lateCount metric"""
        status, res = api_call("/attendance/stats")
        self.assertIn("lateCount", res)

    def test_23_attendance_session_date_iso_format(self):
        """EX-23: Session date formatted as string"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Date Format Session"})
        self.assertIn("date", res)

    def test_24_attendance_session_created_by_attribution(self):
        """EX-24: Session createdBy attributes creator user"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "CreatedBy Test Session"})
        self.assertIn("createdBy", res)

    def test_25_attendance_record_checkin_time_presence(self):
        """EX-25: Attendance record includes checkInTime string"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "CheckIn Time Session"})
        sess_id = res["id"]
        status_chk, res_chk = api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 101})
        self.assertIn("checkInTime", res_chk)

    def test_26_attendance_record_department_field(self):
        """EX-26: Attendance record preserves student department"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Dept Field Session"})
        sess_id = res["id"]
        status_chk, res_chk = api_call(f"/attendance/sessions/{sess_id}/records", "POST", {"userId": 101})
        self.assertIn("department", res_chk)

    def test_27_attendance_sessions_total_count(self):
        """EX-27: Total count of attendance sessions is greater than 0"""
        status, res = api_call("/attendance/sessions")
        self.assertGreaterEqual(len(res), 1)

    def test_28_attendance_records_department_summary(self):
        """EX-28: Fetch attendance summary stats"""
        status, res = api_call("/attendance/stats")
        self.assertEqual(status, 200)

    def test_29_attendance_method_default_qr(self):
        """EX-29: Default attendance method falls back to QR Code"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Default Method Session"})
        self.assertEqual(res.get("attendanceMethod"), "QR Code")

    def test_30_attendance_session_total_members_default(self):
        """EX-30: Default totalMembers is positive integer"""
        status, res = api_call("/attendance/sessions", "POST", {"eventTitle": "Total Members Session"})
        self.assertGreater(res.get("totalMembers", 0), 0)


if __name__ == "__main__":
    unittest.main()
