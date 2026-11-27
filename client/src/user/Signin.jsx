import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signin } from "../api/api-auth.js";
import { useAuth } from "../lib/AuthContext.jsx";
import { Field } from "./Signup.jsx";

export default function Signin() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn, user } = useAuth();
  const [form, setForm] = useState({ email: location.state?.email || "", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }
    setSaving(true);
    const result = await signin({ email: form.email.trim(), password: form.password });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    signIn(result); // saves { token, user } and updates the menu
    navigate(location.state?.from || "/", { replace: true });
  }

  return (
    <section className="section auth-section">
      <p className="eyebrow">WELCOME BACK</p>
      <h1>Sign in</h1>
      {location.state?.signedUp && <p className="notice" role="status">Account created. Please sign in.</p>}
      {location.state?.needAdmin && <p className="error-summary" role="alert">That page is for the admin account. {user ? "You are signed in as a user." : "Please sign in."}</p>}
      <form className="contact-form auth-form" onSubmit={handleSubmit} noValidate>
        {error && <p className="error-summary" role="alert">{error}</p>}
        <Field id="email" label="Email" type="email" value={form.email} onChange={handleChange} autoComplete="email" />
        <Field id="password" label="Password" type="password" value={form.password} onChange={handleChange} autoComplete="current-password" />
        <button className="button" type="submit" disabled={saving}>{saving ? "Signing in…" : "Sign in"}</button>
        <p className="small">No account yet? <Link to="/signup">Sign up</Link></p>
      </form>
    </section>
  );
}
