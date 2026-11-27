import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../src/lib/AuthContext.jsx";
import RecordForm from "./RecordForm.jsx";

export const formatDate = (value) => (value
  ? new Date(value).toLocaleDateString("en-CA", { year: "numeric", month: "short", timeZone: "UTC" })
  : "");

// Loads a collection from the backend and shows it to everyone.
// Admin only: Add / Edit / Delete buttons (Create, Update, Delete of CRUD).
export default function RecordManager({ api, singular, plural, idPrefix, renderItem }) {
  const { isAdmin, isSignedIn } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const load = useCallback(async () => {
    const result = await api.list(); // Read
    if (result.error) setError(result.error);
    else {
      setError("");
      setItems(result);
    }
    setLoading(false);
  }, [api]);

  useEffect(() => { load(); }, [load]);

  async function handleCreate(data) {
    const result = await api.create(data);
    if (result.error) return result;
    setAdding(false);
    setNotice(`${singular} added.`);
    await load();
    return result;
  }

  async function handleUpdate(id, data) {
    const result = await api.update(id, data);
    if (result.error) return result;
    setEditingId(null);
    setNotice(`${singular} updated.`);
    await load();
    return result;
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) return;
    const result = await api.remove(item._id);
    if (result.error) {
      setError(result.error);
      return;
    }
    setNotice(`${singular} deleted.`);
    await load();
  }

  return (
    <>
      {isAdmin ? (
        <div className="admin-bar">
          <p><span className="role-badge">Admin</span> You can add, edit and delete {plural}.</p>
          {!adding && <button className="button" type="button" onClick={() => { setAdding(true); setEditingId(null); setNotice(""); }}>+ Add {singular.toLowerCase()}</button>}
        </div>
      ) : (
        <p className="view-note">{isSignedIn ? "You are signed in as a user (view only)." : <>Viewing as a guest. <Link to="/signin">Sign in</Link> as admin to manage {plural}.</>}</p>
      )}

      {notice && <p className="notice" role="status">{notice}</p>}
      {error && <p className="error-summary" role="alert">{error}</p>}

      {isAdmin && adding && (
        <RecordForm idPrefix={`${idPrefix}-new`} heading={`New ${singular.toLowerCase()}`} submitLabel={`Add ${singular.toLowerCase()}`}
          onSubmit={handleCreate} onCancel={() => setAdding(false)} />
      )}

      {loading && <p className="loading">Loading {plural}…</p>}
      {!loading && !error && items.length === 0 && <p className="view-note">No {plural} yet.</p>}

      <div className="record-list">
        {items.map((item) => (
          <div key={item._id} className="record">
            {editingId === item._id ? (
              <RecordForm idPrefix={`${idPrefix}-${item._id}`} initial={item} heading={`Edit ${singular.toLowerCase()}`} submitLabel="Save changes"
                onSubmit={(data) => handleUpdate(item._id, data)} onCancel={() => setEditingId(null)} />
            ) : (
              <>
                {renderItem(item)}
                {isAdmin && (
                  <div className="record-actions">
                    <button className="button secondary small" type="button" onClick={() => { setEditingId(item._id); setAdding(false); setNotice(""); }}>Edit</button>
                    <button className="button danger small" type="button" onClick={() => handleDelete(item)}>Delete</button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
