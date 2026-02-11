from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from django.shortcuts import get_object_or_404
from django.db.models import Avg, Count
from .models import Profile, Job, Application
from .serializers import (
    RegisterSerializer, UserSerializer, JobSerializer,
    ApplicationSerializer, ApplicationListSerializer,
)
from core.ai.resume_parser import parse_resume

from pypdf import PdfReader
import io


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class IsRecruiter:
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "profile")
            and request.user.profile.role == "RECRUITER"
        )


class IsCandidate:
    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and hasattr(request.user, "profile")
            and request.user.profile.role == "CANDIDATE"
        )


class JobListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        jobs = Job.objects.all().order_by("-created_at")
        return Response(JobSerializer(jobs, many=True).data)


class JobDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, job_id):
        job = get_object_or_404(Job, id=job_id)
        return Response(JobSerializer(job).data)


class JobCreateView(APIView):
    permission_classes = [IsAuthenticated, IsRecruiter]

    def post(self, request):
        serializer = JobSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(created_by=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ApplyToJobView(APIView):
    permission_classes = [IsAuthenticated, IsCandidate]
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, job_id):
        job = get_object_or_404(Job, id=job_id)

        if Application.objects.filter(job=job, candidate=request.user).exists():
            return Response({"error": "Already applied."}, status=status.HTTP_400_BAD_REQUEST)

        resume_file = request.FILES.get("resume")
        if not resume_file:
            return Response({"error": "Resume file is required."}, status=status.HTTP_400_BAD_REQUEST)

        reader = PdfReader(io.BytesIO(resume_file.read()))
        full_text = ""
        for page in reader.pages:
            full_text += page.extract_text() or ""

        resume_file.seek(0)

        ai_data = parse_resume(full_text, job.job_description)

        ai_email = ai_data.get("email", "")
        email_value = ai_email if ai_email and ai_email.strip() else None

        application = Application.objects.create(
            job=job,
            candidate=request.user,
            resume_file=resume_file,
            raw_resume_text=full_text,
            name=ai_data.get("name", ""),
            email=email_value,
            skills=ai_data.get("skills", []),
            work_experience=ai_data.get("work_experience", []),
            education=ai_data.get("education", []),
            certifications=ai_data.get("certifications", []),
            projects=ai_data.get("projects", []),
            experience_summary=ai_data.get("experience_summary", ""),
            match_score=ai_data.get("match_score", 0),
            raw_ai_output=ai_data,
        )
        return Response(ApplicationSerializer(application).data, status=status.HTTP_201_CREATED)


class RecruiterJobsView(APIView):
    permission_classes = [IsAuthenticated, IsRecruiter]

    def get(self, request):
        jobs = Job.objects.filter(created_by=request.user).order_by("-created_at")
        data = []
        for job in jobs:
            stats = job.applications.aggregate(
                total=Count("id"),
                avg_score=Avg("match_score"),
            )
            job_data = JobSerializer(job).data
            job_data["total_applicants"] = stats["total"]
            job_data["average_score"] = round(stats["avg_score"] or 0, 2)
            data.append(job_data)
        return Response(data)


class RecruiterJobApplicationsView(APIView):
    permission_classes = [IsAuthenticated, IsRecruiter]

    def get(self, request, job_id):
        job = get_object_or_404(Job, id=job_id, created_by=request.user)
        applications = job.applications.order_by("-match_score")
        stats = applications.aggregate(
            total=Count("id"),
            avg_score=Avg("match_score"),
        )
        return Response({
            "job": JobSerializer(job).data,
            "total_applicants": stats["total"],
            "average_score": round(stats["avg_score"] or 0, 2),
            "applications": ApplicationListSerializer(applications, many=True).data,
        })
