import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getJob, applyToJob, getRole } from "../api";

interface Job {
  id: number;
  title: string;
  company_name: string;
  location: string;
  employment_type: string;
  experience_level: string;
  industry: string;
  salary_range: string;
  job_working_mode: string;
  job_description: string;
}

export default function JobDetailPage() {
  const { id } = useParams();
  const [job, setJob] = useState<Job | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const role = getRole();

  useEffect(() => {
    getJob(Number(id)).then(setJob);
  }, [id]);

  const handleApply = async () => {
    if (!file) return;
    setLoading(true);
    setMsg("");
    try {
      const res = await applyToJob(Number(id), file);
      if (res.error) {
        setMsg(res.error);
      } else {
        setMsg(`Applied! Match score: ${res.match_score}`);
      }
    } catch (err) {
      console.error(err);
      setMsg("Failed to apply. Check if backend and Ollama are running.");
    } finally {
      setLoading(false);
    }
  };

  if (!job) return <p>Loading...</p>;

  return (
    <div style={{ maxWidth: 700 }}>
      <h2>{job.title}</h2>
      <p><strong>{job.company_name}</strong> &middot; {job.location}</p>
      <p>{job.employment_type} &middot; {job.experience_level} &middot; {job.industry}</p>
      <p>Salary: {job.salary_range} &middot; Mode: {job.job_working_mode}</p>
      <h3>Description</h3>
      <pre style={{ whiteSpace: "pre-wrap" }}>{job.job_description}</pre>

      {role === "CANDIDATE" && (
        <div style={{ marginTop: 20, padding: 16, border: "1px solid #ccc", borderRadius: 4 }}>
          <h3>Apply</h3>
          <input type="file" accept=".pdf" onChange={e => setFile(e.target.files?.[0] || null)} />
          <br />
          <button onClick={handleApply} disabled={!file || loading} style={{ marginTop: 8 }}>
            {loading ? "Submitting..." : "Submit Application"}
          </button>
          {msg && <p style={{ marginTop: 8 }}>{msg}</p>}
        </div>
      )}
    </div>
  );
}
