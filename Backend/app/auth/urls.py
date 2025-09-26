from django.urls import path
from .views import *
app_name = 'auth'

urlpatterns = [
    path('StatusCheck/', StatusCheckView.as_view(), name='status_check'),
    # admin
    path('admin/login/', AdminLoginView.as_view(), name='admin_login'),
    path('admin/get-all-agencies/', GetAllAgenciesView.as_view(), name='get_all_agencies'),
    path('admin/get-all-hospitals/', GetAllHospitalsView.as_view(), name='get_all_hospitals'),
    path('admin/get-all-donors/', GetAllDonorsView.as_view(), name='get_all_donors'),
    path('admin/get-all-events/', GetAllEventsView.as_view(), name='get_all_events'),
    path('admin/get-all-agency-requests/', GetAllAgencyRequestsView.as_view(), name='get_all_agency_requests'),
    path('admin/get-all-hospital-requests/', GetAllHospitalRequestsView.as_view(), name='get_all_hospital_requests'),
    
    # donor api's
    path('DonorRegister/', DonorRegisterView.as_view(), name='donor_register'),
    path('donor/aadhaar-verify/', DonorAadhaarVerifyView.as_view(), name='donor_aadhaar_verify'),
    path('donor/login/', DonorLoginView.as_view(), name='donor_login'),
    path('donor/get-profile/', DonorGetProfileView.as_view(), name='donor_get_profile'),
    path('donor/nearby-events/', DonorNearbyEventsView.as_view(), name='donor_nearby_events'),
    path('donor/register-event/', DonorRegisterEventView.as_view(), name='donor_register_event'),
    path('donor/donation-history/', DonorDonationHistoryView.as_view(), name='donor_donation_history'),
    path('donor/view-all-registered-events/', DonorViewAllRegisteredEvents.as_view(), name='donor_view_all_registered_events'),
    path('apply-organ-donate/', ApplyOrganDonateView.as_view(), name='apply_organ_donate'),
    
    # agency api's
    path('request/agency/',RequestAgencyView.as_view(), name='request_agency'),
    path('request/hospital/',RequestHospitalView.as_view(), name='request_hospital'),
    # path()
    path('agency/register/', AgencyRegisterView.as_view(), name='agency_register'),
    path('hospital/register/', HospitalRegisterView.as_view(), name='hospital_register'),
    
    path('bloodbank/login/', AgencyLoginView.as_view(), name='agency_login'),
    path('hospital/login/', HospitalLoginView.as_view(), name='hospital_login'),
    path('agency/create-blood-donation-event/', CreateBloodDonationEventView.as_view(), name='create_blood_donation_event')
    # path('request/hosp/', AgencyRegisterView.as_view(), name='agency_register'),
    

]
