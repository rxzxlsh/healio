# seed_db.py
import pymongo
import face_recognition
import numpy as np

# Connect to local Mongo
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["DeskBuddy"]
users_col = db["Users"]

# 1. Load your image and get the encoding
print("Processing face encoding...")
image = face_recognition.load_image_file("my_face.jpg") # MAKE SURE THIS FILE EXISTS
encoding = face_recognition.face_encodings(image)[0]

# 2. Create the user profile (Change to 'athlete' to test the other mode)
user_data = {
    "name": "Aryan",
    "profile_type": "elderly", # or "athlete"
    "face_encoding": encoding.tolist(), # Convert numpy array to list for MongoDB
    "inventory": {
        "Blue Heart Pill": {"current": 4, "max": 30, "color": "blue"},
        "Yellow Vitamin": {"current": 45, "max": 60, "color": "yellow"}
    }
}

# 3. Insert into DB
users_col.delete_many({}) # Clear old data
users_col.insert_one(user_data)
print("Database seeded successfully!")