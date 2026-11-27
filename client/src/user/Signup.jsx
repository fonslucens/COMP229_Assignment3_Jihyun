import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUser } from "../api/api-user.js";

const initialForm = { name: "", email: "", password: "", confirmPassword: "" };

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Please enter a valid email address.";
  if (form.password.length < 6) errors.password = "Password must be at least 6 characters.";
  if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords do not match.";
  return errors;
}

export default function Signup() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setServerError("");
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    const result = await createUser({ name: form.name.trim(), email: form.email.trim(), password: form.password });
    setSaving(false);
    if (result.error) {
      setServerError(result.error);
      return;
    }
    // New accounts are always the 'user' role (view only).
    navigate("/signin", { state: { signedUp: true, email: form.email.trim() } });
  }

  return (
    <section className="section auth-section">
      <p className="eyebrow">CREATE ACCOUNT</p>
      <h1>Sign up</h1>
      <p className="lead">Create a user account to sign in. Users can view all portfolio content.</p>
      <form className="contact-form auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="error-summary" role="alert">{serverError}</p>}
        <Field id="name" label="Name" value={form.name} onChange={handleChange} error={errors.name} autoComplete="name" />
        <Field id="email" label="Email" type="email" value={form.email} onChange={handleChange} error={errors.email} autoComplete="email" />
        <Field id="password" label="Password" type="password" value={form.password} onChange={handleChange} error={errors.password} autoComplete="new-password" />
        <Field id="confirmPassword" label="Confirm Password" type="password" value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} autoComplete="new-password" />
        <button className="button" type="submit" disabled={saving}>{saving ? "Creating account…" : "Sign up"}</button>
        <p className="small">Already have an account? <Link to="/signin">Sign in</Link></p>
      </form>
    </section>
  );
}

export function Field({ id, label, type = "text", value, onChange, error, ...rest }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} name={id} type={type} value={value} onChange={onChange}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} {...rest} />
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  );
}
