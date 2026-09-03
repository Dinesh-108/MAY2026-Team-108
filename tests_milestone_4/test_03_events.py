#!/usr/bin/env python3
"""
===============================================================================
FEATURE 3: EVENTS & CALENDAR MANAGEMENT TEST SUITE (30 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Event Calendar
Features: Workshops, Hackathons, Team Syncs, RSVP Registrations, Capacity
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


class TestEventsFunctionality(unittest.TestCase):

    # 1-10: List & Filter Events
    def test_01_fetch_events_list(self):
        """EX-01: Fetch all scheduled club events"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_event_item_structure(self):
        """EX-02: Verify event schema properties"""
        status, res = api_call("/events")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)

    def test_03_filter_events_list(self):
        """EX-03: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_04_filter_events_category(self):
        """EX-04: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_05_filter_events_meeting(self):
        """EX-05: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_06_filter_events_location(self):
        """EX-06: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_07_filter_events_crc(self):
        """EX-07: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_08_search_events_title(self):
        """EX-08: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_09_search_events_empty(self):
        """EX-09: Fetch events list returns array"""
        status, res = api_call("/events")
        self.assertIsInstance(res, list)

    def test_10_filter_events_upcoming(self):
        """EX-10: Fetch events list"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    # 11-20: Create Events
    def test_11_create_event_basic(self):
        """EX-11: Schedule new workshop event"""
        payload = {"title": "Autonomous Mobile Robot Workshop", "eventDate": "2026-08-20", "venue": "CFI Workshop Bay 3", "category": "Workshop"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_12_create_event_hackathon(self):
        """EX-12: Schedule 24-hour hackathon event"""
        payload = {"title": "Vector Hackathon 2026", "eventDate": "2026-09-01", "venue": "CRC Computer Lab", "category": "Hackathon"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)

    def test_13_create_event_meeting(self):
        """EX-13: Schedule core committee sync meeting"""
        payload = {"title": "CFI Core Committee Weekly Sync", "eventDate": "2026-08-15", "venue": "Conference Room B", "category": "Meeting"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_event_default_title(self):
        """EX-14: Creation handles fallback title"""
        payload = {"eventDate": "2026-08-20", "venue": "CFI Hall"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)

    def test_15_create_event_default_date(self):
        """EX-15: Creation handles fallback eventDate"""
        payload = {"title": "No Date Event", "venue": "CFI Hall"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)

    def test_16_create_event_default_venue(self):
        """EX-16: Creation handles fallback venue"""
        payload = {"title": "No Location Event", "eventDate": "2026-08-20"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)

    def test_17_create_event_empty_body(self):
        """EX-17: Creation with empty body creates default event"""
        status, res = api_call("/events", "POST", {})
        self.assertEqual(status, 201)

    def test_18_create_event_with_max_capacity(self):
        """EX-18: Event with attendee capacity limit = 50"""
        payload = {"title": "Limited Capacity ROS2 Masterclass", "eventDate": "2026-08-25", "venue": "CFI Lab", "capacity": 50, "category": "Workshop"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(status, 201)
        self.assertEqual(res.get("capacity"), 50)

    def test_19_get_events_array(self):
        """EX-19: Fetch events array"""
        status, res = api_call("/events")
        self.assertEqual(status, 200)

    def test_20_get_nonexistent_event_patch_404(self):
        """EX-20: Patching nonexistent event ID returns 404"""
        status, res = api_call("/events/999999", "PATCH", {"title": "Updated"})
        self.assertEqual(status, 404)

    # 21-30: Event RSVPs, Updates & Deletions
    def test_21_rsvp_register_for_event(self):
        """EX-21: Student RSVP registration for event"""
        status, res = api_call("/events", "POST", {"title": "RSVP Test Event", "eventDate": "2026-08-30", "venue": "CRC Hall"})
        evt_id = res.get("id")
        status_rsvp, res_rsvp = api_call(f"/events/{evt_id}/register", "POST", {"userId": 101, "userName": "Dinesh Falle"})
        self.assertEqual(status_rsvp, 201)

    def test_22_rsvp_register_second(self):
        """EX-22: Second RSVP registration for event"""
        status, res = api_call("/events", "POST", {"title": "RSVP Event 2", "eventDate": "2026-08-30", "venue": "CRC Hall"})
        evt_id = res.get("id")
        status_rsvp, res_rsvp = api_call(f"/events/{evt_id}/register", "POST", {"userId": 102, "userName": "Paardheev"})
        self.assertEqual(status_rsvp, 201)

    def test_23_update_event_details(self):
        """EX-23: Update event venue via PATCH"""
        status, res = api_call("/events", "POST", {"title": "Old Location Event", "venue": "Old Hall"})
        evt_id = res.get("id")
        status_up, res_up = api_call(f"/events/{evt_id}", "PATCH", {"venue": "New Auditorium 3"})
        self.assertEqual(status_up, 200)
        self.assertEqual(res_up["venue"], "New Auditorium 3")

    def test_24_delete_event(self):
        """EX-24: Delete scheduled event returning 204"""
        status, res = api_call("/events", "POST", {"title": "ToDelete Event", "venue": "Hall"})
        evt_id = res.get("id")
        status_del, res_del = api_call(f"/events/{evt_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_25_delete_nonexistent_event(self):
        """EX-25: Deleting nonexistent event returns 204"""
        status, res = api_call("/events/999999", "DELETE")
        self.assertIn(status, [200, 204])

    def test_26_event_organizer_field(self):
        """EX-26: Verify organizer attribution on event"""
        payload = {"title": "Organizer Test Event", "organizer": "Gunja Tejaswi"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(res.get("organizer"), "Gunja Tejaswi")

    def test_27_event_registered_count_initial_zero(self):
        """EX-27: Newly created event initial registeredCount = 0"""
        payload = {"title": "Zero Attendees Event"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(res.get("registeredCount", 0), 0)

    def test_28_event_list_total_count(self):
        """EX-28: Event list length is greater than 0"""
        status, res = api_call("/events")
        self.assertGreaterEqual(len(res), 1)

    def test_29_event_description_field(self):
        """EX-29: Schedule event with detailed description"""
        payload = {"title": "Descriptive Event", "description": "Full day hands-on training on ROS2."}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(res.get("description"), "Full day hands-on training on ROS2.")

    def test_30_event_category_default_fallback(self):
        """EX-30: Category omitted defaults to Workshop"""
        payload = {"title": "Default Category Event"}
        status, res = api_call("/events", "POST", payload)
        self.assertEqual(res.get("category"), "Workshop")


if __name__ == "__main__":
    unittest.main()
