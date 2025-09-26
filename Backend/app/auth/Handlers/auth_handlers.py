from ...db_connection import db
from dotenv import load_dotenv
import datetime
from pyaadhaar.decode import AadhaarSecureQr
from bson import ObjectId # Make sure to import ObjectId if not already present
import json
import datetime
import requests
import hashlib
donor_collection = db['donor']
admin_collection = db['admin_users']
event_collection = db['blood_donation_events']
agencies_collection = db['agency']
hospital_collection = db['hospital']
registration_collection = db['registrations']
organ_donation_collection = db['organ_donations']
load_dotenv()

def status_check():
    try:
        return {"status": "ok"}
    except Exception as e:
        return {"status": "error", "message": str(e)}
    
def donor_register(data):
    try:
        # Check if email already exists
        if donor_collection.find_one({"email": data.get("email")}):
            return {"success": False, "message": "Email already registered."}
        
        # Insert new donor
        donor_collection.insert_one(data)
        return {"success": True, "message": "Donor registered successfully."}
    except Exception as e:
        return {"success": False, "error": str(e)}

def donor_login(data):
    try:
        donor = donor_collection.find_one({"email": data.get("email")})
        if not donor or donor.get("password") != data.get("password"):
            return {"success": False, "message": "Invalid email or password"}
        donor['_id'] = str(donor['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "message": "Login successful", "donor": donor}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
class JSONEncoder(json.JSONEncoder):
    def default(self, o):
        if isinstance(o, ObjectId):
            return str(o)
        return json.JSONEncoder.default(self, o)

def geocode_address(address, pincode=None):
    """
    Geocode the address + pincode using OpenStreetMap Nominatim API.
    Fallbacks to location + city + pincode if full address fails.
    """
    try:
        full_address = f"{address}" if not pincode else f"{address}, {pincode}"
        url = "https://nominatim.openstreetmap.org/search"
        params = {"q": full_address, "format": "json", "limit": 1}
        response = requests.get(url, params=params, headers={"User-Agent": "blood-donation-app"})
        response.raise_for_status()
        results = response.json()
        if results:
            lat = float(results[0]["lat"])
            lon = float(results[0]["lon"])
            return {"type": "Point", "coordinates": [lon, lat]}
        
        # Fallback: use only location + city + pincode
        parts = address.split()
        if len(parts) > 2:
            fallback_address = " ".join(parts[-3:])  # last 3 words
            if pincode:
                fallback_address += f", {pincode}"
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

def donor_aadhaar_verify(entered_data, aadhaar_qr_data):
    try:
        if not aadhaar_qr_data:
            return {"success": False, "message": "Aadhaar QR data missing"}

        # Decode Aadhaar QR
        try:
            obj = AadhaarSecureQr(int(aadhaar_qr_data))
            decoded = obj.decodeddata()
        except Exception as e:
            return {"success": False, "message": f"Invalid Aadhaar QR: {str(e)}"}

        def normalize_name(name):
            return "".join(name.lower().split()) if name else ""

        entered_full_name = normalize_name(
            f"{entered_data.get('first_name', '')} "
            f"{entered_data.get('middle_name', '')} "
            f"{entered_data.get('last_name', '')}"
        )

        aadhaar_name = normalize_name(decoded.get("name", ""))

        if entered_full_name != aadhaar_name:
            return {"success": False, "message": "Full name does not match Aadhaar"}

        if entered_data.get("dob") and entered_data.get("dob") != decoded.get("dob"):
            return {"success": False, "message": "DOB does not match Aadhaar"}

        if entered_data.get("pincode") and str(entered_data.get("pincode")) != str(decoded.get("pincode")):
            return {"success": False, "message": "Pincode does not match Aadhaar"}

        # Build Aadhaar address text for geocoding
        aadhaar_address_text = (
            f"{decoded.get('house', '')} {decoded.get('street', '')} "
            f"{decoded.get('location', '')} {decoded.get('vtc', '')} "
            f"{decoded.get('district', '')} {decoded.get('state', '')}"
        ).strip()

        # Geocode donor address
        geo_location = geocode_address(aadhaar_address_text, decoded.get("pincode"))

        # Construct donor record
        donor_data = {
            "first_name": entered_data.get("first_name"),
            "middle_name": entered_data.get("middle_name"),
            "last_name": entered_data.get("last_name"),
            "phone": entered_data.get("phone"),
            "dob": entered_data.get("dob"),
            "blood_group": entered_data.get("blood_group"),
            "city": entered_data.get("city"),
            "pincode": int(entered_data.get("pincode")),
            "aadhaar_name": decoded.get("name"),
            "aadhaar_gender": decoded.get("gender"),
            "aadhaar_address": {
                "house": decoded.get("house"),
                "street": decoded.get("street"),
                "location": decoded.get("location"),
                "vtc": decoded.get("vtc"),
                "subdistrict": decoded.get("subdistrict"),
                "district": decoded.get("district"),
                "state": decoded.get("state"),
                "pincode": int(decoded.get("pincode")),
            },
            "reference_id": decoded.get("referenceid"),
            "verified_at": datetime.datetime.utcnow(),
            "is_verified": True,
            "geo_location": geo_location
        }

        # Optional: store latitude & longitude separately
        if geo_location:
            donor_data["latitude"] = geo_location["coordinates"][1]
            donor_data["longitude"] = geo_location["coordinates"][0]

        # Check duplicate Aadhaar
        if donor_collection.find_one({"reference_id": donor_data["reference_id"]}):
            return {"success": False, "message": "Aadhaar already registered"}

        # Save to DB
        result = donor_collection.insert_one(donor_data)

        donor_data['_id'] = str(result.inserted_id)
        donor_data['verified_at'] = donor_data['verified_at'].isoformat()

        return {
            "success": True,
            "message": "Donor Aadhaar verified & registered successfully",
            "donor": donor_data
        }

    except Exception as e:
        return {"success": False, "error": str(e)}

def auth_admin_login(email, password):
    try:
        admin = admin_collection.find_one({"email": email})
        if not admin or admin.get("password") != password:
            return {"success": False, "message": "Invalid email or password"}
        admin['_id'] = str(admin['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "message": "Login successful", "admin": admin,"role":"admin"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def auth_hospital_login(email, password):
    try:
        hospital = hospital_collection.find_one({"email": email})
        if not hospital:
            return {"success": False, "message": "Invalid email or password"}
        # Hash the entered password and compare
        hashed_password = hashlib.sha256(password.encode()).hexdigest()
        if hospital.get("password") != hashed_password:
            return {"success": False, "message": "Invalid email or password"}
        hospital['_id'] = str(hospital['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "message": "Login successful", "hospital": hospital, "role": "hospital"}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def auth_agency_login(email, password):
    try:
        agency = agencies_collection.find_one({"email": email})
        if not agency:
            return {"success": False, "message": "Invalid email or password"}
        # Hash the entered password and compare
        hashed_password = hashlib.sha256(password.encode()).hexdigest()
        if agency.get("password") != hashed_password:
            return {"success": False, "message": "Invalid email or password"}
        agency['_id'] = str(agency['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "message": "Login successful", "agency": agency, "role": "bloodbank"}
    except Exception as e:
        return {"success": False, "error": str(e)}

def auth_donor_login(email, password):
    try:
        donor = donor_collection.find_one({"email": email})
        if not donor or donor.get("password") != password:
            return {"success": False, "message": "Invalid email or password"}
        donor['_id'] = str(donor['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "message": "Login successful", "donor": donor}
    except Exception as e:
        return {"success": False, "error": str(e)}
        
def get_all_agencies():
    try:
        agencies = list(db['agencies'].find())
        for agency in agencies:
            agency['_id'] = str(agency['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "agencies": agencies}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def get_donor_profile(donor_id):
    try:
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        donor['_id'] = str(donor['_id'])  # Convert ObjectId to string for JSON serialization
        return {"success": True, "donor": donor}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def get_nearby_events(donor_id, max_distance_km=10):
    try:
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        
        donor_geo = donor.get("geo_location")
        if not donor_geo:
            return {"success": False, "message": "Donor geolocation not available"}
        
        # Ensure the event collection has a 2dsphere index on 'geo_location':
        # db.event_collection.create_index([("geo_location", "2dsphere")])
        
        events = list(event_collection.find({
            "geo_location": {
                "$near": {
                    "$geometry": donor_geo,
                    "$maxDistance": max_distance_km * 1000  # convert km to meters
                }
            }
        }))
        
        for event in events:
            event['_id'] = str(event['_id'])  # Convert ObjectId to string for JSON
        
        return {"success": True, "events": events}
    
    except Exception as e:
        return {"success": False, "error": str(e)}

def register_donor_event(donor_id, event_id):
    try:
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        
        event = event_collection.find_one({"_id": ObjectId(event_id)})
        if not event:
            return {"success": False, "message": "Event not found"}
        
        # Check if already registered
        if registration_collection.find_one({"donor_id": ObjectId(donor_id), "event_id": ObjectId(event_id)}):
            return {"success": False, "message": "Donor already registered for this event"}
        
        registration = {
            "donor_id": ObjectId(donor_id),
            "event_id": ObjectId(event_id),
            "registered_at": datetime.datetime.utcnow()
        }
        registration_collection.insert_one(registration)
        
        return {"success": True, "message": "Donor registered for event successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def get_donor_donation_history(donor_id):
    try:
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        
        registrations = list(registration_collection.find({"donor_id": ObjectId(donor_id)}))
        for reg in registrations:
            reg['_id'] = str(reg['_id'])  # Convert ObjectId to string for JSON serialization
            reg['event_id'] = str(reg['event_id'])
            reg['donor_id'] = str(reg['donor_id'])
            reg['registered_at'] = reg['registered_at'].isoformat()
        
        return {"success": True, "donation_history": registrations}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def get_all_registered_events(donor_id):
    try:
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        
        registrations = list(registration_collection.find({"donor_id": ObjectId(donor_id)}))
        event_ids = [reg['event_id'] for reg in registrations]
        
        events = list(event_collection.find({"_id": {"$in": event_ids}}))
        for event in events:
            event['_id'] = str(event['_id'])  # Convert ObjectId to string for JSON serialization
        
        return {"success": True, "registered_events": events}
    except Exception as e:
        return {"success": False, "error": str(e)}
    
def apply_organ_donate(data):
    try:
        donor_id = data.get("donor_id")
        donor = donor_collection.find_one({"_id": ObjectId(donor_id)})
        if not donor:
            return {"success": False, "message": "Donor not found"}
        
        organ_donation = {
            "donor_id": ObjectId(donor_id),
            "organs": data.get("organs"),
            "applied_at": datetime.datetime.utcnow()
        }
        organ_donation_collection.insert_one(organ_donation)
        
        return {"success": True, "message": "Organ donation application submitted successfully"}
    except Exception as e:
        return {"success": False, "error": str(e)}
