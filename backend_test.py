#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for InfoWars Dual Tunnel Portal
Tests all endpoints for production readiness including performance and error handling
"""

import requests
import json
import time
import sys
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except Exception as e:
        print(f"Error reading frontend .env: {e}")
        return None

BASE_URL = get_backend_url()
if not BASE_URL:
    print("❌ Could not get backend URL from frontend/.env")
    sys.exit(1)

API_BASE = f"{BASE_URL}/api"
print(f"🔗 Testing InfoWars Dual Tunnel Portal backend at: {API_BASE}")

class InfoWarsPortalTester:
    def __init__(self):
        self.base_url = API_BASE
        self.session = requests.Session()
        self.test_results = {
            "health_check": {"passed": False, "details": ""},
            "click_tracking_banned_video": {"passed": False, "details": ""},
            "click_tracking_alex_jones_store": {"passed": False, "details": ""},
            "click_tracking_infowars_store": {"passed": False, "details": ""},
            "analytics": {"passed": False, "details": ""},
            "database_persistence": {"passed": False, "details": ""},
            "performance": {"passed": False, "details": ""},
            "error_handling": {"passed": False, "details": ""}
        }
    
    def test_health_check(self):
        """Test GET /api/ - should return InfoWars Dual Tunnel Portal info with both portal links"""
        print("\n=== Testing Health Check Endpoint ===")
        try:
            response = self.session.get(f"{self.base_url}/")
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code == 200:
                data = response.json()
                
                # Check required fields
                required_fields = ["message", "portals", "status"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    self.test_results["health_check"]["details"] = f"Missing fields: {missing_fields}"
                    return False
                
                # Check message content
                if "InfoWars Dual Tunnel Portal" not in data["message"]:
                    self.test_results["health_check"]["details"] = f"Incorrect message: {data['message']}"
                    return False
                
                # Check portal links
                portals = data.get("portals", {})
                expected_portals = {
                    "truth_above_polls": "banned.video",
                    "nutritional_wholes": "thealexjonesstore.com/madmaxworld"
                }
                
                for key, expected_value in expected_portals.items():
                    if portals.get(key) != expected_value:
                        self.test_results["health_check"]["details"] = f"Portal {key} incorrect: expected {expected_value}, got {portals.get(key)}"
                        return False
                
                # Check status
                if data.get("status") != "operational":
                    self.test_results["health_check"]["details"] = f"Status not operational: {data.get('status')}"
                    return False
                
                self.test_results["health_check"]["passed"] = True
                self.test_results["health_check"]["details"] = "Health check passed - InfoWars Dual Tunnel Portal with correct portal links"
                return True
            else:
                self.test_results["health_check"]["details"] = f"HTTP {response.status_code}: {response.text}"
                return False
                
        except Exception as e:
            self.test_results["health_check"]["details"] = f"Exception: {str(e)}"
            return False
    
    def test_click_tracking(self, link_type):
        """Test POST /api/track-click with specific link_type"""
        print(f"\n=== Testing Click Tracking for {link_type} ===")
        try:
            test_data = {
                "user_agent": "Mozilla/5.0 (InfoWars Test Browser)",
                "ip_address": "192.168.1.100",
                "referrer": "https://infowars.com",
                "link_type": link_type
            }
            
            response = self.session.post(f"{self.base_url}/track-click", json=test_data)
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code == 200:
                data = response.json()
                
                # Check required fields in response
                required_fields = ["id", "user_agent", "ip_address", "timestamp", "referrer", "link_type"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if missing_fields:
                    self.test_results[f"click_tracking_{link_type}"]["details"] = f"Missing response fields: {missing_fields}"
                    return False
                
                # Verify data matches what was sent
                for key, value in test_data.items():
                    if data.get(key) != value:
                        self.test_results[f"click_tracking_{link_type}"]["details"] = f"Data mismatch for {key}: expected {value}, got {data.get(key)}"
                        return False
                
                # Check UUID format
                if len(data["id"]) != 36 or data["id"].count("-") != 4:
                    self.test_results[f"click_tracking_{link_type}"]["details"] = f"Invalid UUID format: {data['id']}"
                    return False
                
                # Check timestamp format
                try:
                    datetime.fromisoformat(data["timestamp"].replace("Z", "+00:00"))
                except:
                    self.test_results[f"click_tracking_{link_type}"]["details"] = f"Invalid timestamp format: {data['timestamp']}"
                    return False
                
                self.test_results[f"click_tracking_{link_type}"]["passed"] = True
                self.test_results[f"click_tracking_{link_type}"]["details"] = f"Click tracking for {link_type} successful with proper UUID and timestamp"
                return True
            else:
                self.test_results[f"click_tracking_{link_type}"]["details"] = f"HTTP {response.status_code}: {response.text}"
                return False
                
        except Exception as e:
            self.test_results[f"click_tracking_{link_type}"]["details"] = f"Exception: {str(e)}"
            return False
    
    def test_analytics(self):
        """Test GET /api/analytics - should show separate tracking for both links"""
        print("\n=== Testing Analytics Endpoint ===")
        try:
            response = self.session.get(f"{self.base_url}/analytics")
            print(f"Status Code: {response.status_code}")
            print(f"Response: {response.text}")
            
            if response.status_code == 200:
                data = response.json()
                
                # Check required fields including the new infowars_store_clicks
                required_fields = ["total_clicks", "clicks_24h", "clicks_7d", "banned_video_clicks", "alex_jones_store_clicks", "infowars_store_clicks", "links"]
                missing_fields = [field for field in required_fields if field not in data]
                
                # Check if infowars_store_clicks is also tracked (new requirement)
                has_infowars_tracking = "infowars_store_clicks" in data
                
                if missing_fields:
                    self.test_results["analytics"]["details"] = f"Missing fields: {missing_fields}"
                    return False
                
                # Check that all numeric fields are integers
                numeric_fields = ["total_clicks", "clicks_24h", "clicks_7d", "banned_video_clicks", "alex_jones_store_clicks", "infowars_store_clicks"]
                for field in numeric_fields:
                    if not isinstance(data[field], int) or data[field] < 0:
                        self.test_results["analytics"]["details"] = f"Invalid {field}: {data[field]} (should be non-negative integer)"
                        return False
                
                # Check links structure
                links = data.get("links", {})
                expected_links = {
                    "truth_above_polls": "banned.video",
                    "nutritional_wholes": "thealexjonesstore.com/madmaxworld"
                }
                
                for key, expected_value in expected_links.items():
                    if links.get(key) != expected_value:
                        self.test_results["analytics"]["details"] = f"Link {key} incorrect: expected {expected_value}, got {links.get(key)}"
                        return False
                
                self.test_results["analytics"]["passed"] = True
                if has_infowars_tracking:
                    self.test_results["analytics"]["details"] = f"Analytics working - Total: {data['total_clicks']}, Banned Video: {data['banned_video_clicks']}, Alex Jones Store: {data['alex_jones_store_clicks']}, InfoWars Store: {data['infowars_store_clicks']}"
                else:
                    self.test_results["analytics"]["details"] = f"Analytics working - Total: {data['total_clicks']}, Banned Video: {data['banned_video_clicks']}, Alex Jones Store: {data['alex_jones_store_clicks']} (Note: infowars_store_clicks not tracked yet)"
                return True
            else:
                self.test_results["analytics"]["details"] = f"HTTP {response.status_code}: {response.text}"
                return False
                
        except Exception as e:
            self.test_results["analytics"]["details"] = f"Exception: {str(e)}"
            return False
    
    def test_database_persistence(self):
        """Test that data is properly saved and retrieved"""
        print("\n=== Testing Database Persistence ===")
        try:
            # Get initial analytics
            initial_response = self.session.get(f"{self.base_url}/analytics")
            if initial_response.status_code != 200:
                self.test_results["database_persistence"]["details"] = "Failed to get initial analytics"
                return False
            
            initial_data = initial_response.json()
            initial_banned_video = initial_data["banned_video_clicks"]
            initial_alex_jones = initial_data["alex_jones_store_clicks"]
            
            # Add a click for banned_video
            click_data = {
                "user_agent": "Test Persistence Browser",
                "ip_address": "10.0.0.1",
                "referrer": "https://test-persistence.com",
                "link_type": "banned_video"
            }
            
            click_response = self.session.post(f"{self.base_url}/track-click", json=click_data)
            if click_response.status_code != 200:
                self.test_results["database_persistence"]["details"] = "Failed to track test click"
                return False
            
            # Wait a moment for database write
            time.sleep(1)
            
            # Get updated analytics
            updated_response = self.session.get(f"{self.base_url}/analytics")
            if updated_response.status_code != 200:
                self.test_results["database_persistence"]["details"] = "Failed to get updated analytics"
                return False
            
            updated_data = updated_response.json()
            updated_banned_video = updated_data["banned_video_clicks"]
            updated_alex_jones = updated_data["alex_jones_store_clicks"]
            
            # Verify the banned_video count increased by 1
            if updated_banned_video != initial_banned_video + 1:
                self.test_results["database_persistence"]["details"] = f"Banned video clicks didn't increase correctly: {initial_banned_video} -> {updated_banned_video}"
                return False
            
            # Verify alex_jones count stayed the same
            if updated_alex_jones != initial_alex_jones:
                self.test_results["database_persistence"]["details"] = f"Alex Jones clicks changed unexpectedly: {initial_alex_jones} -> {updated_alex_jones}"
                return False
            
            self.test_results["database_persistence"]["passed"] = True
            self.test_results["database_persistence"]["details"] = f"Database persistence verified - banned_video: {initial_banned_video} -> {updated_banned_video}, alex_jones_store: {initial_alex_jones} (unchanged)"
            return True
            
        except Exception as e:
            self.test_results["database_persistence"]["details"] = f"Exception: {str(e)}"
            return False
    
    def test_performance(self):
        """Test response times and concurrent requests"""
        print("\n=== Testing Performance ===")
        try:
            # Test single request response time
            start_time = time.time()
            response = self.session.get(f"{self.base_url}/")
            single_request_time = time.time() - start_time
            
            if response.status_code != 200:
                self.test_results["performance"]["details"] = "Health check failed during performance test"
                return False
            
            print(f"Single request time: {single_request_time:.3f}s")
            
            # Test concurrent requests
            def make_request():
                try:
                    resp = requests.get(f"{self.base_url}/analytics", timeout=10)
                    return resp.status_code == 200
                except:
                    return False
            
            concurrent_requests = 5
            start_time = time.time()
            
            with ThreadPoolExecutor(max_workers=concurrent_requests) as executor:
                futures = [executor.submit(make_request) for _ in range(concurrent_requests)]
                results = [future.result() for future in futures]
            
            concurrent_time = time.time() - start_time
            success_rate = sum(results) / len(results)
            
            print(f"Concurrent requests ({concurrent_requests}): {concurrent_time:.3f}s, Success rate: {success_rate:.2%}")
            
            # Performance criteria
            if single_request_time > 5.0:
                self.test_results["performance"]["details"] = f"Single request too slow: {single_request_time:.3f}s"
                return False
            
            if success_rate < 0.8:
                self.test_results["performance"]["details"] = f"Concurrent request success rate too low: {success_rate:.2%}"
                return False
            
            self.test_results["performance"]["passed"] = True
            self.test_results["performance"]["details"] = f"Performance good - Single: {single_request_time:.3f}s, Concurrent success: {success_rate:.2%}"
            return True
            
        except Exception as e:
            self.test_results["performance"]["details"] = f"Exception: {str(e)}"
            return False
    
    def test_error_handling(self):
        """Test with invalid data to ensure proper error responses"""
        print("\n=== Testing Error Handling ===")
        try:
            error_tests = []
            
            # Test 1: Invalid JSON for track-click
            try:
                response = self.session.post(f"{self.base_url}/track-click", data="invalid json")
                error_tests.append(("Invalid JSON", response.status_code >= 400))
            except:
                error_tests.append(("Invalid JSON", True))
            
            # Test 2: Missing content-type for track-click
            try:
                response = self.session.post(f"{self.base_url}/track-click", data='{"test": "data"}')
                error_tests.append(("Missing content-type", response.status_code >= 400))
            except:
                error_tests.append(("Missing content-type", True))
            
            # Test 3: Invalid endpoint
            try:
                response = self.session.get(f"{self.base_url}/nonexistent")
                error_tests.append(("Invalid endpoint", response.status_code == 404))
            except:
                error_tests.append(("Invalid endpoint", True))
            
            # Test 4: Invalid HTTP method
            try:
                response = self.session.delete(f"{self.base_url}/")
                error_tests.append(("Invalid method", response.status_code == 405))
            except:
                error_tests.append(("Invalid method", True))
            
            passed_tests = sum(1 for _, passed in error_tests if passed)
            total_tests = len(error_tests)
            
            print(f"Error handling tests passed: {passed_tests}/{total_tests}")
            for test_name, passed in error_tests:
                print(f"  {test_name}: {'✓' if passed else '✗'}")
            
            if passed_tests >= total_tests * 0.75:  # At least 75% should pass
                self.test_results["error_handling"]["passed"] = True
                self.test_results["error_handling"]["details"] = f"Error handling good - {passed_tests}/{total_tests} tests passed"
                return True
            else:
                self.test_results["error_handling"]["details"] = f"Error handling insufficient - only {passed_tests}/{total_tests} tests passed"
                return False
                
        except Exception as e:
            self.test_results["error_handling"]["details"] = f"Exception: {str(e)}"
            return False
    
    def run_all_tests(self):
        """Run all tests in sequence"""
        print("=" * 60)
        print("InfoWars Dual Tunnel Portal Backend API Test Suite")
        print("=" * 60)
        
        # Run tests in logical order
        tests = [
            ("Health Check", self.test_health_check),
            ("Click Tracking (banned_video)", lambda: self.test_click_tracking("banned_video")),
            ("Click Tracking (alex_jones_store)", lambda: self.test_click_tracking("alex_jones_store")),
            ("Click Tracking (infowars_store)", lambda: self.test_click_tracking("infowars_store")),
            ("Analytics", self.test_analytics),
            ("Database Persistence", self.test_database_persistence),
            ("Performance", self.test_performance),
            ("Error Handling", self.test_error_handling)
        ]
        
        results = {}
        for test_name, test_func in tests:
            try:
                results[test_name] = test_func()
            except Exception as e:
                print(f"Test {test_name} failed with exception: {e}")
                results[test_name] = False
        
        # Print summary
        print("\n" + "=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed = 0
        total = len(results)
        
        for test_name, passed_test in results.items():
            status = "✓ PASS" if passed_test else "✗ FAIL"
            print(f"{test_name:<30} {status}")
            if passed_test:
                passed += 1
        
        print(f"\nOverall: {passed}/{total} tests passed ({passed/total:.1%})")
        
        # Print detailed results
        print("\n" + "=" * 60)
        print("DETAILED RESULTS")
        print("=" * 60)
        
        for test_key, result in self.test_results.items():
            test_name = test_key.replace("_", " ").title()
            status = "PASS" if result["passed"] else "FAIL"
            print(f"\n{test_name}: {status}")
            print(f"Details: {result['details']}")
        
        return self.test_results

if __name__ == "__main__":
    tester = InfoWarsPortalTester()
    results = tester.run_all_tests()
    
    # Exit with error code if any critical tests failed
    critical_tests = ["health_check", "click_tracking_banned_video", "click_tracking_alex_jones_store", "click_tracking_infowars_store", "analytics"]
    critical_failures = [test for test in critical_tests if not results[test]["passed"]]
    
    if critical_failures:
        print(f"\nCRITICAL FAILURES: {critical_failures}")
        sys.exit(1)
    else:
        print("\nAll critical tests passed!")
        sys.exit(0)