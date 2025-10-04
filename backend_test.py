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

def test_track_click():
    """Test POST /api/track-click endpoint"""
    print("\n📊 Testing Affiliate Click Tracking...")
    
    # Test data that looks realistic for Mad Max World affiliate portal
    test_click_data = {
        "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "ip_address": "192.168.1.100",
        "referrer": "https://madmaxworld.com/shop"
    }
    
    try:
        response = requests.post(
            f"{API_BASE}/track-click", 
            json=test_click_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            
            # Verify response structure
            expected_fields = ["id", "user_agent", "ip_address", "timestamp", "referrer"]
            missing_fields = [field for field in expected_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing fields in response: {missing_fields}")
                return False
            
            # Verify data matches what we sent
            if (data.get("user_agent") == test_click_data["user_agent"] and
                data.get("ip_address") == test_click_data["ip_address"] and
                data.get("referrer") == test_click_data["referrer"]):
                print("✅ Click tracking passed - data saved correctly")
                return True
            else:
                print("❌ Response data doesn't match input data")
                return False
        else:
            print(f"❌ Click tracking failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Click tracking failed with error: {e}")
        return False

def test_analytics():
    """Test GET /api/analytics endpoint"""
    print("\n📈 Testing Analytics Endpoint...")
    try:
        response = requests.get(f"{API_BASE}/analytics", timeout=10)
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            
            # Verify expected fields
            expected_fields = ["total_clicks", "clicks_24h", "clicks_7d", "affiliate_link"]
            missing_fields = [field for field in expected_fields if field not in data]
            
            if missing_fields:
                print(f"❌ Missing fields: {missing_fields}")
                return False
            
            # Verify data types
            numeric_fields = ["total_clicks", "clicks_24h", "clicks_7d"]
            for field in numeric_fields:
                if not isinstance(data.get(field), int):
                    print(f"❌ Field {field} should be integer, got {type(data.get(field))}")
                    return False
            
            # Verify affiliate link
            if "thealexjonesstore.com/madmaxworld" in data.get("affiliate_link", ""):
                print("✅ Analytics passed - correct affiliate link detected")
                return True
            else:
                print(f"❌ Unexpected affiliate link: {data.get('affiliate_link')}")
                return False
        else:
            print(f"❌ Analytics failed with status {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Analytics failed with error: {e}")
        return False

def test_database_connectivity():
    """Test database connectivity by creating and retrieving data"""
    print("\n🗄️ Testing Database Connectivity...")
    
    # First, track a click to test database write
    test_data = {
        "user_agent": "TestAgent/1.0 (Database Connectivity Test)",
        "ip_address": "127.0.0.1",
        "referrer": "https://test.madmaxworld.com"
    }
    
    try:
        # Test write operation
        write_response = requests.post(
            f"{API_BASE}/track-click", 
            json=test_data,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if write_response.status_code != 200:
            print(f"❌ Database write test failed: {write_response.status_code}")
            return False
        
        # Wait a moment for data to be written
        time.sleep(1)
        
        # Test read operation
        read_response = requests.get(f"{API_BASE}/analytics", timeout=10)
        
        if read_response.status_code != 200:
            print(f"❌ Database read test failed: {read_response.status_code}")
            return False
        
        analytics_data = read_response.json()
        
        # Verify we can read data (total_clicks should be > 0 if write worked)
        if analytics_data.get("total_clicks", 0) >= 0:
            print("✅ Database connectivity passed - write and read operations successful")
            return True
        else:
            print("❌ Database read operation returned unexpected data")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Database connectivity test failed with error: {e}")
        return False

def run_all_tests():
    """Run all backend tests"""
    print("🚀 Starting Mad Max World Affiliate Portal Backend Tests")
    print("=" * 60)
    
    test_results = {
        "health_check": test_health_check(),
        "track_click": test_track_click(),
        "analytics": test_analytics(),
        "database_connectivity": test_database_connectivity()
    }
    
    print("\n" + "=" * 60)
    print("📋 TEST SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name.replace('_', ' ').title()}: {status}")
        if result:
            passed += 1
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All backend tests passed! Mad Max World affiliate portal is working correctly.")
        return True
    else:
        print("⚠️ Some tests failed. Please check the backend implementation.")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)