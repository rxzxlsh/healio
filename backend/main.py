from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from bson import ObjectId
from datetime import datetime
import pymongo
import base64
import numpy as np
from PIL import Image
import io
import face_recognition

app = FastAPI()

# ⚠️ Remember to restrict this in production!
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Connect to MongoDB
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["healio"]
users_collection = db["users"]

# 🔥 Smart Schedule Auto-Updater
def update_schedule_status(schedule):
    now = datetime.now().strftime("%I:%M %p")

    for item in schedule:
        if item["time"] < now:
            item["status"] = "done"
        elif item["time"] == now:
            item["status"] = "now"
        else:
            item["status"] = "pending"

    return schedule

# ✅ Backend endpoint for live updates
@app.get("/api/user/{user_id}")
def get_user(user_id: str):
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
        if user:
            user["_id"] = str(user["_id"]) # Convert for JSON
            # Auto-update the schedule status
            user["schedule"] = update_schedule_status(user.get("schedule", []))
            return user
        return {"error": "User not found"}
    except Exception as e:
        return {"error": f"Invalid ID format: {e}"}

# Login Request Model
class LoginRequest(BaseModel):
    image: str

from bson import ObjectId
from datetime import datetime

# 1. The helper function to check times
def update_schedule_status(schedule):
    now = datetime.now().strftime("%I:%M %p")
    for item in schedule:
        if item["time"] < now:
            item["status"] = "done"
        elif item["time"] == now:
            item["status"] = "now"
        else:
            item["status"] = "pending"
    return schedule

# 2. The missing route that React is desperately looking for
@app.get("/api/user/{user_id}")
def get_user(user_id: str):
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id)})
        if user:
            user["_id"] = str(user["_id"]) # Convert for JSON
            # Auto-update the schedule status
            user["schedule"] = update_schedule_status(user.get("schedule", []))
            return user
        return {"error": "User not found"}
    except Exception as e:
        return {"error": f"Invalid ID format: {e}"}
    

# ✅ Face ID Login Endpoint
@app.post("/api/login")
def login(request: LoginRequest):
    try:
        # 1. Clean the base64 string from React
        encoded_data = request.image.split(',')[1] if ',' in request.image else request.image
        
        # 2. Convert base64 string back into a readable image format
        image_bytes = base64.b64decode(encoded_data)
        img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        img_np = np.array(img)

        # 3. Find the face in the webcam picture
        unknown_encodings = face_recognition.face_encodings(img_np)

        if len(unknown_encodings) == 0:
            return {"status": "error", "message": "No face detected in frame. Need better lighting?"}

        unknown_encoding = unknown_encodings[0]

        # 4. Fetch ALL users from the MongoDB database
        all_users = users_collection.find({})

        # 5. Loop through the database and check every face
        for user in all_users:
            if "face_encoding" in user:
                known_encoding = np.array(user["face_encoding"])
                
                # Check if the webcam face matches THIS specific user's face
                matches = face_recognition.compare_faces([known_encoding], unknown_encoding, tolerance=0.55)

                if matches[0]:
                    # SUCCESS! We found who it is. Format data and send to React.
                    print(f"✅ Match found: {user['name']}")
                    user["_id"] = str(user["_id"])
                    user["schedule"] = update_schedule_status(user.get("schedule", []))
                    return {"status": "success", "user": user}
        
        # If the loop finishes and nobody matched:
        print("❌ Face did not match anyone in the database.")
        return {"status": "error", "message": "User not recognized."}

    except Exception as e:
        print(f"Login Crash: {e}")
        return {"status": "error", "message": "Backend failed to process image."}