import asyncio
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_register():
    response = client.post(
        "/auth/register",
        json={"username": "testuser5", "email": "test5@test.com", "password": "testpassword"},
    )
    print("Status:", response.status_code)
    print("Response:", response.json())

test_register()
