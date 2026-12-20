import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import { useAuth } from "../AuthContext.jsx";

export default function Register() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      signIn(data); // the API returns a token, so the new user is signed in right away
      navigate("/dashboard");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth">
      <h1>Create your account</h1>
      <form onSubmit={submit} className="stack">
        {error && <div className="error" role="alert">{error}</div>}
        <label className="field">Username
          <input name="username" value={form.username} onChange={change} autoFocus required minLength={3} />
        </label>
        <label className="field">Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label className="field">Password
          <input name="password" type="password" value={form.password} onChange={change} required minLength={6} />
          <small>At least 6 characters.</small>
        </label>
        <button className="btn primary" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="muted">Already registered? <Link to="/login">Sign in</Link></p>
    </main>
  );
}
