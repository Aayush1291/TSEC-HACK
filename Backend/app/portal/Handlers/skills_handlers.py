from ...db_connection import db
from bson.objectid import ObjectId
from rest_framework import status
import re
from datetime import datetime, timezone
from .email_handlers import send_new_skill_swap_request_email

dummy_collection = db['dummy']
user_collection = db['users']
admin_collection = db['admins']
requests_collection = db['skills_requests']
feedback_collection = db['feedbacks']


# def get_user_by_id(user_id,email):
#     try:
#         user = user_collection.find_one({"email": user_id})
#         if not user:
#             return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}
#         user["_id"] = str(user["_id"])
#         del user["password"]
#         response = {
#             "data": user,
#             "message": "User data fetched successfully",
#             "status": status.HTTP_200_OK
#         }
#         return response
#     except Exception as e:
#         return {"error": str(e), "message": "An error occurred while fetching user data","status":status.HTTP_500_INTERNAL_SERVER_ERROR}

def search_skills(skill: str, user_id: str, page: int = 1):
    try:
        if not skill:
            return {
                "error": "Skill query parameter is required",
                "status": status.HTTP_400_BAD_REQUEST
            }

        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}

        skills_wanted = set(user.get("skills_wanted", []))
        user_languages = set(user.get("languages", []))
        user_location = user.get("location", "")
        if isinstance(user_location, list):
            user_location = user_location[0] if user_location else ""
        user_availability = set(user.get("availability", []))

        regex = re.compile(f"^{re.escape(skill)}$", re.IGNORECASE)
        query = {
            "skills_offered": {"$in": [regex]},
            "privacy": "public",
            "blocked": {"$ne": True},
            "email": {"$ne": user_id}
        }

        matched_users = list(user_collection.find(query, {"password": 0}))

        if not matched_users:
            return {
                "message": "No users found with the specified skill",
                "status": status.HTTP_404_NOT_FOUND
            }

        added_ids = set()
        ordered_results = []

        def add_if_not_exists(u):
            uid = str(u.get("_id"))
            if uid and uid not in added_ids:
                user_copy = dict(u)
                user_copy["id"] = uid
                user_copy.pop("_id", None)
                ordered_results.append(user_copy)
                added_ids.add(uid)

        skill_lang_loc_avail_match = []
        skill_lang_loc_match = []
        skill_lang_match = []
        skill_match = []

        for u in matched_users:
            if "rating" not in u.keys():
                u["rating"] = {"average": 0, "count": 0}
            offered_skills = set(u.get("skills_offered", []))
            languages = set(u.get("languages", []))
            location = u.get("location", "")
            if isinstance(location, list):
                location = location[0] if location else ""
            availability = set(u.get("availability", []))

            skill_ok = bool({skill.lower()} & {s.lower() for s in offered_skills})
            lang_ok = bool(user_languages & languages)
            loc_ok = user_location == location
            avail_ok = bool(user_availability & availability)

            if skill_ok and lang_ok and loc_ok and avail_ok:
                skill_lang_loc_avail_match.append(u)
            elif skill_ok and lang_ok and loc_ok:
                skill_lang_loc_match.append(u)
            elif skill_ok and lang_ok:
                skill_lang_match.append(u)
            elif skill_ok:
                skill_match.append(u)

        for group in [
            skill_lang_loc_avail_match,
            skill_lang_loc_match,
            skill_lang_match,
            skill_match,
        ]:
            for u in group:
                add_if_not_exists(u)

        limit = 10
        total = len(ordered_results)
        start = (page - 1) * limit
        end = start + limit
        paginated_users = ordered_results[start:end]
        has_next = end < total

        return {
            "data": paginated_users,
            "total": total,
            "page": page,
            "has_next": has_next,
            "message": "Skill-based users fetched and prioritized successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while searching for skill",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }

def get_matched_users(user_id, page=1):
    try:
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}

        skills_wanted = set(user.get("skills_wanted", []))
        user_languages = set(user.get("languages", []))
        user_location = user.get("location", "")
        if isinstance(user_location, list):  # handle location as list
            user_location = user_location[0] if user_location else ""
        user_availability = set(user.get("availability", []))

        public_users = list(user_collection.find({
            "privacy": "public",
            "blocked": {"$ne": True},
            "email": {"$ne": user_id}
        }))

        added_ids = set()
        ordered_results = []

        def add_if_not_exists(u):
            uid = str(u.get("_id"))
            if uid and uid not in added_ids:
                user_copy = dict(u)
                user_copy["id"] = uid
                user_copy.pop("_id", None)
                user_copy.pop("password", None)
                ordered_results.append(user_copy)
                added_ids.add(uid)

        skill_match = []
        skill_lang_match = []
        skill_lang_loc_match = []
        skill_lang_loc_avail_match = []

        for u in public_users:
            if "rating" not in u.keys():
                u["rating"] = {"average": 0, "count": 0}
            offered_skills = set(u.get("skills_offered", []))
            languages = set(u.get("languages", []))
            location = u.get("location", "")
            if isinstance(location, list):
                location = location[0] if location else ""
            availability = set(u.get("availability", []))

            skill_ok = bool(skills_wanted & offered_skills)
            lang_ok = bool(user_languages & languages)
            loc_ok = user_location == location
            avail_ok = bool(user_availability & availability)

            if skill_ok and lang_ok and loc_ok and avail_ok:
                skill_lang_loc_avail_match.append(u)
            elif skill_ok and lang_ok and loc_ok:
                skill_lang_loc_match.append(u)
            elif skill_ok and lang_ok:
                skill_lang_match.append(u)
            elif skill_ok:
                skill_match.append(u)

        for group in [
            skill_lang_loc_avail_match,
            skill_lang_loc_match,
            skill_lang_match,
            skill_match,
        ]:
            for u in group:
                add_if_not_exists(u)

        for u in public_users:
            uid = str(u.get("_id"))
            if uid and uid not in added_ids:
                add_if_not_exists(u)

        # ✅ PAGINATION
        limit = 10
        total = len(ordered_results)
        start = (page - 1) * limit
        end = start + limit
        paginated_users = ordered_results[start:end]
        has_next = end < total

        return {
            "data": paginated_users,
            "total": total,
            "page": page,
            "has_next": has_next,
            "message": "Users fetched and prioritized successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while fetching user data",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }

def send_request(data):
    try:
        user_id = data.get("user_id")
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}
        print("USER FOUND")
        if not data.get("requested_to") or not data.get("skills_offered") or not data.get("skills_wanted") or not data.get("message"):
            return {"error": "All fields are required", "status": status.HTTP_400_BAD_REQUEST}
        print("DATA VALIDATION PASSED")
        requested_to = data.get("requested_to")
        user = user_collection.find_one({"email": requested_to})
        if not user:
            return {"error": "Requested user not found", "status": status.HTTP_404_NOT_FOUND}
        print("REQUESTED USER FOUND")

        request_data = {
            "requested_by": user_id,
            "requested_to": requested_to,
            "skills_offered": data.get("skills_offered"),
            "skills_wanted": data.get("skills_wanted"),
            "message": data.get("message", ""),
            "status": "pending",
            "created_at": datetime.now(timezone.utc)
        }
        print("REQUEST DATA PREPARED")
        
        response = requests_collection.insert_one(request_data)
        
        if response.inserted_id is None:
            return {"error": "Failed to send request", "status": status.HTTP_500_INTERNAL_SERVER_ERROR}
        skill_swap_data = requests_collection.find_one({"_id": response.inserted_id})
        skill_swap_data["_id"] = str(skill_swap_data["_id"])
        send_new_skill_swap_request_email(
            skill_swap_data,
        )    
        return {"message": "Request sent successfully", "status": status.HTTP_200_OK}

    except Exception as e:
        return {"error": str(e), "message": "An error occurred while sending request","status":status.HTTP_500_INTERNAL_SERVER_ERROR}
    

# pending, accepted, rejected, blacklisted

def get_skills_requests(user_id: str):
    try:
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {
                "error": "User not found",
                "status": status.HTTP_404_NOT_FOUND
            }

        # Fetch all requests where user is either sender or receiver
        requests = list(requests_collection.find({
            "$or": [
                {"requested_to": user_id},
                {"requested_by": user_id}
            ]
        }))
        print("REQUESTS FOUND:", len(requests))

        grouped_requests = {
            "pending": [],
            "sent": [],
            "active": [],
            "completed": [],
            "rejected":[]
        }

        for request in requests:
            requested_by = request.get("requested_by")
            requested_to = request.get("requested_to")
            request_status = request.get("status", "").lower()

            # Add requested_by_name
            requester_user = user_collection.find_one(
                {"email": requested_by},
                {"first_name": 1, "last_name": 1}
            )
            if requester_user:
                request["requested_by_name"] = (
                    requester_user.get("first_name", "") + " " + requester_user.get("last_name", "")
                ).strip()
            else:
                request["requested_by_name"] = "Unknown User"

            request["_id"] = str(request["_id"])

            # Grouping logic
            if request_status == "pending":
                if requested_to == user_id:
                    grouped_requests["sent"].append(request)
                elif requested_by == user_id:
                    grouped_requests["pending"].append(request)
            elif request_status == "accepted":
                grouped_requests["active"].append(request)
            elif request_status == "completed":
                grouped_requests["completed"].append(request)
            elif request_status == "rejected":
                grouped_requests["rejected"].append(request)

        return {
            "data": grouped_requests,
            "message": "Requests grouped by category fetched successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while fetching requests",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }

def update_skill_request(user_id: str, request_id: str,newStatus: str):
    try:
        
        request_data = requests_collection.find_one({"_id": ObjectId(request_id), "requested_to": user_id})
        if not request_data:
            return {"error": "Request not found or does not belong to the user", "status": status.HTTP_404_NOT_FOUND}

        requests_collection.update_one(
            {"_id": ObjectId(request_id)},
            {"$set": {"status": newStatus, "updated_at": datetime.now(timezone.utc)}}
        )

        return {"message": "Request accepted successfully", "status": status.HTTP_200_OK}

    except Exception as e:
        return {"error": str(e), "message": "An error occurred while accepting the request", "status": status.HTTP_500_INTERNAL_SERVER_ERROR}
    
    
def submit_feedback(data):
    try:
        if data.get("rating") is None or type(data["rating"]) != int or not (1 <= data["rating"] <= 5):
            return {
                "error": "Rating must be between 1 and 5 and a number",
                "status": status.HTTP_400_BAD_REQUEST
            }
        data["timestamp"] = datetime.now(timezone.utc)
        del data["email"]
        feedback_collection.insert_one(data)

        
        ratings = feedback_collection.find({"given_to": data["given_to"]}, {"rating": 1})
        total = 0
        count = 0
        for r in ratings:
            total += r.get("rating", 0)
            count += 1

        if count > 0:
            average = round(total / count, 2)
        else:
            average = 0

        user_collection.update_one(
            {"email": data["given_to"]},
            {"$set": {
                "rating": {
                    "average": average,
                    "count": count
                }
            }}
        )

        return {
            "message": "Feedback submitted and rating updated",
            "average_rating": average,
            "total_feedbacks": count,
            "status": status.HTTP_201_CREATED
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "Failed to submit feedback",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }
