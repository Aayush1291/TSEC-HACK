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
    path('donor/get-all-offers/', DonorGetAllOffersView.as_view(), name='donor_get_all_offers'),
    path('donor/blood-donate-history/', DonorBloodDonateHistoryView.as_view(), name='donor_blood_donate_history'),
    path('donor/get-redeemed-offers/', DonorGetRedeemedOffersView.as_view(), name='donor_get_redeemed_offers'),
    path('donor/apply-redeem-offer/', DonorApplyRedeemOfferView.as_view(), name='donor_apply_redeem_offer'),

    # agency api's
    path('agency/setAlertLimit/',SetAlertLimitView.as_view(), name='set_alert_limit'),
    path('agency/getAlertLimit/',GetAlertLimitView.as_view(), name='get_alert_limit'),
    path('agency/create-blood-donation-event/', CreateBloodDonationEventView.as_view(), name='create_blood_donation_event'),
    path('agency/get-all-events/', AgencyGetAllEventsView.as_view(), name='agency_get_all_events'),
    path('agency/addEventDonationRecord/', AddEventDonationRecordView.as_view(), name='add_donation_record'),
    path('agency/getEventDonationRecords/', GetEventDonationRecordsView.as_view(), name='get_donation_records'),
    path('agency/getInventory/', GetInventoryView.as_view(), name='get_inventory'),
    path('agency/updateInventory/', UpdateInventoryView.as_view(), name='update_inventory'),
    path('agency/getAllContractRequests/', GetAllContractRequestsView.as_view(), name='get_all_contract_requests'),
    path('agency/udpateContractRequestStatus/', UpdateContractRequestStatusView.as_view(), name='update_contract_request_status'),
    path('agency/dispatchBlood/', DispatchBloodView.as_view(), name='dispatch_blood'),
    # path('agency/sendQuickRestockRequest/', SendQuickRestockRequestView.as_view(), name='send_quick_restock_request'),
    
    path('request/agency/',RequestAgencyView.as_view(), name='request_agency'),
    path('request/hospital/',RequestHospitalView.as_view(), name='request_hospital'),
    
    # path()
    path('agency/register/', AgencyRegisterView.as_view(), name='agency_register'),
    path('hospital/register/', HospitalRegisterView.as_view(), name='hospital_register'),
    path('hospital/sendContractRequest/', SendContractRequestView.as_view(), name='send_contract_request'),
    path('hospital/sendSOSBloodRequest/', SendSOSBloodRequestView.as_view(), name='send_sos_blood_request'),
    path('hospital/getAllSOSBloodRequests/', GetAllSOSBloodRequestsView.as_view(), name='get_all_sos_blood_requests'),
    path('bloodbank/login/', AgencyLoginView.as_view(), name='agency_login'),
    path('hospital/login/', HospitalLoginView.as_view(), name='hospital_login'),
    path('agency/create-blood-donation-event/', CreateBloodDonationEventView.as_view(), name='create_blood_donation_event'),
    # path('request/hosp/', AgencyRegisterView.as_view(), name='agency_register'),
    path('organ/create-available/', CreateAvailableOrganDataView.as_view(), name='create_available_organ_data'),
    path('organ/create-request/', CreateOrganRequestDataView.as_view(), name='create_organ_request_data'),

    # HOSPITAL OFFERS
    path('hospital/get-all-offers/', HospitalGetAllOffersView.as_view(), name='hospital_get_all_offers'),
    path('hospital/create-offer/', HospitalCreateOfferView.as_view(), name='hospital_create_offer'),
    path('hospital/redeem-offer/', HospitalRedeemOfferView.as_view(), name='hospital_redeem_offer'),    
]
