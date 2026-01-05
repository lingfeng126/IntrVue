import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def main():
    mongo_url = os.getenv("MONGO_URL", "mongodb://localhost:27017")
    print(f"Connecting to: {mongo_url}")
    client = AsyncIOMotorClient(mongo_url)
    try:
        # Try to list database names
        dbs = await client.list_database_names()
        print(f"Databases: {dbs}")
        
        # Try to insert and find a document
        db = client.test_db
        collection = db.test_collection
        await collection.insert_one({"test": "data"})
        doc = await collection.find_one({"test": "data"})
        print(f"Found doc: {doc}")
        
        # Clean up
        await collection.delete_one({"test": "data"})
        print("Connection successful!")
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    asyncio.run(main())
