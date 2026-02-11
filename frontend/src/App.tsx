import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { isLoggedIn, getRole, logout } from "./api";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import JobsPage from "./pages/JobsPage";
import JobDetailPage from "./pages/JobDetailPage";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import CreateJobPage from "./pages/CreateJobPage";
import ApplicationsPage from "./pages/ApplicationsPage";

function Nav() {
  const role = getRole();
  return (
    <nav style={{ padding: "10px 20px", borderBottom: "1px solid #ccc", display: "flex", gap: 16, alignItems: "center" }}>
      <strong>SmartHire</strong>
      {isLoggedIn() && <Link to="/jobs">Jobs</Link>}
      {role === "RECRUITER" && <Link to="/recruiter">My Jobs</Link>}
      {role === "RECRUITER" && <Link to="/create-job">Post Job</Link>}
      <span style={{ flex: 1 }} />
      {isLoggedIn() ? (
        <button onClick={() => { logout(); window.location.href = "/login"; }}>Logout</button>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Nav />
      <div style={{ padding: 20 }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/recruiter" element={<RecruiterDashboard />} />
          <Route path="/create-job" element={<CreateJobPage />} />
          <Route path="/recruiter/jobs/:id/applications" element={<ApplicationsPage />} />
          <Route path="*" element={<Navigate to={isLoggedIn() ? "/jobs" : "/login"} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
