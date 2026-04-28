from fastapi.testclient import TestClient
from src.api.main import app

# Create a mock client to talk to your API
client = TestClient(app)

def test_read_root():
    # Simulate a GET request to the home endpoint
    response = client.get("/")
    
    # Assert that the API successfully returns a 200 OK status
    assert response.status_code == 200
    
    # Assert that the correct JSON message is returned
    assert response.json() == {"status": "online", "message": "API is running. Connect via /ws/stream."}