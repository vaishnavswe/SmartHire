from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile, Job, Application


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)
    role = serializers.ChoiceField(choices=["CANDIDATE", "RECRUITER"])

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            password=validated_data["password"],
        )
        Profile.objects.create(user=user, role=validated_data["role"])
        return user


class UserSerializer(serializers.ModelSerializer):
    role = serializers.CharField(source="profile.role", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "role"]


class JobSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Job
        fields = [
            "id", "title", "company_name", "location", "employment_type",
            "experience_level", "industry", "salary_range", "job_working_mode",
            "job_description", "created_by", "created_at",
        ]
        read_only_fields = ["id", "created_by", "created_at"]


class ApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Application
        fields = [
            "id", "job", "candidate", "resume_file", "name", "email",
            "skills", "work_experience", "education", "certifications",
            "projects", "experience_summary", "match_score", "raw_ai_output",
            "created_at",
        ]
        read_only_fields = fields


class ApplicationListSerializer(serializers.ModelSerializer):
    candidate_username = serializers.CharField(source="candidate.username", read_only=True)

    class Meta:
        model = Application
        fields = [
            "id", "candidate_username", "name", "email", "skills",
            "work_experience", "education", "certifications", "projects",
            "experience_summary", "match_score", "created_at",
        ]
