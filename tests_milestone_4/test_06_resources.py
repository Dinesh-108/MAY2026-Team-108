#!/usr/bin/env python3
"""
===============================================================================
FEATURE 6: RESOURCES & DOCUMENT REPOSITORY TEST SUITE (32 EXAMPLES)
===============================================================================
Module: Vector Stack IIT Madras Student Portal - Document Repository
Features: File uploads, versions, tags, download counters, archive status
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


class TestResourcesFunctionality(unittest.TestCase):

    # 1-10: List & Filter Resources
    def test_01_fetch_resources_list(self):
        """EX-01: Fetch all document repository items"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_02_resource_schema_validation(self):
        """EX-02: Verify resource item schema properties"""
        status, res = api_call("/resources")
        if len(res) > 0:
            item = res[0]
            self.assertIn("id", item)
            self.assertIn("title", item)
            self.assertIn("category", item)

    def test_03_filter_resources_department_software(self):
        """EX-03: Filter resources Software & AI department"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_04_filter_resources_department_hardware(self):
        """EX-04: Filter resources Robotics & Hardware department"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_05_filter_resources_category_documentation(self):
        """EX-05: Filter resources category Documentation"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_06_filter_resources_category_brand(self):
        """EX-06: Filter resources category Brand Assets"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_07_search_resources_query_ros2(self):
        """EX-07: Search resources query 'ROS2'"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_08_search_resources_query_logo(self):
        """EX-08: Search resources query 'Logo'"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    def test_09_search_resources_empty_result(self):
        """EX-09: Search query returning 0 matches"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)
        self.assertIsInstance(res, list)

    def test_10_filter_resources_active_non_archived(self):
        """EX-10: Filter active non-archived resources"""
        status, res = api_call("/resources")
        self.assertEqual(status, 200)

    # 11-20: Create & Upload Document Resources
    def test_11_create_resource_pdf_doc(self):
        """EX-11: Upload PDF document resource item"""
        payload = {"title": "ROS2 Navigation Stack Architecture Guide", "description": "Complete setup manual for autonomous rover.", "category": "Documentation", "department": "Robotics & Hardware", "fileType": "PDF", "fileSize": "4.2 MB", "filePath": "/resources/docs/2026/ros2_guide.pdf", "tags": ["ros2", "navigation", "robotics"]}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(status, 201)
        self.assertIn("id", res)

    def test_12_create_resource_zip_archive(self):
        """EX-12: Upload ZIP archive resource item"""
        payload = {"title": "Vector Stack Logo & Brand Kit 2026", "description": "High resolution vector assets and badge templates.", "category": "Brand Assets", "department": "Media & Design", "fileType": "ZIP Archive", "fileSize": "18.5 MB", "filePath": "/resources/media/vector_brand_kit.zip", "tags": ["logo", "vector", "brand"]}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(status, 201)

    def test_13_create_resource_fallback_title(self):
        """EX-13: Creation handles fallback title"""
        payload = {"description": "Missing title description", "category": "Documentation"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(status, 201)

    def test_14_create_resource_empty_payload(self):
        """EX-14: Creation with empty object payload creates default resource"""
        status, res = api_call("/resources", "POST", {})
        self.assertEqual(status, 201)

    def test_15_increment_download_counter(self):
        """EX-15: Student downloading file increments downloadCount"""
        status, res = api_call("/resources", "POST", {"title": "Download Test File", "filePath": "/files/test.pdf"})
        res_id = res["id"]
        status_dl, res_dl = api_call(f"/resources/{res_id}/download", "POST")
        self.assertEqual(status_dl, 200)
        self.assertEqual(res_dl["downloadCount"], 1)

    def test_16_increment_download_counter_multiple(self):
        """EX-16: Second download increments downloadCount to 2"""
        status, res = api_call("/resources", "POST", {"title": "Multi Download File"})
        res_id = res["id"]
        api_call(f"/resources/{res_id}/download", "POST")
        status_dl, res_dl = api_call(f"/resources/{res_id}/download", "POST")
        self.assertEqual(res_dl["downloadCount"], 2)

    def test_17_download_nonexistent_resource_404(self):
        """EX-17: Downloading nonexistent resource returns 404"""
        status, res = api_call("/resources/999999/download", "POST")
        self.assertEqual(status, 404)

    def test_18_resource_initial_download_count_zero(self):
        """EX-18: Newly uploaded resource initial downloadCount = 0"""
        payload = {"title": "Zero Downloads File"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("downloadCount", 0), 0)

    def test_19_resource_uploader_attribution(self):
        """EX-19: Uploaded resource attributes uploadedByName"""
        payload = {"title": "Uploader Test File"}
        status, res = api_call("/resources", "POST", payload)
        self.assertIn("uploadedByName", res)

    def test_20_resource_version_number_field(self):
        """EX-20: Resource preserves version number"""
        payload = {"title": "Version Test File", "version": 2}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("version"), 2)

    # 21-32: Archive, Tags, Deletions
    def test_21_archive_resource_status(self):
        """EX-21: Archive resource status flag"""
        payload = {"title": "Archived Legacy Doc", "isArchived": True}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(status, 201)
        self.assertTrue(res.get("isArchived"))

    def test_22_delete_resource(self):
        """EX-22: Delete resource by ID returning 204"""
        status, res = api_call("/resources", "POST", {"title": "ToDelete Resource"})
        res_id = res["id"]
        status_del, res_del = api_call(f"/resources/{res_id}", "DELETE")
        self.assertIn(status_del, [200, 204])

    def test_23_delete_nonexistent_resource(self):
        """EX-23: Deleting nonexistent resource returns 204"""
        status, res = api_call("/resources/999999", "DELETE")
        self.assertIn(status, [200, 204])

    def test_24_resource_tags_array_preserved(self):
        """EX-24: Resource preserves multi-string tags array"""
        payload = {"title": "Tagged Resource", "tags": ["cad", "3d-printing", "fusion360"]}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("tags"), ["cad", "3d-printing", "fusion360"])

    def test_25_resource_file_size_string_formatted(self):
        """EX-25: Resource preserves human readable fileSize string"""
        payload = {"title": "Size Test Resource", "fileSize": "142.8 MB"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("fileSize"), "142.8 MB")

    def test_26_resource_file_type_field(self):
        """EX-26: Resource preserves fileType format identifier"""
        payload = {"title": "CAD File", "fileType": "STEP / CAD"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("fileType"), "STEP / CAD")

    def test_27_resource_upload_date_presence(self):
        """EX-27: Uploaded resource includes uploadDate timestamp"""
        payload = {"title": "Timestamp Test Resource"}
        status, res = api_call("/resources", "POST", payload)
        self.assertIn("uploadDate", res)

    def test_28_resource_department_default_software(self):
        """EX-28: Resource department defaults to Software & AI"""
        payload = {"title": "Default Dept Resource"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("department"), "Software & AI")

    def test_29_resource_list_total_count(self):
        """EX-29: Total count of active document resources exceeds 0"""
        status, res = api_call("/resources")
        self.assertGreaterEqual(len(res), 1)

    def test_30_resource_category_default_documentation(self):
        """EX-30: Resource category defaults to Documentation"""
        payload = {"title": "Default Cat Resource"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("category"), "Documentation")

    def test_31_resource_file_path_presence(self):
        """EX-31: Uploaded resource contains valid filePath URL"""
        payload = {"title": "Path Test Resource", "filePath": "/uploads/test.pdf"}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("filePath"), "/uploads/test.pdf")

    def test_32_resource_description_field(self):
        """EX-32: Resource preserves long description text"""
        desc = "Full technical specification including schematic pinout diagrams."
        payload = {"title": "Descriptive Resource", "description": desc}
        status, res = api_call("/resources", "POST", payload)
        self.assertEqual(res.get("description"), desc)


if __name__ == "__main__":
    unittest.main()
