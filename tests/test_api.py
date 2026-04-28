from fastapi.testclient import TestClient
from src.api.main import app

client = TestClient(app)

def test_read_root():
    # Simulate a GET request to the home endpoint
    response = client.get("/")
    
    # Assert that the API successfully returns a 200 OK status
    assert response.status_code == 200
    
    # Assert that we are receiving HTML instead of JSON
    assert "text/html" in response.headers["content-type"]
    
    # Assert that the HTML contains the title of our dashboard
    assert "Driver Fatigue Monitor" in response.text