from ...db_connection import db
from dotenv import load_dotenv
import datetime
import secrets
import hashlib
import requests
donor_collection = db['donor']
admin_collection = db['admin']
agency_collection = db['agency']
agency_request_collection = db['agency_requests']
hospitals_collection = db['hospital']
event_collection = db['blood_donation_events']
hospoital_request_collection = db['hospital_requests']

def request_agency(data):
    print("Requesting agency with data:", data)
    required_fields = ["name", "email", "phone", "address", "contact_person", "license_number", "established_year", "blood_types_needed"]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    if agency_request_collection.find_one({"email": data.get("email")}) is not None:
        return {
            "success": False,
            "message": "An agency request with this email already exists."
        }

    if agency_collection.find_one({"email": data.get("email")}) is not None:
        return {
            "success": False,
            "message": "Email already registered as an agency."
        }

    agency_request_collection.insert_one({
        "name": data.get("name"),
        "email": data.get("email"),
        "phone": data.get("phone"),
        "address": data.get("address"),
        "contact_person": data.get("contact_person"),
        "license_number": data.get("license_number"),
        "established_year": data.get("established_year"),
        "blood_types_needed": data.get("blood_types_needed"),
        "website": data.get("website"),
        "requested_at": datetime.datetime.now(datetime.timezone.utc),
        "status": "pending"
    })
    print("Agency request inserted into the database.")
    return {
        "success": True,
        "message": "Agency request submitted successfully."
    }

def request_hospital(data):
    print("Requesting hospital with data:", data)
    required_fields = ["name", "email", "phone", "address", "contact_person", "license_number", "established_year"]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    if hospoital_request_collection.find_one({"email": data.get("email")}) is not None:
        return {
            "success": False,
            "message": "A hospital request with this email already exists."
        }

    if hospitals_collection.find_one({"email": data.get("email")}) is not None:
        return {
            "success": False,
            "message": "Email already registered as a hospital."
        }

    hospoital_request_collection.insert_one({
        "name": data.get("name"),
        "email": data.get("email"),
        "phone": data.get("phone"),
        "address": data.get("address"),
        "contact_person": data.get("contact_person"),
        "license_number": data.get("license_number"),
        "established_year": data.get("established_year"),
        "website": data.get("website"),
        "requested_at": datetime.datetime.now(datetime.timezone.utc),
        "status": "pending"
    })
    print("Hospital request inserted into the database.")
    return {
        "success": True,
        "message": "Hospital request submitted successfully."
    }
    
def register_hospital(data):
    try:
        hospital_request_data = hospoital_request_collection.find_one({"email": data.get("email")})
        if hospital_request_data is None:
            return {"success": False, "message": "Hospital request does not exist."}
        
        # Check if email already exists
        if hospitals_collection.find_one({"email": data.get("email")}):
            return {"success": False, "message": "Email already registered."}

        # update status in request
        hospoital_request_collection.update_one(
            {"email": data.get("email")},
            {"$set": {"status": "approved", "approved_at": datetime.datetime.utcnow()}}
        )
        # Generate a random password
        password = secrets.token_urlsafe(12)
        hashed_password = hashlib.sha256(password.encode()).hexdigest()

        # Insert new hospital with credentials
        hospitals_collection.insert_one({
            "name": hospital_request_data.get("name"),
            "email": hospital_request_data.get("email"),
            "phone": hospital_request_data.get("phone"),
            "address": hospital_request_data.get("address"),
            "created_at": datetime.datetime.utcnow(),
            "password": hashed_password
        })

        return {
            "success": True,
            "message": "Hospital registered successfully.",
            "email": hospital_request_data.get("email"),
            "password": password
        }
    
    except Exception as e:
        return {"success": False, "error": str(e)}

def register_agency(data):
    try:
        agency_request_data = agency_request_collection.find_one({"email": data.get("email")})
        if agency_request_data is None:
            return {"success": False, "message": "Agency request does not exist."}
        
        # Check if email already exists
        if agency_collection.find_one({"email": data.get("email")}):
            return {"success": False, "message": "Email already registered."}

        # update status in request
        agency_request_collection.update_one(
            {"email": data.get("email")},
            {"$set": {"status": "approved", "approved_at": datetime.datetime.utcnow()}}
        )
        # Generate a random password
        password = secrets.token_urlsafe(12)
        hashed_password = hashlib.sha256(password.encode()).hexdigest()

        # Insert new agency with credentials
        agency_collection.insert_one({
            "name": agency_request_data.get("name"),
            "email": agency_request_data.get("email"),
            "phone": agency_request_data.get("phone"),
            "address": agency_request_data.get("address"),
            "created_at": datetime.datetime.utcnow(),
            "password": hashed_password
        })

        return {
            "success": True,
            "message": "Agency registered successfully.",
            "email": agency_request_data.get("email"),
            "password": password
        }
    
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def geocode_address(address, pincode=None):
    """
    Geocode the address + pincode using OpenStreetMap Nominatim API.
    If the address is too specific and not found, try using just area/city + pincode.
    """
    try:
        # Only append pincode if not already in the address
        full_address = f"{address}" if not pincode else f"{address}, {pincode}"
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": full_address,
            "format": "json",
            "limit": 1
        }
        response = requests.get(url, params=params, headers={"User-Agent": "blood-donation-app"})
        response.raise_for_status()
        results = response.json()
        if results:
            lat = float(results[0]["lat"])
            lon = float(results[0]["lon"])
            return {"type": "Point", "coordinates": [lon, lat]}
        
        # Fallback: use just city + pincode (strip specific building)
        if "," in address:
            city_part = ",".join(address.split(",")[-2:]).strip()  # last 2 parts
            fallback_address = f"{city_part}, {pincode}" if pincode else city_part
            params["q"] = fallback_address
            response = requests.get(url, params=params, headers={"User-Agent": "blood-donation-app"})
            response.raise_for_status()
            results = response.json()
            if results:
                lat = float(results[0]["lat"])
                lon = float(results[0]["lon"])
                return {"type": "Point", "coordinates": [lon, lat]}

        return None
    except Exception as e:
        print("Geocoding failed:", e)
        return None

def create_blood_donation_event(data):
    required_fields = [
        "agency_id", "event_name", "date", "start_time", "end_time",
        "location", "contact_person", "contact_phone", "description", "pincode"
    ]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    event_collection = db['blood_donation_events']

    # Geocode event location
    geo_location = geocode_address(data.get("location"), data.get("pincode"))

    event_data = {
        "agency_id": data.get("agency_id"),
        "event_name": data.get("event_name"),
        "date": data.get("date"),
        "start_time": data.get("start_time"),
        "end_time": data.get("end_time"),
        "location": data.get("location"),
        "pincode": int(data.get("pincode")),
        "contact_person": data.get("contact_person"),
        "contact_phone": data.get("contact_phone"),
        "description": data.get("description"),
        "created_at": datetime.datetime.utcnow(),
        "status": "scheduled",
        "geo_location": geo_location
    }

    # Optional: store separate latitude and longitude
    if geo_location:
        event_data["latitude"] = geo_location["coordinates"][1]
        event_data["longitude"] = geo_location["coordinates"][0]

    result = event_collection.insert_one(event_data)

    event_data["_id"] = str(result.inserted_id)
    event_data["created_at"] = event_data["created_at"].isoformat()

    return {
        "success": True,
        "message": "Blood donation event scheduled successfully.",
        "event": event_data
    }

def get_all_agency_request():
    agency_requests = list(agency_request_collection.find())
    for request in agency_requests:
        request["_id"] = str(request["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": agency_requests
    }
    
def get_all_agencies():
    agencies = list(agency_collection.find())
    for agency in agencies:
        agency["_id"] = str(agency["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": agencies
    }

def get_all_hospitals():
    hospitals = list(hospitals_collection.find())
    for hospital in hospitals:
        hospital["_id"] = str(hospital["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": hospitals
    }

def get_all_donors():
    donors = list(donor_collection.find())
    for donor in donors:
        donor["_id"] = str(donor["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": donors
    }

def get_all_events():
    event_collection = db['blood_donation_events']
    events = list(event_collection.find())
    for event in events:
        event["_id"] = str(event["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": events
    }

def get_all_agency_requests():
    requests = list(agency_request_collection.find())
    for request in requests:
        request["_id"] = str(request["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": requests
    }

def get_all_hospital_requests():
    requests = list(hospoital_request_collection.find())
    for request in requests:
        request["_id"] = str(request["_id"])  # Convert ObjectId to string for JSON serialization
    return {
        "success": True,
        "data": requests
    }
