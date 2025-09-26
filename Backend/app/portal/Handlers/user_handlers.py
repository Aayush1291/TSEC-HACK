from ...db_connection import db
from bson.objectid import ObjectId
from rest_framework import status

dummy_collection = db['dummy']
user_collection = db['users']
admin_collection = db['admins']
admin_collection = db['admins']

def status_check():
    try:
        return {"status": "ok"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

def get_user_by_id(user_id,email):
    try:
        user = user_collection.find_one({"email": user_id})
        if not user:
            user = admin_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}
        
        user["_id"] = str(user["_id"])
        del user["password"]
        response = {
            "data": user,
            "message": "User data fetched successfully",
            "status": status.HTTP_200_OK
        }
        return response
    except Exception as e:
        return {"error": str(e), "message": "An error occurred while fetching user data","status":status.HTTP_500_INTERNAL_SERVER_ERROR}

def update_user_profile(user_id, email, data):
    try:
        if not data.get("first_name") or not data.get("last_name") or not data.get("privacy") or not data.get("skills_offered") or not data.get("skills_wanted") or not data.get("availability") or not data.get("location") or not data.get("languages"):
            return {"error": "All fields are required", "status": status.HTTP_400_BAD_REQUEST}
        
        if "password" in data.keys():
            return {"error": "Email and password cannot be updated through this endpoint", "status": status.HTTP_400_BAD_REQUEST}
        
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}
        data["dataRequired"] = False
        user_collection.update_one({"email":email}, {"$set": data})
        
        return {"message": "Profile updated successfully", "status": status.HTTP_200_OK}
    except Exception as e:
        return {"error": str(e), "message": "An error occurred while updating profile", "status": status.HTTP_500_INTERNAL_SERVER_ERROR}