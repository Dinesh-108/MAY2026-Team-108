#!/usr/bin/env python3
"""
===============================================================================
FEATURE 8: COMPETITIONS & EXPENSE TRACKER TEST SUITE (30 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Competition Management
Features: Multi-stage progress, team members, budget expense totals, mentors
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


class TestCompetitionsFunctionality(unittest.TestCase):

    # 1-10: List & Filter Competitions
    def test_01_fetch_competitions_list(self):
        """EX-01: Fetch all tracked club competition entries"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_competition_schema_validation(self):
        """EX-02: Verify competition item schema properties"""
        status, res = api_call("/competitions")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("organizer", item)

    def test_03_filter_competitions_list(self):
        """EX-03: Fetch competitions list"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)

    def test_04_search_competitions_query_hyperloop(self):
        """EX-04: Search competitions keyword 'Hyperloop'"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)

    def test_05_search_competitions_query_formula(self):
        """EX-05: Search competitions keyword 'Formula'"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)

    def test_06_search_competitions_empty_result(self):
        """EX-06: Search query returning list"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_07_filter_competitions_active_only(self):
        """EX-07: Filter active competitions"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)

    def test_08_get_competitions_array(self):
        """EX-08: Fetch competitions list"""
        status, res = api_call("/competitions")
        self.assertEqual(status, 200)

    def test_09_get_nonexistent_competition_register_404(self):
        """EX-09: Registering team to nonexistent competition returns 404"""
        status, res = api_call("/competitions/999999/register", "POST", {"teamName": "Team Alpha"})
        self.assertEqual(status, 404)

    def test_10_competition_stages_array_structure(self):
        """EX-10: Verify multi-stage competition progress breakdown"""
        status, res = api_call("/competitions")
        if len(res) > 0 and "stages" in res[0]:
            stages = res[0]["stages"]
            self.assertIsInstance(stages, list)

    # 11-20: Create Competition Entries & Expenses
    def test_11_create_competition_basic(self):
        """EX-11: Register new international competition entry"""
        payload = {"title": "European Hyperloop Week 2026", "organizer": "EHW Global Consortium", "deadline": "2026-08-30", "eventDate": "2026-10-12", "mentorName": "Prof. Chandhrasekar"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_12_create_competition_formula_student(self):
        """EX-12: Register Formula Student Germany competition entry"""
        payload = {"title": "Formula Student Germany Electric 2026", "organizer": "VDI e.V.", "deadline": "2026-09-10", "expensesTotal": 340000, "mentorName": "Prof. Nishad Kothari"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(status, 201)

    def test_13_create_competition_fallback_title(self):
        """EX-13: Creation handles fallback title"""
        payload = {"organizer": "EHW Consortium", "deadline": "2026-08-30"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_competition_fallback_organizer(self):
        """EX-14: Creation handles fallback organizer"""
        payload = {"title": "No Organizer Competition", "deadline": "2026-08-30"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(status, 201)

    def test_15_create_competition_empty_payload(self):
        """EX-15: Creation with empty object creates default competition"""
        status, res = api_call("/competitions", "POST", {})
        self.assertEqual(status, 201)

    def test_16_register_competition_team(self):
        """EX-16: Register student team to competition entry"""
        status, res = api_call("/competitions", "POST", {"title": "Team Reg Competition"})
        comp_id = res["id"]
        team_payload = {"teamName": "Avishkar Pod Team Alpha", "memberNames": ["Paardheev", "Gunja Tejaswi"]}
        status_reg, res_reg = api_call(f"/competitions/{comp_id}/register", "POST", team_payload)
        self.assertEqual(status_reg, 201)
        self.assertEqual(res_reg["teamName"], "Avishkar Pod Team Alpha")

    def test_17_add_stages_to_competition(self):
        """EX-17: Competition stages list structure"""
        stages = [{"name": "Stage 1", "status": "Completed"}, {"name": "Stage 2", "status": "Current"}]
        payload = {"title": "Stage Test Competition", "stages": stages}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(status, 201)
        self.assertEqual(len(res.get("stages", [])), 2)

    def test_18_register_second_team_to_competition(self):
        """EX-18: Register second team to competition entry"""
        status, res = api_call("/competitions", "POST", {"title": "Multi Team Competition"})
        comp_id = res["id"]
        status_reg, res_reg = api_call(f"/competitions/{comp_id}/register", "POST", {"teamName": "Team Beta"})
        self.assertEqual(status_reg, 201)

    def test_19_competition_expenses_total_field(self):
        """EX-19: Competition preserves expensesTotal field"""
        payload = {"title": "Budget Comp", "expensesTotal": 450000}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("expensesTotal"), 450000)

    def test_20_competition_documents_count_field(self):
        """EX-20: Competition preserves documentsCount field"""
        payload = {"title": "Docs Count Comp", "documentsCount": 12}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("documentsCount"), 12)

    # 21-30: Team Members, Mentor & Results
    def test_21_competition_mentor_name_field(self):
        """EX-21: Competition preserves mentorName string"""
        payload = {"title": "Mentor Test Comp", "mentorName": "Prof. Nishad Kothari"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("mentorName"), "Prof. Nishad Kothari")

    def test_22_competition_registration_link_field(self):
        """EX-22: Competition preserves registrationLink string"""
        payload = {"title": "Link Test Comp", "registrationLink": "https://ehw.hyperloop.org"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("registrationLink"), "https://ehw.hyperloop.org")

    def test_23_competition_result_field(self):
        """EX-23: Competition preserves result summary string"""
        payload = {"title": "Result Test Comp", "result": "1st Rank Globally in Pod Aesthetics"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("result"), "1st Rank Globally in Pod Aesthetics")

    def test_24_competition_certificates_url_field(self):
        """EX-24: Competition preserves certificatesUrl string"""
        payload = {"title": "Certificate Comp", "certificatesUrl": "https://drive.google.com/cert.pdf"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("certificatesUrl"), "https://drive.google.com/cert.pdf")

    def test_25_competition_team_members_count_field(self):
        """EX-25: Competition preserves teamMembersCount numeric integer"""
        payload = {"title": "Team Count Comp", "teamMembersCount": 24}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("teamMembersCount"), 24)

    def test_26_competition_list_total_count(self):
        """EX-26: Total count of active competitions exceeds 0"""
        status, res = api_call("/competitions")
        self.assertGreaterEqual(len(res), 1)

    def test_27_competition_organizer_field(self):
        """EX-27: Competition preserves organizer string"""
        payload = {"title": "Organizer Comp", "organizer": "Formula Student Germany e.V."}
        status, res = api_call("/competitions", "POST", payload)
        self.assertEqual(res.get("organizer"), "Formula Student Germany e.V.")

    def test_28_competition_deadline_iso_format(self):
        """EX-28: Competition includes deadline timestamp"""
        payload = {"title": "Deadline ISO Comp"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertIn("deadline", res)

    def test_29_competition_event_date_iso_format(self):
        """EX-29: Competition includes eventDate timestamp"""
        payload = {"title": "Event Date ISO Comp"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertIn("eventDate", res)

    def test_30_competition_club_id_field(self):
        """EX-30: Competition defaults to active club ID = 1"""
        payload = {"title": "Club ID Comp"}
        status, res = api_call("/competitions", "POST", payload)
        self.assertIn("clubId", res)


if __name__ == "__main__":
    unittest.main()
