import { useState } from "react";
import { profile } from "../src/data/portfolio.js";

// Form used by the admin to add or edit an Education (qualification) or Project record.
// Field names match the backend models: title, firstname, lastname, email, completion, description.
const [defaultFirst, ...defaultLast] = profile.name.split(" ");

export const toDateInput = (value) => (value ? String(value).slice(0, 10) : "");

function emptyRecord() {
  return { title: "", firstname: defaultFirst, lastname: defaultLast.join(" "), email: profile.email, completion: "", description: "" };
}

function validate(form) {
  const errors = {};
  if (!form.title.trim()) errors.title = "Title is required.";
  if (!form.description.trim()) errors.description = "Description is required.";
  if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = "Please enter a valid email.";
  return errors;
}

export default function RecordForm({ initial, idPrefix, heading, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => (initial
    ? { ...emptyRecord(), ...initial, completion: toDateInput(initial.completion) }
    : emptyRecord()));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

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
    const payload = {
      title: form.title.trim(),
      firstname: form.firstname.trim(),
      lastname: form.lastname.trim(),
      email: form.email.trim(),
      completion: form.completion || null,
      description: form.description.trim(),
    };
    const result = await onSubmit(payload);
    setSaving(false);
    if (result && result.error) setServerError(result.error);
  }

  const id = (name) => `${idPrefix}-${name}`;
  const field = (name, label, type = "text") => (
    <div className="form-field">
      <label htmlFor={id(name)}>{label}</label>
      <input id={id(name)} name={name} type={type} value={form[name]} onChange={handleChange}
        aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? id(`${name}-error`) : undefined} />
      {errors[name] && <p id={id(`${name}-error`)} className="field-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form className="contact-form record-form" onSubmit={handleSubmit} noValidate>
      <h2>{heading}</h2>
      {serverError && <p className="error-summary" role="alert">{serverError}</p>}
      {field("title", "Title")}
      <div className="field-row">
        {field("completion", "Completion date", "date")}
        {field("email", "Email")}
      </div>
      <div className="field-row">
        {field("firstname", "First name")}
        {field("lastname", "Last name")}
      </div>
      <div className="form-field">
        <label htmlFor={id("description")}>Description</label>
        <textarea id={id("description")} name="description" rows="4" value={form.description} onChange={handleChange}
          aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? id("description-error") : undefined} />
        {errors.description && <p id={id("description-error")} className="field-error">{errors.description}</p>}
      </div>
      <div className="button-row">
        <button className="button" type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
        <button className="button secondary" type="button" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}
