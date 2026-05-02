from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pymongo
import pyttsx3
import threading
import base64
import numpy as np
import cv2
import face_recognition

app = FastAPI(title="DeskBuddy API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],  
    allow_headers=["*"],
)

# --- Database & Face Setup ---
known_encodings = []
known_users = []

try:
    client = pymongo.MongoClient("mongodb://localhost:27017/")
    db = client["DeskBuddy"]
    users_collection = db["Users"]
    print("✅ Connected to MongoDB")
    
    # Load users into memory on startup
    for u in users_collection.find():
        if "face_encoding" in u:
            known_encodings.append(np.array(u["face_encoding"]))
            # Remove MongoDB's un-serializable ObjectId before storing
            u["_id"] = str(u["_id"]) 
            known_users.append(u)
    print(f"👤 Loaded {len(known_users)} users for recognition.")
except Exception as e:
    print(f"❌ DB Error: {e}")

# --- Audio Engine Setup ---
engine = pyttsx3.init()
engine.setProperty('rate', 150)
is_speaking = False

class SpeechRequest(BaseModel):
    text: str

class ImageRequest(BaseModel):
    image: str

# --- API Endpoints ---
@app.get("/")
def health_check():
    return {"status": "DeskBuddy Backend is running!"}

@app.post("/api/speak")
def speak(req: SpeechRequest):
    global is_speaking
    def run_tts():
        global is_speaking
        is_speaking = True
        engine.say(req.text)
        engine.runAndWait()
        is_speaking = False

    if not is_speaking:
        threading.Thread(target=run_tts, daemon=True).start()
        return {"status": "success", "message": "Speaking"}
    return {"status": "busy"}

@app.post("/api/login")
def login(req: ImageRequest):
    print("📸 Received image from React!")
    if len(known_encodings) == 0:
        print("❌ No users in database.")
        return {"status": "error", "message": "No users in database."}

    try:
        # 1. Decode the image
        encoded_data = req.image.split(',')[1]
        nparr = np.frombuffer(base64.b64decode(encoded_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # 2. Convert for face_recognition
        rgb_small_frame = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # 3. Find faces
        face_locations = face_recognition.face_locations(rgb_small_frame)
        print(f"👀 Found {len(face_locations)} face(s) in the picture.")

        if len(face_locations) == 0:
            return {"status": "scanning", "message": "No face detected"}

        face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)

        # 4. Compare faces (I loosened the tolerance to 0.6 just in case)
        for face_encoding in face_encodings:
            matches = face_recognition.compare_faces(known_encodings, face_encoding, tolerance=0.6)
            face_distances = face_recognition.face_distance(known_encodings, face_encoding)
            
            print(f"📊 Math scores: {face_distances} (Needs to be under 0.6 to pass)")

            if True in matches:
                match_index = matches.index(True)
                user_data = known_users[match_index]
                print(f"✅ Match found: {user_data.get('name')}")
                
                speak(SpeechRequest(text=f"Welcome back, {user_data.get('name', 'User')}"))
                return {"status": "success", "user": user_data}

        print("❌ Face found, but does not match database.")
        return {"status": "scanning", "message": "No match yet"}
        
    except Exception as e:
        print(f"🚨 ERRROR: {e}")
        return {"status": "scanning"}