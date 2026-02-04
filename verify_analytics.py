import requests
import json
import time

BASE_URL = "http://localhost:9090/api/v1"
LOGIN_URL = f"{BASE_URL}/auth/login"
NEWS_URL = f"{BASE_URL}/news"
ANALYTICS_TRACK_URL = f"{BASE_URL}/analytics/track"
ANALYTICS_TOP_URL = f"{BASE_URL}/analytics/top-articles"

EMAIL = "admin@befapress.com"
PASSWORD = "Admin@123"

def run_verification():
    print("=== BEFA Press Analytics Verification ===")
    
    # 1. Login
    print(f"[1] Logging in as {EMAIL}...")
    try:
        res = requests.post(LOGIN_URL, json={"email": EMAIL, "password": PASSWORD})
        if res.status_code != 200:
            print(f"Login failed: {res.text}")
            return
        token = res.json()["token"]
        print("Login successful.")
        headers = {"Authorization": f"Bearer {token}"}
    except Exception as e:
        print(f"Login error: {e}")
        return

    # 2. Get a News Article
    print("[2] Fetching a valid news article...")
    res = requests.get(NEWS_URL, params={"size": 1})
    if res.status_code != 200:
        print(f"Failed to fetch news: {res.text}")
        return
    
    data = res.json()
    items = data.get("content", [])
    if not items:
        print("No news articles found to test with.")
        return
    
    article = items[0]
    article_id = article["id"]
    article_title = article["title"]
    print(f"Target Article: ID={article_id}, Title='{article_title}'")

    # 3. Simulate Page Hits
    print("[3] Simulating 5 Page Hits...")
    for i in range(5):
        payload = {
            "entityType": "NEWS",
            "entityId": article_id,
            "sessionId": f"test-session-{time.time()}", # Unique sessions just in case
            "referrer": "http://test-verification.com",
            "language": "en"
        }
        res = requests.post(ANALYTICS_TRACK_URL, json=payload, headers=headers)
        if res.status_code != 200:
            print(f"Hit {i+1} failed: {res.status_code}")
        else:
            print(f"Hit {i+1} recorded.")
        time.sleep(0.1)

    # 4. Verify Top Articles
    print("[4] Verifying Dashboard Data...")
    res = requests.get(ANALYTICS_TOP_URL, params={"period": "today"}, headers=headers)
    
    if res.status_code != 200:
        print(f"Failed to fetch top articles: {res.text}")
        return
    
    top_articles = res.json()
    found = False
    for item in top_articles:
        if item["id"] == article_id:
            print(f"SUCCESS! Found article in Top Articles.")
            print(f" - Title: {item['title']}")
            print(f" - Views: {item['views']} (Expected >= 5)")
            print(f" - Date: {item.get('publishedAt')}")
            found = True
            break
            
    if not found:
        print("FAILURE: Article not found in Top Articles list.")
        print("Current Top list:", json.dumps(top_articles, indent=2))
    else:
        print("=== VERIFICATION PASSED ===")

if __name__ == "__main__":
    run_verification()
