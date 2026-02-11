from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import (
    RegisterView, MeView, JobListView, JobDetailView,
    JobCreateView, ApplyToJobView, RecruiterJobsView,
    RecruiterJobApplicationsView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", TokenObtainPairView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("jobs/", JobListView.as_view()),
    path("jobs/<int:job_id>/", JobDetailView.as_view()),
    path("jobs/<int:job_id>/apply/", ApplyToJobView.as_view()),
    path("jobs/create/", JobCreateView.as_view()),
    path("recruiter/jobs/", RecruiterJobsView.as_view()),
    path("recruiter/jobs/<int:job_id>/applications/", RecruiterJobApplicationsView.as_view()),
]

