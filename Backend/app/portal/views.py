from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .Handlers import user_handlers, skills_handlers, admin_handlers, email_handlers
import os
from ..middleware import validate_and_decode_token
from dotenv import load_dotenv
load_dotenv()
from django.conf import settings
STATIC_TOKEN = settings.STATIC_TOKEN


def authenticate_request(request):
    auth_header = request.headers.get("Authorization", "")
    is_static_token = False
    token_email = None
    data = request.data
    email = data.get('email')

    if auth_header.startswith("Bearer: "):
        token = auth_header.split("Bearer: ")[1].strip()
        if token == STATIC_TOKEN:
            is_static_token = True
        else:
            token_email, error_response = validate_and_decode_token(request)
            if error_response:
                return False, error_response 

    if not is_static_token and not token_email:
        return False,Response(
            {"error": "Unauthorized access. Invalid token."},
            status=status.HTTP_403_FORBIDDEN
        )

    if not email:
        return False, Response({"error": "User email is required."}, status=status.HTTP_400_BAD_REQUEST)

    if not is_static_token and token_email != email:
        return False, Response({"error": "Unauthorized access."}, status=status.HTTP_403_FORBIDDEN)

    return True, None

class StatusCheckPortalView(APIView):
    def get(self, request):
        data = user_handlers.status_check()
        return Response(data, status=status.HTTP_200_OK)


class GetUserByIDView(APIView):
    def post(self, request):
        print("GET USER BY ID REQUEST RECEIVED")
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')

            if not user_id or not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)
            
            response = user_handlers.get_user_by_id(user_id,email)
            
            if response:
                return Response(response, status=response['status'])
            else:
                return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while fetching user data"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UpdateUserProfileView(APIView):
    def post(self,request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response
            
            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')

            if not user_id or not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)
            
            response = user_handlers.update_user_profile(user_id,email,data)
            if response:
                return Response(response, status=response['status'])
            else:
                return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while updating user profile"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
class SearchSkillsView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            skills = data.get('skill', None)
            user_id = data.get('user_id', None)
            page = data.get('page', None)

            if not skills:
                return Response({"error": "Skills parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

            response = skills_handlers.search_skills(skills, user_id, page)
            
            if response:
                return Response(response, status=response['status'])
            else:
                return Response({"error": "No users found with the specified skills"}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while searching for skills"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetMatchedUsersView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')
            page = int(data.get('page', 1))  # default to 1

            if not user_id or not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)
            
            response = skills_handlers.get_matched_users(user_id, page)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({
                "error": str(e),
                "message": "An error occurred while fetching user data"
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# REQUEST MODULE 

class CreateSkillRequestView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')
            
            if not user_id or not email:
                return Response({"error": "User ID, email and target user ID are required"}, status=status.HTTP_400_BAD_REQUEST)

            response = skills_handlers.send_request(data)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while sending the request"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
class GetSkillsRequestsView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')

            if not user_id or not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)

            response = skills_handlers.get_skills_requests(user_id)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while fetching skills requests"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class UpdateSkillRequestStatusView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')
            request_id = data.get('request_id')
            new_status = data.get('status', 'accepted')

            if not user_id or not email or not request_id:
                return Response({"error": "User ID, email and request ID are required"}, status=status.HTTP_400_BAD_REQUEST)

            response = skills_handlers.update_skill_request(user_id, request_id,new_status)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while accepting the skill request"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# ADMIN MODULE
class GetAllUsersView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            page = int(request.data.get("page", 1))  # Default to page 1
            response = admin_handlers.get_all_users(page)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response(
                {"error": str(e), "message": "An error occurred while fetching all users"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
class DeleteUserByIDView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response
            data = request.data
            user_id = data.get('user_id')
            response = admin_handlers.delete_user_by_id(user_id)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response(
                {"error": str(e), "message": "An error occurred while fetching all users"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
class AddUserInBlockListView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response
            
            data = request.data
            email = data.get('email')
            user_id = data.get('user_id')

            if not user_id or not email:
                return Response({"error": "User ID, email and target user ID are required"}, status=status.HTTP_400_BAD_REQUEST)

            response = admin_handlers.add_user_in_block_list(user_id)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while adding user to block list"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
class GetAllRequestedByView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            page = int(request.data.get("page", 1))  # Default to page 1

            if not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)

            response = admin_handlers.get_all_requested_by(page)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while fetching all requested by"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GetAllRequestedToView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            page = int(request.data.get("page", 1))  # Default to page 1

            if not email:
                return Response({"error": "User ID and email is required"}, status=status.HTTP_400_BAD_REQUEST)

            response = admin_handlers.get_all_requested_to(page)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while fetching all requested to"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)    
        


# FEEDBACK MODULE
class SubmitFeedbackView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            email = data.get('email')
            rated_from = data.get('given_by')
            rated_to = data.get('given_to')
            rating = data.get('rating')
            feedback = data.get('comment')

            if not rated_from or not rated_to or not rating or not email or not feedback:
                return Response({"error": "User ID, email and feedback are required"}, status=status.HTTP_400_BAD_REQUEST)

            response = skills_handlers.submit_feedback(data)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while sending feedback"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        
# EMAIL HANDLER
class SendEmailAnnouncementsView(APIView):
    def post(self, request):
        try:
            authenticate_request_status, error_response = authenticate_request(request)
            if not authenticate_request_status:
                return error_response

            data = request.data
            title = data.get('title')
            message = data.get('message')
            requested_to = data.get('requested_to')

            if not title or not message or not requested_to:
                return Response({"error": "Subject, body and recipient email are required"}, status=status.HTTP_400_BAD_REQUEST)
            
            response = email_handlers.send_admin_email(data)
            return Response(response, status=response['status'])

        except Exception as e:
            return Response({"error": str(e), "message": "An error occurred while sending the email"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SendBirthdayEmailsAPIView(APIView):
    """
    POST endpoint to send birthday emails to users whose birthday is today.
    No authentication required (for now).
    """

    def post(self, request):
        try:
            response = email_handlers.send_birthday_emails()
            return Response(response,status=response.get("status"))
        except Exception as e:
            return Response(
                {
                    "status":status.HTTP_500_INTERNAL_SERVER_ERROR,
                    "message":"INTERNAL SERVER ERROR",
                    "error":str(e)
                },
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
            
class TestPostAPIView(APIView):
    def post(self, request):
        return Response({"message": "POST request received successfully."}, status=status.HTTP_200_OK)

    def get(self, request):
        return Response({"message": "GET request received."}, status=status.HTTP_200_OK)