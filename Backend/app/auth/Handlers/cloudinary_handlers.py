import cloudinary
import cloudinary.uploader
import os
from dotenv import load_dotenv

load_dotenv()

cloudinary.config(
    cloud_name=os.getenv("CLOUD_NAME"),
    api_key=os.getenv("API_KEY"),
    api_secret=os.getenv("API_SECRET")
)
    
def upload_image_to_cloudinary(profile_pic):
    return cloudinary.uploader.upload(
        profile_pic,
        resource_type = "image",
    )