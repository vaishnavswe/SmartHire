from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):
    ROLE_CHOICES = [
        ("CANDIDATE", "Candidate"),
        ("RECRUITER", "Recruiter"),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)

    def __str__(self):
        return f"{self.user.username} ({self.role})"


class Job(models.Model):
    title = models.CharField(max_length=255)
    company_name = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    employment_type = models.CharField(max_length=100)
    experience_level = models.CharField(max_length=100)
    industry = models.CharField(max_length=100)
    salary_range = models.CharField(max_length=100)
    job_working_mode = models.CharField(max_length=100)
    job_description = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name="jobs")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Application(models.Model):
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="applications")
    candidate = models.ForeignKey(User, on_delete=models.CASCADE, related_name="applications")
    resume_file = models.FileField(upload_to="resumes/")
    raw_resume_text = models.TextField(default="")
    name = models.CharField(max_length=255, default="")
    email = models.EmailField(null=True, blank=True)
    skills = models.JSONField(default=list)
    work_experience = models.JSONField(default=list)
    education = models.JSONField(default=list)
    certifications = models.JSONField(default=list)
    projects = models.JSONField(default=list)
    experience_summary = models.TextField(default="")
    match_score = models.FloatField(default=0)
    raw_ai_output = models.JSONField(default=dict)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("job", "candidate")

    def __str__(self):
        return f"{self.name} -> {self.job.title}"