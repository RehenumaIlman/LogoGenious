# test_generation.py
from logo_generator import advanced_logo_generator
import requests
import json

def test_logo_generation():
    print("🧪 Testing logo generation...")
    
    # Test prompts
    test_prompts = [
        "tech startup logo",
        "coffee shop emblem", 
        "fitness brand symbol",
        "eco friendly company logo",
        "restaurant badge"
    ]
    
    for prompt in test_prompts:
        print(f"\n🔍 Testing: {prompt}")
        try:
            logo_url = advanced_logo_generator.generate_logo(prompt, 256, 256, 15)
            if logo_url:
                print(f"✅ Success - Generated logo URL length: {len(logo_url)}")
            else:
                print("❌ Failed to generate logo")
        except Exception as e:
            print(f"❌ Error: {e}")

def test_api_endpoint():
    print("\n🌐 Testing API endpoint...")
    try:
        response = requests.post(
            'http://localhost:8000/generate_logo',
            json={
                'prompt': 'modern tech logo',
                'width': 512,
                'height': 512,
                'steps': 20
            }
        )
        print(f"✅ API Response: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"📦 Success: {data.get('success')}")
            if data.get('success'):
                print(f"🖼️ Logo URL generated: {len(data.get('logo_url', ''))} chars")
    except Exception as e:
        print(f"❌ API test failed: {e}")

if __name__ == "__main__":
    test_logo_generation()
    test_api_endpoint()