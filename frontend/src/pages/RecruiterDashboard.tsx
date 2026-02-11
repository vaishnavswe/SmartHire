import { useEffect, useState } from "react";
import { getRecruiterJobs } from "../api";
import { Link } from "react-router-dom";

interface RecruiterJob {
  id: number;
  title: string;
  company_name: string;
  total_applicants: number;
  average_score: number;
}

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState<RecruiterJob[]>([]);

  useEffect(() => {
    getRecruiterJobs().then(setJobs);
  }, []);

  return (
    <div>
      <h2>My Jobs</h2>
      {jobs.length === 0 && <p>No jobs created yet.</p>}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #333", textAlign: "left" }}>
            <th style={{ padding: 8 }}>Title</th>
            <th style={{ padding: 8 }}>Company</th>
            <th style={{ padding: 8 }}>Applicants</th>
            <th style={{ padding: 8 }}>Avg Score</th>
            <th style={{ padding: 8 }}></th>
          </tr>
        </thead>
        <tbody>
          {jobs.map(j => (
            <tr key={j.id} style={{ borderBottom: "1px solid #ddd" }}>
              <td style={{ padding: 8 }}>{j.title}</td>
              <td style={{ padding: 8 }}>{j.company_name}</td>
              <td style={{ padding: 8 }}>{j.total_applicants}</td>
              <td style={{ padding: 8 }}>{j.average_score}</td>
              <td style={{ padding: 8 }}>
                <Link to={`/recruiter/jobs/${j.id}/applications`}>View Applicants</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
