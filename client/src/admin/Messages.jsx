import { useEffect, useState } from "react";
import contactApi from "../api/api-contact.js";
import { validateContact } from "../utils/validateContact.js";

const formatDateTime = (value) => (value ? new Date(value).toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }) : "");

// Admin only: read, edit and delete the messages sent from the Contact form.
export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState(null);

  async function load() {
    const result = await contactApi.list();
    if (result.error) setError(result.error);
    else {
      setError("");
      setMessages(result);
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(message) {
    if (!window.confirm(`Delete the message from ${message.firstname || ""} ${message.lastname || ""}? This cannot be undone.`)) return;
    const result = await contactApi.remove(message._id);
    if (result.error) return setError(result.error);
    setNotice("Message deleted.");
    load();
  }

  async function handleSave(id, data) {
    const result = await contactApi.update(id, data);
    if (result.error) return result;
    setEditingId(null);
    setNotice("Message updated.");
    load();
    return result;
  }

  return (
    <section className="section">
      <p className="eyebrow">ADMIN · CONTACT MESSAGES</p>
      <h1>Messages</h1>
      <p className="lead">Messages sent from the Contact page. Only the admin account can see this page.</p>
      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error-summary" role="alert">{error}</p>}
      {loading && <p className="loading">Loading messages…</p>}
      {!loading && !error && messages.length === 0 && <p className="view-note">No messages yet.</p>}
      <div className="record-list">
        {messages.map((m) => (
          <div className="record" key={m._id}>
            {editingId === m._id ? (
              <MessageForm message={m} onSave={(data) => handleSave(m._id, data)} onCancel={() => setEditingId(null)} />
            ) : (
              <article className="message-card">
                <div className="message-head">
                  <h2>{m.firstname} {m.lastname}</h2>
                  <span className="education-date">{formatDateTime(m.created)}</span>
                </div>
                <p className="message-meta">
                  <a href={`mailto:${m.email}`}>{m.email}</a>{m.contactNumber && <> · {m.contactNumber}</>}
                </p>
                <p className="message-body">{m.message || "(no message)"}</p>
                <div className="record-actions">
                  <button className="button secondary small" type="button" onClick={() => setEditingId(m._id)}>Edit</button>
                  <button className="button danger small" type="button" onClick={() => handleDelete(m)}>Delete</button>
                </div>
              </article>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function MessageForm({ message, onSave, onCancel }) {
  const [form, setForm] = useState({
    firstName: message.firstname || "",
    lastName: message.lastname || "",
    contactNumber: message.contactNumber || "",
    email: message.email || "",
    message: message.message || "",
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validateContact(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const result = await onSave({
      firstname: form.firstName.trim(), lastname: form.lastName.trim(), email: form.email.trim(),
      contactNumber: form.contactNumber.trim(), message: form.message.trim(),
    });
    if (result && result.error) setServerError(result.error);
  }

  const id = (n) => `msg-${message._id}-${n}`;
  const input = (name, label, type = "text") => (
    <div className="form-field">
      <label htmlFor={id(name)}>{label}</label>
      <input id={id(name)} name={name} type={type} value={form[name]} onChange={handleChange} aria-invalid={Boolean(errors[name])} />
      {errors[name] && <p className="field-error">{errors[name]}</p>}
    </div>
  );

  return (
    <form className="contact-form record-form" onSubmit={handleSubmit} noValidate>
      <h2>Edit message</h2>
      {serverError && <p className="error-summary" role="alert">{serverError}</p>}
      <div className="field-row">{input("firstName", "First Name")}{input("lastName", "Last Name")}</div>
      <div className="field-row">{input("email", "Email", "email")}{input("contactNumber", "Contact Number", "tel")}</div>
      <div className="form-field">
        <label htmlFor={id("message")}>Message</label>
        <textarea id={id("message")} name="message" rows="4" value={form.message} onChange={handleChange} aria-invalid={Boolean(errors.message)} />
        {errors.message && <p className="field-error">{errors.message}</p>}
      </div>
      <div className="button-row">
        <button className="button" type="submit">Save changes</button>
        <button className="button secondary" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
