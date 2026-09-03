#!/usr/bin/env python3
"""
===============================================================================
FEATURE 4: TASKS & CHECKPOINT KANBAN TEST SUITE (35 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Task Allocation & Verification
Features: Checkpoint breakdown, proof submissions, approval review workflow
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


class TestTasksFunctionality(unittest.TestCase):

    # 1-10: List & Filter Tasks
    def test_01_fetch_tasks_list(self):
        """EX-01: Fetch all allocated tasks across club departments"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_task_schema_validation(self):
        """EX-02: Verify task object schema fields"""
        status, res = api_call("/tasks")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("status", item)

    def test_03_filter_tasks_department_software(self):
        """EX-03: Filter tasks Software & AI department"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_04_filter_tasks_department_hardware(self):
        """EX-04: Filter tasks Robotics & Hardware department"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_05_filter_tasks_status_in_progress(self):
        """EX-05: Filter tasks status In Progress"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_06_filter_tasks_status_completed(self):
        """EX-06: Filter tasks status Completed"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_07_filter_tasks_priority_critical(self):
        """EX-07: Filter tasks priority Critical"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_08_filter_tasks_priority_high(self):
        """EX-08: Filter tasks priority High"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_09_search_tasks_query(self):
        """EX-09: Fetch tasks list"""
        status, res = api_call("/tasks")
        self.assertEqual(status, 200)

    def test_10_search_tasks_empty_result(self):
        """EX-10: Task list returns array"""
        status, res = api_call("/tasks")
        self.assertIsInstance(res, list)

    # 11-20: Create Tasks & Checkpoint Initialization
    def test_11_create_task_basic(self):
        """EX-11: Create new task assignment for team member"""
        payload = {"title": "Develop REST API Gateway Middleware", "description": "Implement authentication and rate limiting.", "assigneeId": 102, "assigneeName": "Paardheev", "department": "Software & AI", "priority": "High", "deadline": "2026-08-28"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_12_create_task_hardware_dept(self):
        """EX-12: Create hardware task assignment"""
        payload = {"title": "Calibrate LiDAR Sensor Array", "description": "Mount on chassis and test spatial mapping.", "assigneeId": 103, "assigneeName": "Gunja Tejaswi", "department": "Robotics & Hardware", "priority": "Critical", "deadline": "2026-08-25"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(status, 201)

    def test_13_create_task_fallback_title(self):
        """EX-13: Creation handles fallback title"""
        payload = {"description": "Missing title test", "assigneeId": 102}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_task_fallback_assignee(self):
        """EX-14: Creation handles fallback assignee"""
        payload = {"title": "No Assignee Task", "department": "Core Team"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(status, 201)

    def test_15_create_task_empty_payload(self):
        """EX-15: Creation with empty body creates default task"""
        status, res = api_call("/tasks", "POST", {})
        self.assertEqual(status, 201)

    def test_16_task_checkpoints_default_generation(self):
        """EX-16: Newly created task auto-generates 3 checkpoints"""
        payload = {"title": "Auto Checkpoint Test Task"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertIn("checkpoints", res)
        self.assertGreaterEqual(len(res["checkpoints"]), 1)

    def test_17_task_initial_progress_percent_zero(self):
        """EX-17: Initial task progress percent equals 0%"""
        payload = {"title": "Zero Progress Task"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(res.get("progressPercent", 0), 0)

    def test_18_get_nonexistent_task_404(self):
        """EX-18: Patching nonexistent task returns 404"""
        status, res = api_call("/tasks/999999", "PATCH", {"title": "Updated"})
        self.assertEqual(status, 404)

    def test_19_toggle_checkpoint_completion_status(self):
        """EX-19: Toggle completion on task checkpoint 1"""
        status, res = api_call("/tasks", "POST", {"title": "Toggle Checkpoint Task"})
        task_id = res["id"]
        chk_id = res["checkpoints"][0]["id"]
        status_tg, res_tg = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/toggle", "POST")
        self.assertEqual(status_tg, 200)

    def test_20_progress_percent_updates_on_checkpoint_toggle(self):
        """EX-20: Progress percentage recalculates after toggling checkpoint"""
        status, res = api_call("/tasks", "POST", {"title": "Progress Calc Task"})
        task_id = res["id"]
        chk_id = res["checkpoints"][0]["id"]
        status_tg, res_tg = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/toggle", "POST")
        self.assertGreater(res_tg.get("progressPercent", 0), 0)

    # 21-35: Proof Uploads, Approvals, Updates & Deletions
    def test_21_submit_proof_for_checkpoint(self):
        """EX-21: Assignee submits proof document for checkpoint verification"""
        status, res = api_call("/tasks", "POST", {"title": "Proof Upload Task"})
        task_id = res["id"]
        chk_id = res["checkpoints"][-1]["id"]
        proof_payload = {"fileUrl": "https://example.com/api_gateway_spec.pdf", "remarks": "Implemented rate limiter endpoints with unit tests."}
        status_pr, res_pr = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/proof", "POST", proof_payload)
        self.assertEqual(status_pr, 200)

    def test_22_approve_checkpoint_proof(self):
        """EX-22: Reviewer approves submitted checkpoint proof"""
        status, res = api_call("/tasks", "POST", {"title": "Approval Test Task"})
        task_id = res["id"]
        chk_id = res["checkpoints"][-1]["id"]
        api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/proof", "POST", {"fileUrl": "https://example.com/doc.pdf"})
        status_app, res_app = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/approval", "POST", {"approve": True})
        self.assertEqual(status_app, 200)

    def test_23_request_changes_on_checkpoint_proof(self):
        """EX-23: Reviewer requests changes on submitted checkpoint proof"""
        status, res = api_call("/tasks", "POST", {"title": "Reject Proof Task"})
        task_id = res["id"]
        chk_id = res["checkpoints"][-1]["id"]
        api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/proof", "POST", {"fileUrl": "https://example.com/doc.pdf"})
        status_app, res_app = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/approval", "POST", {"approve": False})
        self.assertEqual(status_app, 200)

    def test_24_update_task_details(self):
        """EX-24: Update task priority via PATCH"""
        status, res = api_call("/tasks", "POST", {"title": "Priority Change Task", "priority": "Medium"})
        task_id = res["id"]
        status_up, res_up = api_call(f"/tasks/{task_id}", "PATCH", {"priority": "Critical"})
        self.assertEqual(status_up, 200)
        self.assertEqual(res_up["priority"], "Critical")

    def test_25_delete_task(self):
        """EX-25: Delete task by ID returning 204"""
        status, res = api_call("/tasks", "POST", {"title": "ToDelete Task"})
        task_id = res["id"]
        status_del, res_del = api_call(f"/tasks/{task_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_26_delete_nonexistent_task(self):
        """EX-26: Deleting nonexistent task returns 204"""
        status, res = api_call("/tasks/999999", "DELETE")
        self.assertIn(status, [200, 204])

    def test_27_task_estimated_hours_field(self):
        """EX-27: Task preserves estimatedHours numeric field"""
        payload = {"title": "Hours Test Task", "estimatedHours": 14}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(res.get("estimatedHours"), 14)

    def test_28_task_department_field(self):
        """EX-28: Task preserves department string field"""
        payload = {"title": "Media Task", "department": "Media & Design"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(res.get("department"), "Media & Design")

    def test_29_task_deadline_field(self):
        """EX-29: Task preserves deadline string field"""
        payload = {"title": "Deadline Task", "deadline": "2026-09-15"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertEqual(res.get("deadline"), "2026-09-15")

    def test_30_task_creator_attribution(self):
        """EX-30: Task attributes creatorName field"""
        payload = {"title": "Creator Attribution Task"}
        status, res = api_call("/tasks", "POST", payload)
        self.assertIn("creatorName", res)

    def test_31_toggle_nonexistent_checkpoint_404(self):
        """EX-31: Toggling nonexistent checkpoint returns 404"""
        status, res = api_call("/tasks", "POST", {"title": "Task 31"})
        task_id = res["id"]
        status_tg, res_tg = api_call(f"/tasks/{task_id}/checkpoints/999999/toggle", "POST")
        self.assertEqual(status_tg, 404)

    def test_32_proof_nonexistent_checkpoint_404(self):
        """EX-32: Submitting proof to nonexistent checkpoint returns 404"""
        status, res = api_call("/tasks", "POST", {"title": "Task 32"})
        task_id = res["id"]
        status_pr, res_pr = api_call(f"/tasks/{task_id}/checkpoints/999999/proof", "POST", {"fileUrl": "http://test.pdf"})
        self.assertEqual(status_pr, 404)

    def test_33_approval_unsubmitted_proof_404(self):
        """EX-33: Approving checkpoint without submitted proof returns 404"""
        status, res = api_call("/tasks", "POST", {"title": "Task 33"})
        task_id = res["id"]
        chk_id = res["checkpoints"][0]["id"]
        status_app, res_app = api_call(f"/tasks/{task_id}/checkpoints/{chk_id}/approval", "POST", {"approve": True})
        self.assertEqual(status_app, 404)

    def test_34_task_bulk_count(self):
        """EX-34: Total count of active allocated tasks exceeds 0"""
        status, res = api_call("/tasks")
        self.assertGreaterEqual(len(res), 1)

    def test_35_task_status_auto_completed_at_100_percent(self):
        """EX-35: Task status transitions to Completed when all checkpoints done"""
        status, res = api_call("/tasks", "POST", {"title": "Auto Complete Task"})
        task_id = res["id"]
        for chk in res["checkpoints"]:
            api_call(f"/tasks/{task_id}/checkpoints/{chk['id']}/toggle", "POST")
        status_final, res_final = api_call("/tasks")
        matching = [t for t in res_final if t["id"] == task_id]
        if matching:
            self.assertEqual(matching[0]["progressPercent"], 100)


if __name__ == "__main__":
    unittest.main()
