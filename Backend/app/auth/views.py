# app/views.py
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .Handlers import auth_handlers, agency_handlers
import datetime

class StatusCheckView(APIView):
    def get(self, request):
        data = auth_handlers.status_check()
        return Response(data, status=status.HTTP_200_OK)

class CreateUserView(APIView):
    def post(self, request):
        try:
            data = request.data
            profile_pic = request.FILES.get("profile_pic",None)
            result = auth_handlers.createUser(data, profile_pic)
            return Response(result, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class DonorRegisterView(APIView):
    def post(self, request):
        try:
            data = request.data
            result = auth_handlers.donor_register(data)
            return Response(result, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class DonorAadhaarVerifyView(APIView):
    def post(self, request):
        try:
            entered_data = request.data.get("entered_data", {})
            aadhaar_qr_data = request.data.get("aadhaar_qr_data")

            result = auth_handlers.donor_aadhaar_verify(entered_data, aadhaar_qr_data)

            if result.get("success"):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            return Response({"success": False, "error": str(e)},
                            status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class RequestAgencyView(APIView):
    def post(self, request):
        try:
            data = request.data
            print(data)
            result = agency_handlers.request_agency(data)
            if(result.get("success")):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class AgencyRegisterView(APIView):
    def post(self, request):
        try:
            data = request.data
            result = agency_handlers.register_agency(data)
            if(result.get("success")):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class HospitalRegisterView(APIView):
    def post(self, request):
        try:
            data = request.data
            result = agency_handlers.register_hospital(data)
            if(result.get("success")):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class RequestHospitalView(APIView):
    def post(self, request):
        try:
            data = request.data
            print(data)
            result = agency_handlers.request_hospital(data)
            if(result.get("success")):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
class CreateBloodDonationEventView(APIView):
    def post(self, request):
        try:
            data = request.data
            result = agency_handlers.create_blood_donation_event(data)
            if(result.get("success")):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class AdminLoginView(APIView):
    def post(self, request):
        try:
            data = request.data
            email = data.get("email")
            password = data.get("password")
            result = auth_handlers.auth_admin_login(email, password)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_401_UNAUTHORIZED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class AgencyLoginView(APIView):
    def post(self, request):
        try:
            data = request.data
            email = data.get("email")
            password = data.get("password")
            result = auth_handlers.auth_agency_login(email, password)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_401_UNAUTHORIZED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    

class HospitalLoginView(APIView):
    def post(self, request):
        try:
            data = request.data
            email = data.get("email")
            password = data.get("password")
            result = auth_handlers.auth_hospital_login(email, password)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_401_UNAUTHORIZED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class GetAllAgenciesView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_agencies()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class GetAllHospitalsView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_hospitals()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class GetAllDonorsView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_donors()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
class GetAllEventsView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_events()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class GetAllAgencyRequestsView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_agency_requests()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class GetAllHospitalRequestsView(APIView):
    def get(self, request):
        try:
            result = agency_handlers.get_all_hospital_requests()
            return Response(result, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
class DonorLoginView(APIView):
    def post(self, request):
        try:
            data = request.data
            email = data.get("email")
            password = data.get("password")
            result = auth_handlers.auth_donor_login(email, password)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_401_UNAUTHORIZED)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class DonorGetProfileView(APIView):
    def get(self, request):
        try:
            email = request.query_params.get("email")
            result = auth_handlers.get_donor_profile(email)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class DonorNearbyEventsView(APIView):
    def post(self, request):
        try:
            donor_id = request.data.get("donor_id")
            result = auth_handlers.get_nearby_events(donor_id)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class DonorRegisterEventView(APIView):
    def post(self, request):
        try:
            data = request.data
            donor_id = data.get("donor_id")
            event_id = data.get("event_id")
            result = auth_handlers.register_donor_event(donor_id, event_id)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

class DonorDonationHistoryView(APIView):
    def get(self, request):
        try:
            email = request.query_params.get("email")
            result = auth_handlers.get_donor_donation_history(email)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class DonorViewAllRegisteredEvents(APIView):
    def post(self, request):
        try:
            data = request.data
            donor_id = data.get("donor_id")
            result = auth_handlers.get_all_registered_events(donor_id)
            if result.get("success"):
                return Response(result, status=status.HTTP_200_OK)
            else:
                return Response(result, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        
class ApplyOrganDonateView(APIView):
    def post(self, request):
        try:
            data = request.data
            result = auth_handlers.apply_organ_donate(data)
            if result.get("success"):
                return Response(result, status=status.HTTP_201_CREATED)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"success": False, "error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
