import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getRecruiterJobApplications } from "../api";

interface AppData {
  id: number;
  candidate_username: string;
  name: string;
  email: string;
  skills: string[];
  work_experience: { company: string; role: string }[];
  education: { institution: string; degree: string }[];
  experience_summary: string;
  match_score: number;
}

interface PageData {
  job: { title: string; company_name: string };
  total_applicants: number;
  average_score: number;
  applications: AppData[];
}

export default function ApplicationsPage() {
  const { id } = useParams();
  const [data, setData] = useState<PageData | null>(null);

  useEffect(() => {
    getRecruiterJobApplications(Number(id)).then(setData);
  }, [id]);

  if (!data) return <p>Loading...</p>;

  return (
    <div>
      <h2>Applicants for: {data.job.title}</h2>
      <p>Total: {data.total_applicants} &middot; Average Score: {data.average_score}</p>

      {data.applications.length === 0 && <p>No applications yet.</p>}
      {data.applications.map(a => (
        <div key={a.id} style={{ border: "1px solid #ddd", padding: 12, marginBottom: 10, borderRadius: 4 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>{a.name || a.candidate_username}</strong>
            <span style={{ fontSize: 18, fontWeight: "bold", color: a.match_score >= 70 ? "green" : a.match_score >= 40 ? "orange" : "red" }}>
              {a.match_score}
            </span>
          </div>
          {a.email && <p>Email: {a.email}</p>}
          {a.skills.length > 0 && <p>Skills: {a.skills.join(", ")}</p>}
          {a.experience_summary && <p>{a.experience_summary}</p>}
          {a.work_experience.length > 0 && (
            <div>
              <strong>Experience:</strong>
              <ul>{a.work_experience.map((w, i) => <li key={i}>{w.role} at {w.company}</li>)}</ul>
            </div>
          )}
          {a.education.length > 0 && (
            <div>
              <strong>Education:</strong>
              <ul>{a.education.map((ed, i) => <li key={i}>{ed.degree} - {ed.institution}</li>)}</ul>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
