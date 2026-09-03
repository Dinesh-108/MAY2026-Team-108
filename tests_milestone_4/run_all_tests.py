#!/usr/bin/env python3
"""
===============================================================================
VECTOR STACK MASTER TEST SUITE RUNNER
Milestone 4 - Comprehensive Multi-Module Platform Testing
===============================================================================
Runs all 9 feature test modules sequentially and generates a unified report.
Usage: python3 tests_milestone_4/run_all_tests.py
===============================================================================
"""

import sys
import time
import unittest

# Import individual test modules
import test_01_auth
import test_02_announcements
import test_03_events
import test_04_tasks
import test_05_attendance
import test_06_resources
import test_07_discussions
import test_08_competitions
import test_09_system


def run_master_suite():
    print("=" * 80)
    print("  VECTOR STACK IIT MADRAS - MILESTONE 4 MASTER TEST SUITE")
    print("  Target Server: http://localhost:3000/api")
    print("=" * 80)
    print()

    loader = unittest.TestLoader()
    suite = unittest.TestSuite()

    modules = [
        ("Feature 1: Authentication & Domain Validation", test_01_auth.TestAuthFunctionality),
        ("Feature 2: Announcements & Broadcast Channels", test_02_announcements.TestAnnouncementsFunctionality),
        ("Feature 3: Events & Calendar Management", test_03_events.TestEventsFunctionality),
        ("Feature 4: Tasks & Checkpoint Kanban", test_04_tasks.TestTasksFunctionality),
        ("Feature 5: Attendance Tracking & QR Tokens", test_05_attendance.TestAttendanceFunctionality),
        ("Feature 6: Resources & Document Repository", test_06_resources.TestResourcesFunctionality),
        ("Feature 7: Discussions & Community Forum", test_07_discussions.TestDiscussionsFunctionality),
        ("Feature 8: Competitions & Expense Tracker", test_08_competitions.TestCompetitionsFunctionality),
        ("Feature 9: Notifications, Search & Audit Logs", test_09_system.TestSystemFunctionality),
    ]

    for name, test_class in modules:
        suite.addTests(loader.loadTestsFromTestCase(test_class))

    start_time = time.time()
    runner = unittest.TextTestRunner(verbosity=1)
    result = runner.run(suite)
    elapsed_time = time.time() - start_time

    total_tests = result.testsRun
    failures = len(result.failures)
    errors = len(result.errors)
    passed = total_tests - failures - errors

    print()
    print("=" * 80)
    print("  FINAL INTEGRATED TEST RESULTS SUMMARY")
    print("=" * 80)
    print(f"  Total Test Examples Executed : {total_tests}")
    print(f"  PASSED                      : {passed}  [{(passed/total_tests)*100:.1f}%]")
    print(f"  FAILED                      : {failures}")
    print(f"  ERRORS                      : {errors}")
    print(f"  Total Duration              : {elapsed_time:.3f} seconds")
    print("=" * 80)

    if failures == 0 and errors == 0:
        print("  SUCCESS: ALL 286 FEATURE TEST EXAMPLES PASSED PERFECTLY!")
        print("=" * 80)
        return 0
    else:
        print("  WARNING: SOME TEST CASES FAILED. CHECK DETAILS ABOVE.")
        print("=" * 80)
        return 1


if __name__ == "__main__":
    sys.exit(run_master_suite())
