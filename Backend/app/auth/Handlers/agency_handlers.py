from ...db_connection import db
from dotenv import load_dotenv
import datetime
import secrets
import hashlib
import requests
from bson import ObjectId
import google.generativeai as genai
from datetime import date
from math import radians, sin, cos, sqrt, atan2
import os
donor_collection = db['donor']
admin_collection = db['admin']
agency_collection = db['agency']
agency_request_collection = db['agency_requests']
hospitals_collection = db['hospital']
event_collection = db['blood_donation_events']
hospoital_request_collection = db['hospital_requests']
donation_record_collection = db['donation_records']
redeem_collection = db['redeem_records']
contract_collection = db['contracts']
genai.configure(api_key="AIzaSyD4puQTVM_QdpxGPDM0xSq5IbcW7TsmLuA")
model = genai.GenerativeModel('gemini-2.5-pro')
def request_agency(data):
    print("Requesting agency with data:", data)
    required_fields = ["name", "email", "phone", "address", "contact_person", "license_number", "established_year"]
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
        "pincode": int(data.get("pincode")),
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

def get_lat_long_from_address(address, pincode):
    try:
        # Use Nominatim (OpenStreetMap) free API
        url = f"https://nominatim.openstreetmap.org/search"
        params = {
            "q": f"{address}, {pincode}, India",
            "format": "json",
            "limit": 1
        }
        headers = {"User-Agent": "hospital-registration-app"}

        response = requests.get(url, params=params, headers=headers)
        data = response.json()

        if data and len(data) > 0:
            lat = float(data[0]["lat"])
            lon = float(data[0]["lon"])
            return {"type": "Point", "coordinates": [lon, lat]}  # GeoJSON format
        else:
            return None
    except Exception:
        return None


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

        # Get geo_location
        geo_location = get_lat_long_from_address(
            hospital_request_data.get("address"),
            hospital_request_data.get("pincode")
        )

        # Insert new hospital with credentials + geo_location
        hospitals_collection.insert_one({
            "name": hospital_request_data.get("name"),
            "email": hospital_request_data.get("email"),
            "phone": hospital_request_data.get("phone"),
            "address": hospital_request_data.get("address"),
            "pincode": int(hospital_request_data.get("pincode")),
            "geo_location": geo_location,   # <-- Added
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
            "password": hashed_password,
            "inventory": {
                "O+": 0,
                "O-": 0,
                "A+": 0,
                "A-": 0,
                "B+": 0,
                "B-": 0,
                "AB+": 0,
                "AB-": 0
            }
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
    print("Creating blood donation event with data:", data)
    required_fields = [
        "agency_email", "event_name", "date", "start_time", "end_time",
        "location", "contact_person", "contact_phone", "description", "pincode"
    ]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        print("Missing required fields:", missing_fields)
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    event_collection = db['blood_donation_events']

    # Geocode event location
    geo_location = geocode_address(data.get("location"), data.get("pincode"))
    print("Geocoded location:", geo_location)

    # Parse date and time fields to datetime objects (timezone-aware UTC)
    try:
        # Assume input format: date="YYYY-MM-DD", time="HH:MM" (24h)
        date_str = data.get("date")
        start_time_str = data.get("start_time")
        end_time_str = data.get("end_time")

        # Combine date and time, parse as UTC
        start_datetime = datetime.datetime.strptime(
            f"{date_str} {start_time_str}", "%Y-%m-%d %H:%M"
        ).replace(tzinfo=datetime.timezone.utc)
        end_datetime = datetime.datetime.strptime(
            f"{date_str} {end_time_str}", "%Y-%m-%d %H:%M"
        ).replace(tzinfo=datetime.timezone.utc)
        date_obj = datetime.datetime.strptime(date_str, "%Y-%m-%d").replace(tzinfo=datetime.timezone.utc)
    except Exception as e:
        print("Datetime parsing error:", e)
        return {
            "success": False,
            "message": "Invalid date or time format. Expected date: YYYY-MM-DD, time: HH:MM (24h)."
        }

    event_data = {
        "agency_email": data.get("agency_email"),
        "event_name": data.get("event_name"),
        "date": date_obj,
        "start_time": start_datetime,
        "end_time": end_datetime,
        "location": data.get("location"),
        "pincode": int(data.get("pincode")),
        "contact_person": data.get("contact_person"),
        "contact_phone": data.get("contact_phone"),
        "description": data.get("description"),
        "created_at": datetime.datetime.now(datetime.timezone.utc),
        "status": "scheduled",
        "geo_location": geo_location
    }

    print("after setting event_data:")
    # Optional: store separate latitude and longitude
    if geo_location:
        event_data["latitude"] = geo_location["coordinates"][1]
        event_data["longitude"] = geo_location["coordinates"][0]

    result = event_collection.insert_one(event_data)

    event_data["_id"] = str(result.inserted_id)
    event_data["created_at"] = event_data["created_at"].isoformat()
    event_data["date"] = event_data["date"].isoformat()
    event_data["start_time"] = event_data["start_time"].isoformat()
    event_data["end_time"] = event_data["end_time"].isoformat()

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

def convert_objectids(obj):
    """Recursively convert ObjectId to string and datetime to ISO format in a dict or list."""
    if isinstance(obj, list):
        return [convert_objectids(i) for i in obj]
    elif isinstance(obj, dict):
        new_obj = {}
        for k, v in obj.items():
            if isinstance(v, ObjectId):
                new_obj[k] = str(v)
            elif isinstance(v, datetime.datetime):
                new_obj[k] = v.isoformat()
            else:
                new_obj[k] = convert_objectids(v)
        return new_obj
    else:
        return obj

def get_all_hospitals():
    hospitals = list(hospitals_collection.find())
    hospitals = convert_objectids(hospitals)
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
    
def set_alert_limit(data):
    agency_email = data.get("agency_email")
    alert_limit = data.get("alert_limit")

    # Validate input for alert_limit
    blood_groups = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']

    if not agency_email or not isinstance(alert_limit, dict):
        return {
            "success": False,
            "message": "Missing required fields: agency_id and alert_limit (must be a dict)"
        }

    # Check all blood groups are present and values are valid
    missing_groups = [bg for bg in blood_groups if bg not in alert_limit]
    invalid_values = [bg for bg, val in alert_limit.items() if not isinstance(val, int) or val < 0]

    if missing_groups:
        return {
            "success": False,
            "message": f"Missing alert limits for blood groups: {', '.join(missing_groups)}"
        }
    if invalid_values:
        return {
            "success": False,
            "message": f"Alert limits must be non-negative integers for: {', '.join(invalid_values)}"
        }

    result = agency_collection.update_one(
        {"email": agency_email},
        {"$set": {"alert_limit": alert_limit}}
    )

    if result.matched_count == 0:
        return {
            "success": False,
            "message": "Agency not found"
        }

    return {
        "success": True,
        "message": "Alert limits updated successfully"
    }

def get_alert_limit(agency_email):
    if not agency_email:
        return {
            "success": False,
            "message": "Missing required field: agency_email"
        }

    agency = agency_collection.find_one({"email": agency_email}, {"alert_limit": 1, "_id": 0})

    if not agency:
        return {
            "success": False,
            "message": "Agency not found"
        }

    alert_limit = agency.get("alert_limit", {})
    return {
        "success": True,
        "alert_limit": alert_limit
    }
    
def get_agency_events(agency_email):
    print("Fetching events for agency_email:", agency_email)
    if not agency_email:
        return {
            "success": False,
            "message": "Missing required field: agency_email"
        }

    agency = agency_collection.find_one({"email": agency_email}, {"_id": 1})
    if not agency:
        return {
            "success": False,
            "message": "Agency not found"
        }

    now = datetime.datetime.now()
    event_collection = db['blood_donation_events']
    events = list(event_collection.find({"agency_email": agency_email}).sort([
        ("date", 1)
    ]))

    # Separate upcoming and past events, ensuring all datetimes are timezone-aware
    # upcoming = []
    # past = []
    for event in events:
        event["_id"] = str(event["_id"])
        # event_date = event.get("date")
        # if isinstance(event_date, datetime.datetime):
        #     # Make event_date timezone-aware if it's naive
        #     if event_date.tzinfo is None:
        #         event_date = event_date.replace(tzinfo=datetime.timezone.utc)
        #     if event_date >= now:
        #         upcoming.append(event)
        #     else:
        #         past.append(event)
        # else:
        #     past.append(event)
    # Combine: upcoming first, then past
    # sorted_events = upcoming + past

    return {
        "success": True,
        "events": events
    }
    
# def add_event_donation_record(event_id, donation_data):
#     event_collection = db['blood_donation_events']
#     event = event_collection.find_one({"_id": ObjectId(event_id)})
#     if not event:
#         return {"success": False, "message": "Event not found."}

#     # Validate donation_data
#     required_fields = ["donor_name", "dono_phone", "blood_group", "donation_time"]
#     missing_fields = [field for field in required_fields if field not in donation_data]
#     if missing_fields:
#         return {
#             "success": False,
#             "message": f"Missing required fields: {', '.join(missing_fields)}"
#         }

    # Parse donation_time to a timezone-aware datetime object

#     donation_record = {
#         "donor_name": donation_data.get("donor_name"),
#         "donor_phone": donation_data.get("donor_phone"),
#         "blood_group": donation_data.get("blood_group"),
#         "donation_time": donation_time,
#         "recorded_at": datetime.datetime.now(datetime.timezone.utc)
#     }

#     # Append the new donation record to the event's donations array
#     event_collection.update_one(
#         {"_id": ObjectId(event_id)},
#         {"$push": {"donations": donation_record}}
#     )

#     return {"success": True, "message": "Donation record added successfully."}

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

# ... (other previous functions like create_blood_donation_event, get_all_*, remain unchanged)

def haversine_distance(lat1, lon1, lat2, lon2):
    """
    Calculate the great circle distance between two points on Earth in kilometers.
    """
    R = 6371  # Earth's radius in km
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)
    a = sin(dlat / 2)**2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2)**2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    return R * c

def parse_age_range(age_range_str):
    """
    Parse age range string like '18-50' to (min_age, max_age).
    """
    if not age_range_str or '-' not in age_range_str:
        return None, None
    try:
        min_age, max_age = map(int, age_range_str.split('-'))
        return min_age, max_age
    except ValueError:
        return None, None

def assess_compatibility_with_llm(donor_hla, donor_conditions, recipient_hla, recipient_conditions):
    """
    Use Gemini LLM to assess compatibility score between donor and recipient.
    Returns score 0-10 or None if LLM fails.
    """
    try:
        prompt = f"""
        Assess organ transplant compatibility between:
        Donor HLA type: {donor_hla}
        Donor medical conditions: {donor_conditions}
        Recipient HLA type: {recipient_hla}
        Recipient medical conditions: {recipient_conditions}
        
        Provide a compatibility score from 0 to 10 (10 being perfect match, considering HLA similarity and condition compatibility).
        Respond ONLY with the score as a float, e.g., '8.5'.
        """
        response = model.generate_content(prompt)
        score_str = response.text.strip()
        return float(score_str) if score_str.replace('.', '').isdigit() else None
    except Exception as e:
        print(f"LLM assessment failed: {e}")
        return None

def get_hospital_geo(hospital):
    """
    Get or geocode hospital's lat/lon from address or existing geo.
    """
    if hospital.get("geo_location"):
        coords = hospital["geo_location"]["coordinates"]
        return coords[1], coords[0]  # lat, lon
    elif hospital.get("address"):
        geo = geocode_address(hospital["address"], hospital.get("pincode"))
        if geo:
            coords = geo["coordinates"]
            # Update hospital with geo for future
            hospitals_collection.update_one(
                {"_id": hospital["_id"]},
                {"$set": {"geo_location": geo}}
            )
            return coords[1], coords[0]
    return None, None

def find_matching_organs(request_data, requesting_hospital_id):
    """
    Agentic AI logic: Find matching available organs across hospitals.
    Analyzes criteria automatically, uses LLM for HLA/conditions compatibility.
    Returns list of matches sorted by distance (nearby first).
    """
    try:
        requesting_hospital_id_obj = ObjectId(requesting_hospital_id)
        requesting_hospital = hospitals_collection.find_one({"_id": requesting_hospital_id_obj})
        if not requesting_hospital:
            return []

        req_lat, req_lon = get_hospital_geo(requesting_hospital)
        if not req_lat or not req_lon:
            print("Warning: Could not geocode requesting hospital. Distance matching skipped.")

        # Parse request criteria
        req_organ_type = request_data.get("organ_type")
        req_blood_type = request_data.get("blood_type")
        req_hla_type = request_data.get("hla_type")
        req_medical_conditions = request_data.get("medical_conditions", [])
        req_age_min, req_age_max = parse_age_range(request_data.get("required_match_criteria", {}).get("age_range"))
        req_gender_pref = request_data.get("required_match_criteria", {}).get("gender_preference")

        matches = []
        all_hospitals = list(hospitals_collection.find({"available_organs": {"$exists": True, "$ne": []}}))

        for hospital in all_hospitals:
            hospital_id = str(hospital["_id"])
            if hospital_id == str(requesting_hospital_id_obj):  # Skip self
                continue

            hosp_lat, hosp_lon = get_hospital_geo(hospital)
            distance = None
            if req_lat and req_lon and hosp_lat and hosp_lon:
                distance = haversine_distance(req_lat, req_lon, hosp_lat, hosp_lon)

            for organ in hospital.get("available_organs", []):
                if organ.get("organ_type") != req_organ_type:
                    continue

                # Basic matches
                if organ.get("blood_type") != req_blood_type:
                    continue

                donor_age = organ.get("donor_age")
                if req_age_min and req_age_max:
                    if not (req_age_min <= donor_age <= req_age_max):
                        continue

                donor_gender = organ.get("donor_gender")
                if req_gender_pref and donor_gender != req_gender_pref:
                    continue

                # Check availability date
                avail_date_str = organ.get("availability_date")
                if avail_date_str:
                    try:
                        avail_date = datetime.datetime.fromisoformat(avail_date_str).date()
                        if avail_date < date.today():
                            continue  # Expired
                    except ValueError:
                        pass  # Invalid date, skip check

                # Advanced match with LLM
                score = assess_compatibility_with_llm(
                    organ.get("hla_type", ""), organ.get("medical_conditions", []),
                    req_hla_type, req_medical_conditions
                )
                if score is None or score < 7.0:  # Threshold for good match
                    continue

                match = {
                    "hospital_id": hospital_id,
                    "hospital_name": hospital.get("name"),
                    "hospital_address": hospital.get("address"),
                    "organ_details": organ,
                    "compatibility_score": score,
                    "distance_km": round(distance, 2) if distance else None
                }
                matches.append(match)

        # Sort by distance ascending (nearby first), then by score descending
        matches.sort(key=lambda m: (m["distance_km"] or float('inf'), -m["compatibility_score"]))
        return matches[:10]  # Limit to top 10

    except Exception as e:
        print(f"Matching logic error: {e}")
        return []

def create_available_organ_data(data):
    """
    Handler to create or update available organ data in the hospital's document.
    Hospitals add organs they have available for donation/transplant.
    If an organ_type already exists, it updates; else, creates new.
    Expected data fields:
    - hospital_id: str (hospital identifier, _id of hospital as string)
    - organ_type: str (e.g., 'kidney', 'liver', 'heart')
    - hla_type: str (HLA typing, e.g., 'A1,A2,B7,B8')
    - blood_type: str (e.g., 'O+', 'A-')
    - donor_age: int (donor's age)
    - donor_gender: str (e.g., 'male', 'female', 'other')
    - availability_date: str (ISO date, e.g., '2025-10-01')
    - medical_conditions: list[str] (donor's conditions, e.g., ['none'])
    - additional_notes: str (optional)
    - match_criteria: dict (optional, e.g., {'preferred_recipient_age': '18-60'})
    """
    required_fields = [
        "hospital_id", "organ_type", "hla_type", "blood_type", "donor_age",
        "donor_gender", "availability_date", "medical_conditions"
    ]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    hospital_id_str = data.get("hospital_id")
    try:
        hospital_id = ObjectId(hospital_id_str)
    except Exception:
        return {
            "success": False,
            "message": "Invalid hospital_id format. Must be a valid MongoDB ObjectId string."
        }

    # Verify hospital exists
    hospital = hospitals_collection.find_one({"_id": hospital_id})
    if not hospital:
        return {
            "success": False,
            "message": "Hospital not found."
        }

    # Prepare the available organ data
    available_organ_data = {
        "hla_type": data.get("hla_type"),
        "blood_type": data.get("blood_type"),
        "donor_age": int(data.get("donor_age")),
        "donor_gender": data.get("donor_gender"),
        "availability_date": data.get("availability_date"),
        "medical_conditions": data.get("medical_conditions", []),
        "additional_notes": data.get("additional_notes", ""),
        "match_criteria": data.get("match_criteria", {}),
        "updated_at": datetime.datetime.utcnow()
    }

    # Check if available_organs array exists and if organ_type already exists
    if hospital.get("available_organs"):
        # Find if organ_type exists
        existing_index = next((i for i, org in enumerate(hospital["available_organs"]) if org.get("organ_type") == data.get("organ_type")), None)
        if existing_index is not None:
            # Update existing available organ
            result = hospitals_collection.update_one(
                {"_id": hospital_id},
                {
                    "$set": {
                        f"available_organs.{existing_index}.hla_type": available_organ_data["hla_type"],
                        f"available_organs.{existing_index}.blood_type": available_organ_data["blood_type"],
                        f"available_organs.{existing_index}.donor_age": available_organ_data["donor_age"],
                        f"available_organs.{existing_index}.donor_gender": available_organ_data["donor_gender"],
                        f"available_organs.{existing_index}.availability_date": available_organ_data["availability_date"],
                        f"available_organs.{existing_index}.medical_conditions": available_organ_data["medical_conditions"],
                        f"available_organs.{existing_index}.additional_notes": available_organ_data["additional_notes"],
                        f"available_organs.{existing_index}.match_criteria": available_organ_data["match_criteria"],
                        f"available_organs.{existing_index}.updated_at": available_organ_data["updated_at"]
                    }
                }
            )
            if result.modified_count > 0:
                available_organ_data["updated_at"] = available_organ_data["updated_at"].isoformat()
                return {
                    "success": True,
                    "message": "Available organ data updated successfully.",
                    "action": "updated",
                    "available_organ": {**{"organ_type": data.get("organ_type")}, **available_organ_data}
                }
            else:
                return {
                    "success": False,
                    "message": "Failed to update available organ data."
                }
    else:
        # Initialize available_organs array if it doesn't exist
        hospitals_collection.update_one(
            {"_id": hospital_id},
            {"$set": {"available_organs": []}}
        )

    # Create new available organ (append to array)
    new_available_organ = {
        "organ_type": data.get("organ_type"),
        **available_organ_data,
        "created_at": datetime.datetime.utcnow()
    }
    result = hospitals_collection.update_one(
        {"_id": hospital_id},
        {"$push": {"available_organs": new_available_organ}}
    )

    if result.modified_count > 0:
        new_available_organ["created_at"] = new_available_organ["created_at"].isoformat()
        new_available_organ["updated_at"] = new_available_organ["updated_at"].isoformat()
        return {
            "success": True,
            "message": "Available organ data created successfully.",
            "action": "created",
            "available_organ": new_available_organ
        }
    else:
        return {
            "success": False,
            "message": "Failed to create available organ data."
        }

def create_organ_request_data(data):
    """
    Handler to create or update organ request data in the hospital's document.
    Hospitals add organ requests for patients requiring transplants.
    If an organ_type already exists, it updates; else, creates new.
    Expected data fields:
    - hospital_id: str (hospital identifier, _id of hospital as string)
    - organ_type: str (e.g., 'kidney', 'liver', 'heart')
    - hla_type: str (HLA typing, e.g., 'A1,A2,B7,B8')
    - blood_type: str (e.g., 'O+', 'A-')
    - medical_conditions: list[str] (list of conditions, e.g., ['diabetes', 'hypertension'])
    - urgency_level: str (e.g., 'high', 'medium', 'low')
    - patient_age: int (patient's age)
    - patient_gender: str (e.g., 'male', 'female', 'other')
    - additional_notes: str (optional)
    - required_match_criteria: dict (optional, e.g., {'age_range': '18-50', 'gender_preference': 'male'})
    """
    required_fields = [
        "hospital_id", "organ_type", "hla_type", "blood_type", "medical_conditions",
        "urgency_level", "patient_age", "patient_gender"
    ]
    missing_fields = [field for field in required_fields if not data.get(field)]
    if missing_fields:
        return {
            "success": False,
            "message": f"Missing required fields: {', '.join(missing_fields)}"
        }

    hospital_id_str = data.get("hospital_id")
    try:
        hospital_id = ObjectId(hospital_id_str)
    except Exception:
        return {
            "success": False,
            "message": "Invalid hospital_id format. Must be a valid MongoDB ObjectId string."
        }

    # Verify hospital exists
    hospital = hospitals_collection.find_one({"_id": hospital_id})
    if not hospital:
        return {
            "success": False,
            "message": "Hospital not found."
        }

    # Prepare the organ request data
    organ_request_data = {
        "hla_type": data.get("hla_type"),
        "blood_type": data.get("blood_type"),
        "medical_conditions": data.get("medical_conditions", []),
        "urgency_level": data.get("urgency_level"),
        "patient_age": int(data.get("patient_age")),
        "patient_gender": data.get("patient_gender"),
        "additional_notes": data.get("additional_notes", ""),
        "required_match_criteria": data.get("required_match_criteria", {}),
        "updated_at": datetime.datetime.utcnow()
    }

    # Check if organ_requests array exists and if organ_type already exists
    if hospital.get("organ_requests"):
        # Find if organ_type exists
        existing_index = next((i for i, req in enumerate(hospital["organ_requests"]) if req.get("organ_type") == data.get("organ_type")), None)
        if existing_index is not None:
            # Update existing request
            result = hospitals_collection.update_one(
                {"_id": hospital_id},
                {
                    "$set": {
                        f"organ_requests.{existing_index}.hla_type": organ_request_data["hla_type"],
                        f"organ_requests.{existing_index}.blood_type": organ_request_data["blood_type"],
                        f"organ_requests.{existing_index}.medical_conditions": organ_request_data["medical_conditions"],
                        f"organ_requests.{existing_index}.urgency_level": organ_request_data["urgency_level"],
                        f"organ_requests.{existing_index}.patient_age": organ_request_data["patient_age"],
                        f"organ_requests.{existing_index}.patient_gender": organ_request_data["patient_gender"],
                        f"organ_requests.{existing_index}.additional_notes": organ_request_data["additional_notes"],
                        f"organ_requests.{existing_index}.required_match_criteria": organ_request_data["required_match_criteria"],
                        f"organ_requests.{existing_index}.updated_at": organ_request_data["updated_at"]
                    }
                }
            )
            if result.modified_count > 0:
                organ_request_data["updated_at"] = organ_request_data["updated_at"].isoformat()
                # Agentic AI: Trigger matching for updates too
                matches = find_matching_organs(data, hospital_id_str)
                urgency_level = data.get("urgency_level")
                response_data = {
                    "success": True,
                    "message": "Organ request updated successfully.",
                    "action": "updated",
                    "organ_request": {**{"organ_type": data.get("organ_type")}, **organ_request_data}
                }
                if urgency_level == "high" and matches:
                    for match in matches:
                        print(f"🚨 EMERGENCY SOS: Notified {match['hospital_name']} (ID: {match['hospital_id']}) - High urgency {data.get('organ_type')} match found! Score: {match['compatibility_score']}, Distance: {match['distance_km']} km")
                    response_data["sos_sent"] = True
                    response_data["emergency_matches"] = matches
                else:
                    response_data["available_matches"] = matches
                return response_data
            else:
                return {
                    "success": False,
                    "message": "Failed to update organ request."
                }
    else:
        # Initialize organ_requests array if it doesn't exist
        hospitals_collection.update_one(
            {"_id": hospital_id},
            {"$set": {"organ_requests": []}}
        )

    # Create new request (append to array)
    new_organ_request = {
        "organ_type": data.get("organ_type"),
        **organ_request_data,
        "created_at": datetime.datetime.utcnow()
    }
    result = hospitals_collection.update_one(
        {"_id": hospital_id},
        {"$push": {"organ_requests": new_organ_request}}
    )

    if result.modified_count > 0:
        new_organ_request["created_at"] = new_organ_request["created_at"].isoformat()
        new_organ_request["updated_at"] = new_organ_request["updated_at"].isoformat()

        # Agentic AI: Trigger matching
        urgency_level = data.get("urgency_level")
        matches = find_matching_organs(data, hospital_id_str)

        response_data = {
            "success": True,
            "message": "Organ request created successfully.",
            "action": "created",
            "organ_request": new_organ_request
        }

        if urgency_level == "high" and matches:
            # Send emergency SOS reminders (simulate with print; integrate real notification e.g., email/SMS)
            for match in matches:
                print(f"🚨 EMERGENCY SOS: Notified {match['hospital_name']} (ID: {match['hospital_id']}) - High urgency {data.get('organ_type')} match found! Score: {match['compatibility_score']}, Distance: {match['distance_km']} km")
                # TODO: Integrate actual notification, e.g., send_email(match['hospital_email'], "Emergency Organ Match Alert")
            response_data["sos_sent"] = True
            response_data["emergency_matches"] = matches
        else:
            response_data["available_matches"] = matches

        return response_data
    else:
        return {
            "success": False,
            "message": "Failed to create organ request."
        }
    
def get_all_hospital_offers(hospital_id):
    try:
        try:
            hospital_obj_id = ObjectId(hospital_id)
        except Exception:
            return {
                "success": False,
                "message": "Invalid hospital_id format. Must be a valid MongoDB ObjectId string."
            }

        hospital = hospitals_collection.find_one({"_id": hospital_obj_id}, {"offers": 1, "_id": 0})
        if not hospital:
            return {
                "success": False,
                "message": "Hospital not found."
            }

        offers = hospital.get("offers", [])
        # Convert datetime fields to ISO format strings
        for offer in offers:
            if "created_at" in offer and isinstance(offer["created_at"], datetime.datetime):
                offer["created_at"] = offer["created_at"].isoformat()
            
        return {
            "success": True,
            "offers": offers
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def create_hospital_offer(data):
    try:
        hospital_id_str = data.get("hospital_id")
        try:
            hospital_id = ObjectId(hospital_id_str)
        except Exception:
            return {
                "success": False,
                "message": "Invalid hospital_id format. Must be a valid MongoDB ObjectId string."
            }

        # Verify hospital exists
        hospital = hospitals_collection.find_one({"_id": hospital_id})
        if not hospital:
            return {
                "success": False,
                "message": "Hospital not found."
            }

        required_fields = ["title", "description", "cost"]
        missing_fields = [field for field in required_fields if not data.get(field)]
        if missing_fields:
            return {
                "success": False,
                "message": f"Missing required fields: {', '.join(missing_fields)}"
            }

        new_offer = {
            "id": str(ObjectId()), 
            "title": data.get("title"),
            "description": data.get("description"),
            "cost": data.get("cost"),
            "created_at": datetime.datetime.utcnow()
        }

        result = hospitals_collection.update_one(
            {"_id": hospital_id},
            {"$push": {"offers": new_offer}}
        )

        if result.modified_count > 0:
            new_offer["created_at"] = new_offer["created_at"].isoformat()
            return {
                "success": True,
                "message": "Offer created successfully.",
                "offer": new_offer
            }
        else:
            return {
                "success": False,
                "message": "Failed to create offer."
            }
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def redeem_hospital_offer(data):
    try:
        hospital_id_str = data.get("hospital_id")
        redeem_id = data.get("redeem_id")

        if not hospital_id_str or not redeem_id:
            return {
                "success": False,
                "message": "Missing required fields: hospital_id and redeem_id."
            }

        try:
            hospital_id = ObjectId(hospital_id_str)
        except Exception:
            return {
                "success": False,
                "message": "Invalid hospital_id format. Must be a valid MongoDB ObjectId string."
            }

        # Verify hospital exists
        hospital = hospitals_collection.find_one({"_id": hospital_id})
        if not hospital:
            return {"success": False, "message": "Hospital not found."}

        # Find redeem record
        redeem_record = next(
            (r for r in hospital.get("redeemed_offers", []) if r.get("redeem_id") == redeem_id),
            None
        )
        if not redeem_record:
            return {"success": False, "message": "Redeem record not found."}

        # Check if already availed
        if redeem_record.get("availed", False):
            return {"success": False, "message": "Offer already availed."}

        # Mark as availed
        result = hospitals_collection.update_one(
            {"_id": hospital_id, "redeemed_offers.redeem_id": redeem_id},
            {
                "$set": {
                    "redeemed_offers.$.availed": True,
                    "redeemed_offers.$.availed_at": datetime.datetime.utcnow()
                }
            }
        )

        if result.modified_count > 0:
            return {"success": True, "message": "Offer availed successfully."}
        else:
            return {"success": False, "message": "Failed to update offer status."}

    except Exception as e:
        return {"success": False, "error": str(e)}

def add_event_donation_record(data):
    try:
        event_id = data.get("event_id")
        donor_name = data.get("donor_name")
        donor_phone = data.get("donor_phone")
        blood_group = data.get("blood_group")
        donation_time = data.get("donation_time")  # Expecting ISO format string
        number_of_bags = data.get("number_of_bags", 1)
                
        if not event_id or not donor_name or not donor_phone or not blood_group or not donation_time or not number_of_bags:
            return {"success": False, "message": "Missing required fields: event_id, donor_name, donor_phone, blood_group, donation_time, number_of_bags"}

        # check if same user has already donated in this event
        existing_record = donation_record_collection.find_one({
            "event_id": event_id,
            "donor_phone": donor_phone
        })
        print(existing_record)
        if existing_record:
            return {"success": False, "message": "Donor has already donated in this event."}

        # Parse donation_time from ISO string to timezone-aware datetime
        try:
            donation_time_dt = datetime.datetime.fromisoformat(donation_time)
            if donation_time_dt.tzinfo is None:
                donation_time_dt = donation_time_dt.replace(tzinfo=datetime.timezone.utc)
        except Exception:
            return {"success": False, "message": "Invalid donation_time format. Must be ISO format string."}

        # Insert donation record
        donation_record_collection.insert_one({
            "event_id": event_id,
            "donor_name": donor_name,
            "donor_phone": donor_phone,
            "blood_group": blood_group,
            "donation_time": donation_time_dt,
            "number_of_bags": number_of_bags,
            "created_at": datetime.datetime.now(datetime.timezone.utc)
        })

        # Update agency inventory
        try:
            event_obj_id = ObjectId(event_id)
        except Exception:
            return {"success": False, "message": "Invalid event_id format. Must be a valid MongoDB ObjectId string."}
        
        event_ww = db['blood_donation_events'].find_one({'_id': event_obj_id})
        if not event_ww:
            return {"success": False, "message": "Event not found."}
        
        agency = agency_collection.find_one({"email": event_ww["agency_email"]})
        if agency:
            current_inventory = agency.get("inventory", {})
            current_count = current_inventory.get(blood_group, 0)
            new_count = current_count + number_of_bags
            current_inventory[blood_group] = new_count
            agency_collection.update_one(
                {"email": event_ww["agency_email"]},
                {"$set": {"inventory": current_inventory}}
            )

        # -------------------------------
        # Update donor points/coins
        # -------------------------------
        donor = donor_collection.find_one({"phone": donor_phone})
        points_awarded = number_of_bags * 10  # Example: 10 points per bag

        if donor:
            new_points = donor.get("points", 0) + points_awarded
            donor_collection.update_one(
                {"phone": donor_phone},
                {"$set": {"points": new_points}}
            )
  
        return {
            "success": True,
            "message": f"Donation record added successfully. {points_awarded} points awarded to donor.",
            "points_awarded": points_awarded
        }

    except Exception as e:
        return {"success": False, "error": str(e)}

def get_event_donation_records(data):
    try:
        event_id = data.get("event_id")
        if not event_id:
            return {"success": False, "message": "Missing required field: event_id"}

        records = list(donation_record_collection.find({"event_id": event_id}).sort("donation_time", -1))
        for record in records:
            record["_id"] = str(record["_id"])  # Convert ObjectId to string for JSON serialization
            if isinstance(record.get("donation_time"), datetime.datetime):
                record["donation_time"] = record["donation_time"].isoformat()
            if isinstance(record.get("created_at"), datetime.datetime):
                record["created_at"] = record["created_at"].isoformat()

        return {
            "success": True,
            "records": records
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
    
    
def update_inventory(data):
    try:
        agency_email = data.get("agency_email")
        blood_group = data.get("blood_group")
        units_added = data.get("units_added")
        
        if not agency_email or not blood_group or units_added is None:
            return {"success": False, "message": "Missing required fields: agency_email, blood_group, units_added"}
        
        if not isinstance(units_added, int) or units_added < 0:
            return {"success": False, "message": "units_added must be a non-negative integer."}
        
        agency = agency_collection.find_one({"email": agency_email})
        if not agency:
            return {"success": False, "message": "Agency not found."}
        
        current_inventory = agency.get("inventory", {})
        current_inventory[blood_group] += units_added
        
        result = agency_collection.update_one(
            {"email": agency_email},
            {"$set": {"inventory": current_inventory}}
        )
        
        if result.modified_count > 0:
            return {
                "success": True,
                "message": "Inventory updated successfully.",
                "inventory": current_inventory
            }
        else:
            return {
                "success": False,
                "message": "Failed to update inventory."
            }
    except Exception as e:
        return {"success": False, "error": str(e)}

def get_inventory(data):
    try:
        agency_email = data.get("agency_email")
        if not agency_email:
            return {"success": False, "message": "Missing required field: agency_email"}
        
        print("Fetching inventory for agency_email:", agency_email)
        agency = agency_collection.find_one({"email": agency_email}, {"inventory": 1})
        if not agency:
            return {"success": False, "message": "Agency not found."}
        
        inventory = agency.get("inventory", {})
        return {
            "success": True,
            "inventory": inventory
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

def donor_apply_redeem_offer(data):
    try:
        donor_phone = data.get("donor_phone")
        points_to_redeem = data.get("points_to_redeem")
        if not donor_phone or points_to_redeem is None:
            return {"success": False, "message": "Missing required fields: donor_phone and points_to_redeem"}
        
        if not isinstance(points_to_redeem, int) or points_to_redeem <= 0:
            return {"success": False, "message": "points_to_redeem must be a positive integer."}
        
        donor = donor_collection.find_one({"phone": donor_phone})
        if not donor:
            return {"success": False, "message": "Donor not found."}
        
        current_points = donor.get("points", 0)
        if current_points < points_to_redeem:
            return {"success": False, "message": "Insufficient points to redeem."}
        
        # Create a redeem request
        redeem_request = {
            "donor_phone": donor_phone,
            "points_requested": points_to_redeem,
            "status": "pending",
            "requested_at": datetime.datetime.now(datetime.timezone.utc)
        }
        result = redeem_collection.insert_one(redeem_request)
        
        if result.inserted_id:
            return {
                "success": True,
                "message": "Redeem request submitted successfully.",
                "request_id": str(result.inserted_id)
            }
        else:
            return {
                "success": False,
                "message": "Failed to submit redeem request."
            }
    except Exception as e:
        return {"success": False, "error": str(e)}


def send_contract_request(data):
    try:
        hospital_email = data.get("hospital_email")
        agency_id = data.get("agency_id")
        
        if not hospital_email :
            return {"success": False, "message": "Missing required fields: hospital_email."}
        
        if( not agency_id):
            return {"success": False, "message": "Missing required fields: agency_id."}
        
        # check weather there is any previous pending request
        existing_request = contract_collection.find_one({
            "hospital_email": hospital_email,
            "agency_id": agency_id,
        })
        if(existing_request):
            return {"success": False, "message": "There is already a pending contract request with this agency."}
        
        # Create a contract request
        contract_request = {
            "hospital_email": hospital_email,
            "agency_id": agency_id,
            "requested_at": datetime.datetime.now(),
        }
        result = contract_collection.insert_one(contract_request)
        
        if result.inserted_id:
            return {
                "success": True,
                "message": "Contract request submitted successfully.",
                "request_id": str(result.inserted_id)
            }
        else:
            return {
                "success": False,
                "message": "Failed to submit contract request."
            }
    except Exception as e:
        return {"success": False, "error": str(e)}

def get_all_contract_requests(data):
    try:
        agency_email = data.get("agency_email")
        if not agency_email:
            return {"success": False, "message": "Missing required field: agency_id"}
        
        requests = list(contract_collection.find({"agency_id": agency_email}).sort("requested_at", -1))
        for req in requests:
            
            req["_id"] = str(req["_id"])
            # fetch hospital data from req['hospital_email']
            hospital_data =  hospitals_collection.find_one({"email": req["hospital_email"]}, {"name": 1, "address": 1, "_id": 1})
            req["hospital_name"] = hospital_data.get("name")
            req["hospital_address"] = hospital_data.get("address")
            req["hospital_id"] = str(hospital_data.get("_id"))
            
            if isinstance(req.get("requested_at"), datetime.datetime):
                req["requested_at"] = req["requested_at"].isoformat()

        return {
            "success": True,
            "requests": requests
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
    
# update_contract_request_status will have status : accept, reject if reject then remove that record from contract db and if yes then remove record and also add agency id to hospital document in partners array


def update_contract_request_status(data):
    try:
        request_id = data.get("request_id")
        status = data.get("status")  # 'accept' or 'reject'
        
        if not request_id or not status:
            return {"success": False, "message": "Missing required fields: request_id and status."}
        
        if status not in ['accept', 'reject']:
            return {"success": False, "message": "Invalid status. Must be 'accept' or 'reject'."}
        
        try:
            request_obj_id = ObjectId(request_id)
        except Exception:
            return {"success": False, "message": "Invalid request_id format. Must be a valid MongoDB ObjectId string."}
        
        contract_request = contract_collection.find_one({"_id": request_obj_id})
        if not contract_request:
            return {"success": False, "message": "Contract request not found."}
        
        if status == 'reject':
            # Simply remove the contract request
            result = contract_collection.delete_one({"_id": request_obj_id})
            if result.deleted_count > 0:
                return {"success": True, "message": "Contract request rejected and removed successfully."}
            else:
                return {"success": False, "message": "Failed to remove contract request."}
        
        elif status == 'accept':
            hospital_email = contract_request["hospital_email"]
            agency_id = contract_request["agency_id"]
            # Remove the contract request
            result = contract_collection.delete_one({"_id": request_obj_id})
            # check if agency_id is already in partners array
            hospital = hospitals_collection.find_one({"email": hospital_email})
            if not hospital:
                return {"success": False, "message": "Hospital not found."}
            if agency_id in hospital.get("partners", []):
                return {"success": False, "message": "Agency is already a partner of the hospital."}
            
            if result.deleted_count > 0:
                # Add agency_id to hospital's partners array
                update_result = hospitals_collection.update_one(
                    {"email": hospital_email},
                    {"$addToSet": {"partners": agency_id}}
                )
                if update_result.modified_count > 0:
                    return {"success": True, "message": "Contract request accepted. Agency added to hospital partners."}
                else:
                    return {"success": False, "message": "Failed to add agency to hospital partners."}
            else:
                return {"success": False, "message": "Failed to remove contract request."}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def send_sos_blood_request(data):
    try:
        hospital_email = data.get("hospital_email")
        blood_group = data.get("blood_group")
        units_required = data.get("units_required")
        
        if not hospital_email or not blood_group or units_required is None:
            return {"success": False, "message": "Missing required fields: hospital_email, blood_group, units_required"}
        
        if not isinstance(units_required, int) or units_required < 0:
            return {"success": False, "message": "units_required must be a non-negative integer."}
        
        hospital = hospitals_collection.find_one({"email": hospital_email})
        if not hospital:
            return {"success": False, "message": "Hospital not found."}
        
        # Add blood request to hospital's requests array
        update_result = hospitals_collection.update_one(
            {"email": hospital_email},
            {"$addToSet": {"requests": {"blood_group": blood_group, "units_required": units_required}}}
        )
        
        if update_result.modified_count > 0:
            # Notify all partner agencies (simulate with print; integrate real notification e.g., email/SMS)
            partner_agencies = hospital.get("partners", [])
            for agency_id in partner_agencies:
                agency = agency_collection.find_one({"email": agency_id})
                if agency:
                    print(f"🚨 SOS Alert: Notified {agency['name']} (Email: {agency['email']}) - Urgent need for {units_required} units of {blood_group} blood at {hospital['name']}.")
            
            return {"success": True, "message": "SOS blood request sent successfully."}
        else:
            return {"success": False, "message": "Failed to add blood request to hospital."}
    except Exception as e:
        return {"success": False, "error": str(e)}

# get sos request function where we will pass agency emaila and it will return all the sos requests of partner hospitals
def get_all_sos_requests(data):
    try:
        agency_email = data.get("agency_email")
        if not agency_email:
            return {"success": False, "message": "Missing required field: agency_email"}
        
        agency = agency_collection.find_one({"email": agency_email})
        if not agency:
            return {"success": False, "message": "Agency not found."}
        
        # Find all partner hospitals
        partner_hospitals = hospitals_collection.find({"partners": agency_email})
        
        sos_requests = []
        for hospital in partner_hospitals:
            for request in hospital.get("requests", []):
                request_entry = {
                    "hospital_name": hospital.get("name"),
                    "hospital_email": hospital.get("email"),
                    "blood_group": request.get("blood_group"),
                    "units_required": request.get("units_required")
                }
                sos_requests.append(request_entry)
        
        return {
            "success": True,
            "sos_requests": sos_requests
        }
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def dispatch_blood(data):
    try:
        agency_email = data.get("agency_email")
        hospital_email = data.get("hospital_email")
        blood_group = data.get("blood_group")
        units_dispatched = data.get("units_dispatched")
        
        if not agency_email or not hospital_email or not blood_group or units_dispatched is None:
            return {"success": False, "message": "Missing required fields: agency_email, hospital_email, blood_group, units_dispatched"}
        
        if not isinstance(units_dispatched, int) or units_dispatched <= 0:
            return {"success": False, "message": "units_dispatched must be a positive integer."}
        
        agency = agency_collection.find_one({"email": agency_email})
        if not agency:
            return {"success": False, "message": "Agency not found."}
        
        hospital = hospitals_collection.find_one({"email": hospital_email})
        if not hospital:
            return {"success": False, "message": "Hospital not found."}
        
        # Check if agency has enough inventory
        current_inventory = agency.get("inventory", {})
        available_units = current_inventory.get(blood_group, 0)
        if available_units < units_dispatched:
            return {"success": False, "message": f"Insufficient {blood_group} blood units in inventory."}
        
        # Deduct from agency inventory
        new_inventory_count = available_units - units_dispatched
        agency_collection.update_one(
            {"email": agency_email},
            {"$set": {f"inventory.{blood_group}": new_inventory_count}}
        )
        
        # Remove from hospital's requests array
        hospitals_collection.update_one(
            {"email": hospital_email},
            {"$pull": {"requests": {"blood_group": blood_group}}}
        )
        
        # Log the dispatch (optional)
        dispatch_log = {
            "agency_email": agency_email,
            "hospital_email": hospital_email,
            "blood_group": blood_group,
            "units_dispatched": units_dispatched,
            "dispatched_at": datetime.datetime.now(datetime.timezone.utc)
        }
        db['dispatch_logs'].insert_one(dispatch_log)
        
        return {
            "success": True,
            "message": f"Dispatched {units_dispatched} units of {blood_group} blood to {hospital['name']}."
        }
    except Exception as e:
        return {"success": False, "error": str(e)}