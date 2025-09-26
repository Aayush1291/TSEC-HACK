from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import jwt
import os

# Default values if not provided
JWT_SECRET = os.getenv("JWT_SECRET")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM")
STATIC_TOKEN = settings.STATIC_TOKEN

def static_auth(request):
    """
    Validates the authorization token in the request header.
    Returns a Response if validation fails, otherwise returns None.
    """
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return Response({"error": "Authorization token is required."}, status=status.HTTP_401_UNAUTHORIZED)

    token = auth_header.split(' ')[1] if ' ' in auth_header else auth_header
    if token != STATIC_TOKEN:
        return Response({"error": "Invalid static token."}, status=status.HTTP_401_UNAUTHORIZED)

    return None

def validate_and_decode_token(request):
    auth_header = request.headers.get('Authorization')
    if not auth_header:
        return None, Response({"error": "Authorization token is required."}, status=status.HTTP_401_UNAUTHORIZED)
        return None, Response({"error": "Authorization token is required."}, status=status.HTTP_401_UNAUTHORIZED)

    if ' ' not in auth_header:
        return None, Response({"error": "Authorization header must contain two space-delimited values"}, status=status.HTTP_400_BAD_REQUEST)
        return None, Response({"error": "Authorization header must contain two space-delimited values"}, status=status.HTTP_400_BAD_REQUEST)

    # Extract token and decode it
    token = auth_header.split(' ')[1]
    try:
        decoded_token = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None, Response({"error": "Token has expired."}, status=status.HTTP_401_UNAUTHORIZED)
        return None, Response({"error": "Token has expired."}, status=status.HTTP_401_UNAUTHORIZED)
    except jwt.InvalidTokenError:
        return None, Response({"error": "Invalid token."}, status=status.HTTP_401_UNAUTHORIZED)
    
    email = decoded_token.get('email')  # Extract email from token
    if not email:
        return None, Response({"error": "Invalid token payload."}, status=status.HTTP_400_BAD_REQUEST)
    
    return email, None  # Return email from token