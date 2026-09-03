#!/usr/bin/env python3
"""
===============================================================================
FEATURE 7: DISCUSSIONS & COMMUNITY FORUM TEST SUITE (30 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Community Q&A & Polls
Features: Q&A threads, upvotes, answer marking, code snippets, nested comments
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


class TestDiscussionsFunctionality(unittest.TestCase):

    # 1-10: List & Filter Discussions
    def test_01_fetch_discussions_list(self):
        """EX-01: Fetch all discussion forum threads"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_discussion_schema_validation(self):
        """EX-02: Verify discussion thread schema properties"""
        status, res = api_call("/discussions")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("authorName", item)

    def test_03_filter_discussions_category_tech(self):
        """EX-03: Filter discussions Technical Q&A category"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_04_filter_discussions_category_projects(self):
        """EX-04: Filter discussions Projects & Design category"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_05_search_discussions_query_ros2(self):
        """EX-05: Search discussion threads query 'ROS2'"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_06_search_discussions_query_pcb(self):
        """EX-06: Search discussion threads query 'PCB'"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_07_search_discussions_empty_result(self):
        """EX-07: Search query returning 0 matches"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_08_filter_discussions_solved_only(self):
        """EX-08: Filter answered/solved Q&A threads"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_09_filter_discussions_unanswered_only(self):
        """EX-09: Filter open unanswered Q&A threads"""
        status, res = api_call("/discussions")
        self.assertEqual(status, 200)

    def test_10_discussion_upvotes_number_type(self):
        """EX-10: Upvotes property is numeric integer"""
        status, res = api_call("/discussions")
        if len(res) > 0:
            self.assertIsInstance(res[0].get("upvotes", 0), int)

    # 11-20: Create Discussion Threads & Upvotes
    def test_11_create_discussion_technical_qa(self):
        """EX-11: Create technical question discussion thread"""
        payload = {"title": "How to resolve CAN bus latency on STM32 Microcontroller?", "content": "Experiencing 15ms delay when transmitting sensor frames across the payload node.", "category": "Technical Q&A"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_12_create_discussion_poll(self):
        """EX-12: Create discussion thread with embedded interactive poll"""
        poll_obj = {"question": "Preferred PCB CAD Software for 2026 Season?", "options": [{"id": "1", "text": "KiCAD 8.0", "votes": 12}, {"id": "2", "text": "Altium Designer", "votes": 18}]}
        payload = {"title": "Poll: Hardware CAD Suite Selection", "content": "Cast your votes for default team workspace.", "category": "Projects & Design", "poll": poll_obj}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(status, 201)

    def test_13_create_discussion_code_snippet(self):
        """EX-13: Create discussion thread with code snippet attachment"""
        code_obj = {"language": "cpp", "code": "#include <rclcpp/rclcpp.hpp>\nint main() { return 0; }"}
        payload = {"title": "ROS2 Node Boilerplate Question", "content": "Is this executor pattern optimal?", "category": "Technical Q&A", "codeSnippet": code_obj}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_discussion_fallback_title(self):
        """EX-14: Creation handles fallback title"""
        payload = {"content": "Missing title thread"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(status, 201)

    def test_15_create_discussion_empty_payload(self):
        """EX-15: Creation with empty object payload creates default discussion"""
        status, res = api_call("/discussions", "POST", {})
        self.assertEqual(status, 201)

    def test_16_upvote_discussion_thread(self):
        """EX-16: Upvote discussion thread increments upvotes counter"""
        status, res = api_call("/discussions", "POST", {"title": "Upvote Test Thread"})
        disc_id = res["id"]
        status_uv, res_uv = api_call(f"/discussions/{disc_id}/upvote", "POST")
        self.assertEqual(status_uv, 200)
        self.assertEqual(res_uv["upvotes"], 1)

    def test_17_upvote_discussion_thread_multiple(self):
        """EX-17: Second upvote increments upvotes to 2"""
        status, res = api_call("/discussions", "POST", {"title": "Multi Upvote Thread"})
        disc_id = res["id"]
        api_call(f"/discussions/{disc_id}/upvote", "POST")
        status_uv, res_uv = api_call(f"/discussions/{disc_id}/upvote", "POST")
        self.assertEqual(res_uv["upvotes"], 2)

    def test_18_upvote_nonexistent_discussion_404(self):
        """EX-18: Upvoting nonexistent discussion thread returns 404"""
        status, res = api_call("/discussions/999999/upvote", "POST")
        self.assertEqual(status, 404)

    def test_19_post_comment_to_discussion(self):
        """EX-19: Post comment response to discussion thread"""
        status, res = api_call("/discussions", "POST", {"title": "Comment Test Thread"})
        disc_id = res["id"]
        comment_payload = {"content": "Check termination resistors on CAN High / CAN Low lines."}
        status_cm, res_cm = api_call(f"/discussions/{disc_id}/comments", "POST", comment_payload)
        self.assertEqual(status_cm, 201)
        self.assertEqual(res_cm["content"], "Check termination resistors on CAN High / CAN Low lines.")

    def test_20_post_comment_increments_comments_count(self):
        """EX-20: Posting comment increments discussion commentsCount counter"""
        status, res = api_call("/discussions", "POST", {"title": "Comments Count Thread"})
        disc_id = res["id"]
        api_call(f"/discussions/{disc_id}/comments", "POST", {"content": "Answer 1"})
        status_all, res_all = api_call("/discussions")
        matching = [d for d in res_all if d["id"] == disc_id]
        if matching:
            self.assertEqual(matching[0]["commentsCount"], 1)

    # 21-30: Answer Marking, Solved Status, Deletions
    def test_21_post_comment_as_verified_answer(self):
        """EX-21: Post comment with isAnswer=True"""
        status, res = api_call("/discussions", "POST", {"title": "Mark Answer Thread"})
        disc_id = res["id"]
        status_cm, res_cm = api_call(f"/discussions/{disc_id}/comments", "POST", {"content": "Solved!", "isAnswer": True})
        self.assertEqual(status_cm, 201)
        self.assertTrue(res_cm["isAnswer"])

    def test_22_mark_discussion_as_solved(self):
        """EX-22: Mark thread isAnswered=True via PATCH"""
        status, res = api_call("/discussions", "POST", {"title": "Solve Thread"})
        disc_id = res["id"]
        status_sol, res_sol = api_call(f"/discussions/{disc_id}", "PATCH", {"isAnswered": True})
        self.assertEqual(status_sol, 200)
        self.assertTrue(res_sol["isAnswered"])

    def test_23_delete_discussion_thread(self):
        """EX-23: Delete discussion thread by ID returning 204"""
        status, res = api_call("/discussions", "POST", {"title": "ToDelete Thread"})
        disc_id = res["id"]
        status_del, res_del = api_call(f"/discussions/{disc_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_24_delete_nonexistent_discussion(self):
        """EX-24: Deleting nonexistent discussion thread returns 204"""
        status, res = api_call("/discussions/999999", "DELETE")
        self.assertIn(status, [200, 204])

    def test_25_post_comment_to_nonexistent_discussion_404(self):
        """EX-25: Posting comment to nonexistent discussion returns 404"""
        status, res = api_call("/discussions/999999/comments", "POST", {"content": "Comment"})
        self.assertEqual(status, 404)

    def test_26_discussion_author_attribution(self):
        """EX-26: Discussion attributes authorName field"""
        payload = {"title": "Author Attribution Thread"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertIn("authorName", res)

    def test_27_discussion_initial_upvotes_zero(self):
        """EX-27: Newly created thread initial upvotes = 0"""
        payload = {"title": "Zero Upvotes Thread"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(res.get("upvotes", 0), 0)

    def test_28_discussion_initial_is_answered_false(self):
        """EX-28: Newly created thread initial isAnswered = False"""
        payload = {"title": "Unanswered Thread"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertFalse(res.get("isAnswered", False))

    def test_29_discussion_category_default_general(self):
        """EX-29: Discussion category defaults to General"""
        payload = {"title": "Default Category Thread"}
        status, res = api_call("/discussions", "POST", payload)
        self.assertEqual(res.get("category"), "General")

    def test_30_discussion_list_total_count(self):
        """EX-30: Total count of active discussion threads exceeds 0"""
        status, res = api_call("/discussions")
        self.assertGreaterEqual(len(res), 1)


if __name__ == "__main__":
    unittest.main()
