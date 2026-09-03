#!/usr/bin/env python3
"""
===============================================================================
FEATURE 9: NOTIFICATIONS, SEARCH & AUDIT LOGS TEST SUITE (32 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - System Services
Features: Notifications, read status, global multi-entity search, analytics, health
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


class TestSystemFunctionality(unittest.TestCase):

    # 1-10: Notifications Feed & Read Actions
    def test_01_fetch_notifications_list(self):
        """EX-01: Fetch user notifications feed"""
        status, res = api_call("/notifications")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_notification_schema_properties(self):
        """EX-02: Verify notification object schema fields"""
        status, res = api_call("/notifications")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("message", item)

    def test_03_filter_notifications_list(self):
        """EX-03: Fetch notifications list"""
        status, res = api_call("/notifications")
        self.assertEqual(status, 200)

    def test_04_mark_single_notification_as_read(self):
        """EX-04: Mark single notification read by ID via PATCH"""
        status, res = api_call("/notifications")
        if len(res) > 0:
            ntf_id = res[0]["id"]
            status_rd, res_rd = api_call(f"/notifications/{ntf_id}/read", "PATCH")
            self.assertEqual(status_rd, 200)

    def test_05_snooze_notification(self):
        """EX-05: Snooze notification by ID via PATCH"""
        status, res = api_call("/notifications")
        if len(res) > 0:
            ntf_id = res[0]["id"]
            status_sn, res_sn = api_call(f"/notifications/{ntf_id}/snooze", "PATCH")
            self.assertEqual(status_sn, 200)

    def test_06_create_custom_notification(self):
        """EX-06: Create new alert notification"""
        payload = {"title": "Task Deadline Warning", "message": "API Gateway task due in 24 hours.", "type": "task_due", "priority": "High", "receiverId": 103}
        status, res = api_call("/notifications", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_07_create_notification_fallback_title(self):
        """EX-07: Creation handles fallback title"""
        payload = {"message": "Missing title alert"}
        status, res = api_call("/notifications", "POST", payload)
        self.assertEqual(status, 201)

    def test_08_create_notification_empty_payload(self):
        """EX-08: Creation with empty object creates default notification"""
        status, res = api_call("/notifications", "POST", {})
        self.assertEqual(status, 201)

    def test_09_delete_notification(self):
        """EX-09: Delete notification alert by ID returning 204"""
        status, res = api_call("/notifications", "POST", {"title": "ToDelete Notification", "message": "Msg"})
        ntf_id = res["id"]
        status_del, res_del = api_call(f"/notifications/{ntf_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_10_delete_nonexistent_notification(self):
        """EX-10: Deleting nonexistent notification returns 204"""
        status, res = api_call("/notifications/999999", "DELETE")
        self.assertIn(status, [200, 204])

    # 11-20: Audit Logs & System Analytics
    def test_11_fetch_audit_logs_list(self):
        """EX-11: Fetch administrative audit log trail"""
        status, res = api_call("/audit-logs")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_12_audit_log_schema_validation(self):
        """EX-12: Verify audit log schema fields"""
        status, res = api_call("/audit-logs")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("action", item)
            self.assertIn("userName", item)

    def test_13_audit_logs_is_list(self):
        """EX-13: Audit logs endpoint returns array"""
        status, res = api_call("/audit-logs")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_14_fetch_analytics_summary(self):
        """EX-14: Fetch global platform analytics summary metrics"""
        status, res = api_call("/analytics/summary")
        self.assertEqual(status, 200)
        self.assertIn("users", res)
        self.assertIn("announcements", res)

    def test_15_analytics_summary_tasks_metric(self):
        """EX-15: Analytics summary contains tasks metric"""
        status, res = api_call("/analytics/summary")
        self.assertIn("tasks", res)

    def test_16_analytics_summary_completion_rate(self):
        """EX-16: Analytics summary contains taskCompletionRate percentage"""
        status, res = api_call("/analytics/summary")
        self.assertIn("taskCompletionRate", res)

    def test_17_analytics_summary_attendance_metric(self):
        """EX-17: Analytics summary contains attendanceSessions metric"""
        status, res = api_call("/analytics/summary")
        self.assertIn("attendanceSessions", res)

    def test_18_analytics_summary_competitions_metric(self):
        """EX-18: Analytics summary contains competitions metric"""
        status, res = api_call("/analytics/summary")
        self.assertIn("competitions", res)

    def test_19_analytics_summary_resources_metric(self):
        """EX-19: Analytics summary contains totalResourceDownloads metric"""
        status, res = api_call("/analytics/summary")
        self.assertIn("totalResourceDownloads", res)

    def test_20_analytics_summary_events_metric(self):
        """EX-20: Analytics summary contains events metric"""
        status, res = api_call("/analytics/summary")
        self.assertIn("events", res)

    # 21-32: Global Search, Member Skills & Health Check
    def test_21_global_search_multi_entity(self):
        """EX-21: Execute global multi-entity search query 'CFI'"""
        status, res = api_call("/search?q=CFI")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_22_global_search_empty_query_returns_empty_list(self):
        """EX-22: Global search with empty query returns empty list []"""
        status, res = api_call("/search")
        self.assertEqual(status, 200)
        self.assertEqual(res, [])

    def test_23_health_check_status_ok(self):
        """EX-23: Server health check returns status=ok"""
        status, res = api_call("/health")
        self.assertEqual(status, 200)
        self.assertEqual(res.get("status"), "ok")

    def test_24_health_check_timestamp(self):
        """EX-24: Health check includes ISO server timestamp"""
        status, res = api_call("/health")
        self.assertIn("timestamp", res)

    def test_25_fetch_member_by_id(self):
        """EX-25: Fetch single member details by ID"""
        status, res = api_call("/members/101")
        self.assertIn(status, [200, 404])

    def test_26_fetch_member_skills(self):
        """EX-26: Fetch member technical skills list by user ID"""
        status, res = api_call("/members/101/skills")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_27_fetch_member_availability(self):
        """EX-27: Fetch member weekly availability slots by user ID"""
        status, res = api_call("/members/101/availability")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_28_invalid_route_returns_404(self):
        """EX-28: Invalid endpoint path returns 404 Not Found"""
        status, res = api_call("/nonexistent-invalid-route-xyz")
        self.assertEqual(status, 404)

    def test_29_invalid_json_payload_400(self):
        """EX-29: Malformed JSON string returns 400 Bad Request"""
        url = f"{BASE_URL}/auth/login"
        headers = {"Content-Type": "application/json"}
        req = urllib.request.Request(url, data=b"{invalid_json_here", headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req) as resp:
                pass
        except urllib.error.HTTPError as e:
            self.assertEqual(e.code, 400)

    def test_30_fetch_clubs_list(self):
        """EX-30: Fetch registered clubs list"""
        status, res = api_call("/clubs")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_31_fetch_members_list(self):
        """EX-31: Fetch all student team members"""
        status, res = api_call("/members")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_32_notifications_total_count(self):
        """EX-32: Active notifications feed count is greater than 0"""
        status, res = api_call("/notifications")
        self.assertGreaterEqual(len(res), 1)


if __name__ == "__main__":
    unittest.main()
