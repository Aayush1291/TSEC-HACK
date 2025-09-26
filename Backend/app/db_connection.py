import os
import pymongo
from dotenv import load_dotenv
from pymongo.errors import ConnectionFailure,ConfigurationError

load_dotenv()

url = os.getenv("MONGO_URL")

try:
    client = pymongo.MongoClient(url)
    print("URL:", url)
    print("Client:", client)
    db = client['Odoo-Hack']
    print("Database selected:", db)
    print("MongoDB connection established successfully.")
except (ConnectionError,ConnectionFailure,ConnectionFailure) as e:
    print(f"Failed to connect to MongoDB: {e}")
    db = None