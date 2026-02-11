import { useState } from "react";
import { createJob } from "../api";
import { useNavigate } from "react-router-dom";

const fields = [
  { name: "title", label: "Job Title" },
  { name: "company_name", label: "Company Name" },
  { name: "location", label: "Location" },
  { name: "employment_type", label: "Employment Type" },
  { name: "experience_level", label: "Experience Level" },
  { name: "industry", label: "Industry" },
  { name: "salary_range", label: "Salary Range" },
  { name: "job_working_mode", label: "Working Mode" },
];

export default function CreateJobPage() {
  const [form, setForm] = useState<Record<string, string>>({});
  const [desc, setDesc] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createJob({ ...form, job_description: desc });
    if (res.id) {
      nav("/recruiter");
    } else {
      setMsg(JSON.stringify(res));
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "20px auto" }}>
      <h2>Post a Job</h2>
      {msg && <p style={{ color: "red" }}>{msg}</p>}
      <form onSubmit={handleSubmit}>
        {fields.map(f => (
          <div key={f.name} style={{ marginBottom: 8 }}>
            <label>{f.label}</label><br />
            <input value={form[f.name] || ""} onChange={e => setForm({ ...form, [f.name]: e.target.value })} required style={{ width: "100%" }} />
          </div>
        ))}
        <div style={{ marginBottom: 8 }}>
          <label>Job Description</label><br />
          <textarea value={desc} onChange={e => setDesc(e.target.value)} required rows={8} style={{ width: "100%" }} />
        </div>
        <button type="submit">Create Job</button>
      </form>
    </div>
  );
}
