import pymongo
import face_recognition
import numpy as np

# Connect to MongoDB
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["healio"]
users_collection = db["users"]

# ⚠️ CHANGE THIS to the name of the new photo you saved!
IMAGE_FILE = "patient_two.jpg" 

print(f"Processing face encoding for {IMAGE_FILE}...")
try:
    image = face_recognition.load_image_file(IMAGE_FILE)
    encodings = face_recognition.face_encodings(image)
    if len(encodings) == 0:
        print(f"Error: No face found in {IMAGE_FILE}")
        exit()
    encoding = encodings[0]
except Exception as e:
    print(f"Error loading image: {e}")
    exit()

# The full, rich profile data for the NEW patient
new_patient_data = {
    "name": "Yuval Bhardwaj",
    "profile_type": "elderly",
    "face_encoding": encoding.tolist(),
    
    # Custom schedule for Sarah
    "schedule": [
        {"time": "09:00 AM", "dose": "Lisinopril (Blood Pressure)", "status": "pending"},
        {"time": "02:00 PM", "dose": "Calcium Supplement", "status": "pending"},
        {"time": "08:00 PM", "dose": "Melatonin", "status": "pending"}
    ],
    
    # Custom stats
    "stats": {
        "adherence": 82,
        "on_time": 14,
        "missed": 4
    },

    # Custom Health Trends
    "health_trend": [
        {"day": "Mon", "adherence": 70, "bp_sys": 145},
        {"day": "Tue", "adherence": 80, "bp_sys": 140},
        {"day": "Wed", "adherence": 75, "bp_sys": 142},
        {"day": "Thu", "adherence": 90, "bp_sys": 135},
        {"day": "Fri", "adherence": 85, "bp_sys": 138},
        {"day": "Sat", "adherence": 82, "bp_sys": 139},
        {"day": "Sun", "adherence": 82, "bp_sys": 139},
    ],

    # Custom Symptoms
    "symptoms": [
        {"date": "Today, 8:00 AM", "issue": "Fatigue", "severity": "Medium"}
    ],

    # Custom Records
    "records": [
        {"type": "Diagnosis", "detail": "Hypertension", "date": "Mar 2021"},
        {"type": "Allergy", "detail": "Latex", "date": "1998"}
    ]
}

# Notice we DO NOT have delete_many() here. We just add the new person!
print("Adding new patient to database...")
users_collection.insert_one(new_patient_data)
print(f"Successfully added {new_patient_data['name']}! ✅")