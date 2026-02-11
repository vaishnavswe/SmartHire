import { useEffect, useState } from "react";
import { getJobs } from "../api";
import { Link } from "react-router-dom";

interface Job {
  id: number;
  title: string;
  company_name: string;
  location: string;
  employment_type: string;
  experience_level: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    getJobs().then(setJobs);
  }, []);

  return (
    <div>
      <h2>Job Listings</h2>
      {jobs.length === 0 && <p>No jobs posted yet.</p>}
      {jobs.map(j => (
        <div key={j.id} style={{ border: "1px solid #ddd", padding: 12, marginBottom: 8, borderRadius: 4 }}>
          <Link to={`/jobs/${j.id}`}><strong>{j.title}</strong></Link>
          <p>{j.company_name} &middot; {j.location} &middot; {j.employment_type} &middot; {j.experience_level}</p>
        </div>
      ))}
    </div>
  );
}
