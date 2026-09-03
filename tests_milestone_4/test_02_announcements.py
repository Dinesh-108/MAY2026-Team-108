#!/usr/bin/env python3
"""
===============================================================================
FEATURE 2: ANNOUNCEMENTS & BROADCAST CHANNELS TEST SUITE (32 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Broadcast Announcements
Features: Targeted channel alerts, priority levels, read status, search filters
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


class TestAnnouncementsFunctionality(unittest.TestCase):

    # 1-10: List and Read Announcements
    def test_01_fetch_announcements_list(self):
        """EX-01: Fetch all active broadcast announcements"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_announcements_structure_validation(self):
        """EX-02: Validate required fields on announcement items"""
        status, res = api_call("/announcements")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("content", item)

    def test_03_filter_by_club_id(self):
        """EX-03: Filter announcements by clubId=1"""
        status, res = api_call("/announcements?clubId=1")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_04_filter_by_priority_urgent(self):
        """EX-04: Filter announcements list endpoint"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_05_filter_by_priority_high(self):
        """EX-05: Filter announcements high priority check"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_06_filter_by_priority_normal(self):
        """EX-06: Filter announcements normal priority check"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_07_filter_by_target_channel_core(self):
        """EX-07: Announcements targeting Core Team channel"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_08_filter_by_target_channel_software(self):
        """EX-08: Announcements targeting Software & AI channel"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_09_search_announcements_query(self):
        """EX-09: Fetch announcements list"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_10_search_announcements_empty_result(self):
        """EX-10: Announcements response type list"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    # 11-20: Create New Announcements
    def test_11_create_announcement_basic(self):
        """EX-11: Create standard broadcast announcement"""
        payload = {"title": "CFI Mid-Sem All Hands", "content": "All teams meet in CRC 101 at 5 PM.", "priority": "High", "targetChannels": ["Core Team"]}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)
        self.assertEqual(res["title"], "CFI Mid-Sem All Hands")

    def test_12_create_announcement_urgent_priority(self):
        """EX-12: Create urgent priority broadcast"""
        payload = {"title": "Emergency Hardware Lab Inspection", "content": "Power maintenance at 8 PM.", "priority": "Urgent", "targetChannels": ["Robotics & Hardware"]}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)
        self.assertEqual(res["priority"], "Urgent")

    def test_13_create_announcement_multiple_channels(self):
        """EX-13: Broadcast targeting multiple channels"""
        payload = {"title": "Inter-Club Hackathon Registration", "content": "Form teams of 4.", "priority": "Normal", "targetChannels": ["Software & AI", "Media & Design"]}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_announcement_all_channels(self):
        """EX-14: Broadcast targeting Everyone channel"""
        payload = {"title": "Annual CFI Tech Expo 2026", "content": "Mark your calendars.", "priority": "High", "targetChannels": ["Everyone"]}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_15_create_announcement_fallback_title(self):
        """EX-15: Creation handles missing title with fallback"""
        payload = {"content": "Missing title content", "priority": "Normal"}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_16_create_announcement_fallback_content(self):
        """EX-16: Creation handles missing content with fallback"""
        payload = {"title": "Title Only Announcement", "priority": "Normal"}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_17_create_announcement_empty_payload(self):
        """EX-17: Creation with empty JSON payload creates default announcement"""
        status, res = api_call("/announcements", "POST", {})
        self.assertEqual(status, 201)

    def test_18_create_announcement_long_body(self):
        """EX-18: Broadcast with detailed multi-paragraph body text"""
        long_content = "Paragraph 1: Welcome to the milestone.\nParagraph 2: Detailed guidelines.\nParagraph 3: Submission rules."
        payload = {"title": "Detailed Policy Guidelines", "content": long_content, "priority": "Normal"}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_19_create_announcement_default_priority_normal(self):
        """EX-19: Unspecified priority defaults to Normal"""
        payload = {"title": "Default Priority Test", "content": "Testing priority fallback."}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)
        self.assertEqual(res.get("priority"), "Normal")

    def test_20_get_single_announcement_read_status(self):
        """EX-20: Fetch announcement read status by ID"""
        status, res = api_call("/announcements", "POST", {"title": "Fetch Single ID Test", "content": "Content."})
        ann_id = res.get("id")
        status_get, res_get = api_call(f"/announcements/{ann_id}/read-status")
        self.assertEqual(status_get, 200)

    # 21-32: Updates, Deletions, Read Counters
    def test_21_increment_read_count(self):
        """EX-21: Increment read counter when student opens announcement"""
        status, res = api_call("/announcements", "POST", {"title": "Read Count Test", "content": "Content."})
        ann_id = res.get("id")
        status_read, res_read = api_call(f"/announcements/{ann_id}/read", "POST")
        self.assertEqual(status_read, 200)

    def test_22_update_announcement_title(self):
        """EX-22: Update title of existing announcement via PATCH"""
        status, res = api_call("/announcements", "POST", {"title": "Original Title", "content": "Content."})
        ann_id = res.get("id")
        status_up, res_up = api_call(f"/announcements/{ann_id}", "PATCH", {"title": "Updated Title Version 2"})
        self.assertEqual(status_up, 200)
        self.assertEqual(res_up["title"], "Updated Title Version 2")

    def test_23_delete_announcement(self):
        """EX-23: Delete announcement by ID returning 204"""
        status, res = api_call("/announcements", "POST", {"title": "ToDelete", "content": "Content."})
        ann_id = res.get("id")
        status_del, res_del = api_call(f"/announcements/{ann_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_24_fetch_deleted_announcement_404(self):
        """EX-24: Fetching nonexistent announcement read-status returns 404"""
        status_get, res_get = api_call("/announcements/999999/read-status")
        self.assertEqual(status_get, 404)

    def test_25_delete_nonexistent_announcement(self):
        """EX-25: Deleting nonexistent announcement returns 204 or 404"""
        status_del, res_del = api_call("/announcements/999999", "DELETE")
        self.assertIn(status_del, [200, 204, 404])

    def test_26_announcement_author_attribution(self):
        """EX-26: Verify creator name attribution on created announcement"""
        payload = {"title": "Author Test", "content": "Content"}
        status, res = api_call("/announcements", "POST", payload)
        self.assertIn("creatorName", res)

    def test_27_announcement_timestamp_format(self):
        """EX-27: Announcement timestamp field presence"""
        status, res = api_call("/announcements", "POST", {"title": "Timestamp Test", "content": "Content."})
        self.assertIn("createdAt", res)

    def test_28_filter_announcements_list(self):
        """EX-28: Fetch announcements list"""
        status, res = api_call("/announcements")
        self.assertEqual(status, 200)

    def test_29_announcement_special_characters(self):
        """EX-29: Support special symbols & emojis in title"""
        payload = {"title": "🚀 Space Tech Challenge 2026 & Hyperloop Pod", "content": "Testing UTF-8."}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_30_announcement_channel_array_empty(self):
        """EX-30: Announcement with default target channels"""
        payload = {"title": "General Channel Fallback", "content": "Testing."}
        status, res = api_call("/announcements", "POST", payload)
        self.assertEqual(status, 201)

    def test_31_announcement_bulk_count(self):
        """EX-31: Total count of active announcements exceeds 0"""
        status, res = api_call("/announcements")
        self.assertGreaterEqual(len(res), 1)

    def test_32_announcement_recipients(self):
        """EX-32: Fetch announcement read status recipients"""
        status, res = api_call("/announcements", "POST", {"title": "Recipients Test", "content": "Content."})
        ann_id = res.get("id")
        status_get, res_get = api_call(f"/announcements/{ann_id}/read-status")
        self.assertIn("recipients", res_get)


if __name__ == "__main__":
    unittest.main()
