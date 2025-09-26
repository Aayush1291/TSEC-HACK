from django.urls import path
from .views import *
app_name = 'portal'

urlpatterns = [
    path('StatusCheckPortal/', StatusCheckPortalView.as_view(), name='status_check_protal'),
    path('getUserByID/',GetUserByIDView.as_view(),name='get_user_by_id'),
    path('updateUserProfile/', UpdateUserProfileView.as_view(), name='update_user_profile'),
    
    # SKLLS MODULE -------
    path('searchSkills/', SearchSkillsView.as_view(), name='search_skills'),
    path('getMatchedUsers/', GetMatchedUsersView.as_view(), name='get_users'),
    
    # REQUEST MODULE -------
    path('createSkillRequests/', CreateSkillRequestView.as_view(), name='create_skill_request'),
    path('getSkillsRequests/', GetSkillsRequestsView.as_view(), name='get_skills_requests'),
    path('updateSkillRequestsStatus/', UpdateSkillRequestStatusView.as_view(), name='accept_skill_request'),
    
    # RATING AND FEEDBACK MODULE
    path('submitFeedback/', SubmitFeedbackView.as_view(), name='send_feedback'),
    
    # ADMIN MODULE -------
    path('getAllUsers/', GetAllUsersView.as_view(), name='get_all_users'),
    path('addUserInBlockList/', AddUserInBlockListView.as_view(), name='get_all_users'),
    path('deleteUserByID/', DeleteUserByIDView.as_view(), name='delete_user'),
    path('getAllRequestedTo/', GetAllRequestedToView.as_view(), name='get_all_requested_to'),
    path('getAllRequestedBy/', GetAllRequestedByView.as_view(), name='get_all_requested_by'),

    
    # NOTIFICATION / EMAIL MODULE -------
    path('sendEmailAnnouncements/', SendEmailAnnouncementsView.as_view(), name='send_email_announcements'),
    
    path("sendBirthDayEmail/", SendBirthdayEmailsAPIView.as_view(), name="send-birthday-email"),
    path("test-post/", TestPostAPIView.as_view(), name="test-post"),   
]