from ...db_connection import db
from bson.objectid import ObjectId
from rest_framework import status

dummy_collection = db['dummy']
user_collection = db['users']
admin_collection = db['admins']
admin_collection = db['admins']
requests_collection = db['skills_requests']

def get_all_users(page=1):
    try:
        limit = 10
        skip = (page - 1) * limit

        # Count total users
        total = user_collection.count_documents({})

        # Fetch users with skip and limit, excluding password
        users_cursor = user_collection.find({}, {"password": 0}).skip(skip).limit(limit)
        users = list(users_cursor)

        if not users:
            return {"message": "No users found", "status": status.HTTP_404_NOT_FOUND}

        for user in users:
            user["id"] = str(user.pop("_id", ""))  # convert _id to id

        return {
            "data": users,
            "total": total,
            "page": page,
            "has_next": (page * limit) < total,
            "message": "Users fetched successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while fetching users",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }


def delete_user_by_id(user_id):
    try:
        if not user_id:
            return {"error": "User ID is required", "status": status.HTTP_400_BAD_REQUEST}

        # Check if user exists
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}

        # Delete user
        user_collection.delete_one({"email": user_id})

        return {"message": "User deleted successfully", "status": status.HTTP_200_OK}

    except Exception as e:
        return {"error": str(e), "message": "An error occurred while deleting user", "status": status.HTTP_500_INTERNAL_SERVER_ERROR}
    
def add_user_in_block_list(user_id):
    try:
        if not user_id:
            return {"error": "User ID is required", "status": status.HTTP_400_BAD_REQUEST}

        # Check if user exists
        user = user_collection.find_one({"email": user_id})
        if not user:
            return {"error": "User not found", "status": status.HTTP_404_NOT_FOUND}

        # Set 'blocked' to true
        user_collection.update_one(
            {"email": user_id},
            {"$set": {"blocked": True}}
        )

        return {
            "message": "User marked as blocked successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while blocking the user",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }

def get_all_requested_to(page=1, limit=10):
    try:
        # Step 1: Fetch all request records
        requests = list(requests_collection.find())
        total = len(requests)

        if total == 0:
            return {"message": "No requests found", "status": status.HTTP_404_NOT_FOUND}

        # Step 2: Pagination
        start = (page - 1) * limit
        end = start + limit
        paginated_requests = requests[start:end]

        # Step 3: Collect all requested_to user IDs in this page
        requested_to_ids = list({req["requested_to"] for req in paginated_requests})
        users_map = {
            str(user["_id"]): user
            for user in user_collection.find({"_id": {"$in": [(uid) for uid in requested_to_ids]}})
        }

        # Step 4: Attach user info
        for req in paginated_requests:
            req["id"] = str(req["_id"])
            req.pop("_id", None)
            user_id = req["requested_to"]
            user = users_map.get(str(user_id))
            if user:
                user["id"] = str(user["_id"])
                user.pop("_id", None)
                req["requested_to_user"] = user  # embed user info

        return {
            "data": paginated_requests,
            "total": total,
            "page": page,
            "has_next": end < total,
            "message": "All requests with requested-to user info fetched successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while fetching requests",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }


def get_all_requested_by(page=1, limit=10):
    try:
        # Step 1: Fetch all requests (sent by users)
        requests = list(requests_collection.find())
        total = len(requests)

        if total == 0:
            return {"message": "No requests found", "status": status.HTTP_404_NOT_FOUND}

        # Step 2: Apply pagination
        start = (page - 1) * limit
        end = start + limit
        paginated_requests = requests[start:end]

        # Step 3: Format requests
        for req in paginated_requests:
            req["id"] = str(req["_id"])
            req.pop("_id", None)

        return {
            "data": paginated_requests,
            "total": total,
            "page": page,
            "has_next": end < total,
            "message": "All requests fetched successfully",
            "status": status.HTTP_200_OK
        }

    except Exception as e:
        return {
            "error": str(e),
            "message": "An error occurred while fetching requests",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR
        }

