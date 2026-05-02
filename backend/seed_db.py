import pymongo
import face_recognition
import numpy as np

# Connect to MongoDB
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["healio"]
users_collection = db["users"]

print("Processing face encoding from my_face.jpg...")
try:
    image = face_recognition.load_image_file("my_face.jpg")
    encodings = face_recognition.face_encodings(image)
    if len(encodings) == 0:
        print("Error: No face found in my_face.jpg")
        exit()
    encoding = encodings[0]
except Exception as e:
    print(f"Error loading image: {e}")
    exit()

# The full, rich profile data
user_data = {
    "name": "Aryan",
    "profile_type": "elderly",
    "face_encoding": encoding.tolist(),
    
    "inventory": {
        "Blue Heart Pill": {"current": 4, "max": 30, "color": "blue"},
        "Yellow Vitamin": {"current": 45, "max": 60, "color": "yellow"}
    },
    
    # ✅ THIS IS WHAT THE DASHBOARD IS WAITING FOR
    "schedule": [
        {"time": "06:00 AM", "dose": "Metoprolol", "status": "done"},
        {"time": "08:00 AM", "dose": "Metformin", "status": "now"},
        {"time": "12:00 PM", "dose": "Aspirin", "status": "pending"}
    ],
    
    "stats": {
        "adherence": 94,
        "on_time": 28,
        "missed": 2
    }
}

print("Dropping existing users...")
users_collection.delete_many({})

print("Seeding database...")
users_collection.insert_one(user_data)
print("Database seeded successfully! ✅")