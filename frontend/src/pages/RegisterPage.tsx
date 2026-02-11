import { useState } from "react";
import { register } from "../api";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("CANDIDATE");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await register(username, password, role);
    if (res.id) {
      setMsg("Registered! Redirecting to login...");
      setTimeout(() => nav("/login"), 1000);
    } else {
      setMsg(JSON.stringify(res));
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "40px auto" }}>
      <h2>Register</h2>
      {msg && <p>{msg}</p>}
      <form onSubmit={handleSubmit}>
        <div><label>Username</label><br /><input value={username} onChange={e => setUsername(e.target.value)} required /></div>
        <div><label>Password</label><br /><input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></div>
        <div>
          <label>Role</label><br />
          <select value={role} onChange={e => setRole(e.target.value)}>
            <option value="CANDIDATE">Candidate</option>
            <option value="RECRUITER">Recruiter</option>
          </select>
        </div>
        <button type="submit" style={{ marginTop: 10 }}>Register</button>
      </form>
    </div>
  );
}
