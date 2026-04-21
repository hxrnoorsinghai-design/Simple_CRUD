import asyncio
from app.database import AsyncSessionLocal
from app.schemas.user import UserCreate
from app.services.user_service import create_user

async def main():
    async with AsyncSessionLocal() as session:
        user_data = UserCreate(username="testuser4", email="test4@test.com", password="testpassword")
        try:
            user = await create_user(session, user_data)
            print('Success!', user)
        except Exception as e:
            import traceback
            traceback.print_exc()

asyncio.run(main())
