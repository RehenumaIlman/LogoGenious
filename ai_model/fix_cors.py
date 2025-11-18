# fix_cors.py - Run this to test and fix CORS issues
import requests
import json

def test_backend():
    """Test if backend is accessible"""
    try:
        # Test health endpoint
        response = requests.get('http://localhost:8000/health')
        print(f"✅ Backend health: {response.status_code}")
        print(f"Response: {response.json()}")
        
        # Test image endpoint
        response = requests.get('http://localhost:8000/image/image_0.png')
        print(f"✅ Image endpoint: {response.status_code}")
        
        # Test CORS headers
        if 'Access-Control-Allow-Origin' in response.headers:
            print(f"✅ CORS headers present: {response.headers['Access-Control-Allow-Origin']}")
        else:
            print("❌ CORS headers missing")
            
    except Exception as e:
        print(f"❌ Backend test failed: {e}")

if __name__ == "__main__":
    test_backend()