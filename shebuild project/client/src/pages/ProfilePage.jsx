import { useEffect, useState } from "react";
import { AlertCircle, Check, Mail, Save, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";

export default function ProfilePage() {
  const { token, user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/auth/me", { token })
      .then(({ user: currentUser }) => {
        if (!active) return;
        setName(currentUser.name);
        setEmail(currentUser.email);
        updateUser(currentUser);
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token, updateUser]);

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setError("Name must be between 2 and 60 characters.");
      return;
    }

    setSaving(true);
    try {
      const { user: savedUser } = await apiRequest("/auth/profile", {
        method: "PUT",
        token,
        body: JSON.stringify({ name: trimmedName }),
      });
      setName(savedUser.name);
      setEmail(savedUser.email);
      updateUser(savedUser);
      setNotice("Your profile has been updated.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="page-wrap content-page">
      <header className="page-header">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR ACCOUNT</div><h1>My profile</h1><p>Keep your StudyFlow account details up to date.</p></div>
        <Link to="/" className="button button-outline">Back to planner</Link>
      </header>
      {error && <div className="error-banner" role="alert"><AlertCircle size={16} /> {error}</div>}
      {notice && <div className="success-banner" role="status"><Check size={16} /> {notice}</div>}
      {loading ? <div className="panel panel-loading">Loading your profile…</div> : (
        <div className="profile-layout">
          <section className="panel profile-card">
            <div className="profile-card-heading"><span className="profile-large-avatar">{name.trim().charAt(0).toUpperCase() || "S"}</span><div><h2>{name || "Learner"}</h2><p>{email}</p></div></div>
            <div className="profile-note"><Check size={16} /><span>Your profile is connected to your private StudyFlow account.</span></div>
          </section>
          <section className="panel profile-form-panel">
            <div className="panel-heading"><div><h2>Personal details</h2><p>Your name is shown in your planner greeting.</p></div></div>
            <form className="profile-form" onSubmit={saveProfile} noValidate>
              <label>Full name<div className="profile-input"><UserRound size={17} /><input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required /></div></label>
              <label>Email address<div className="profile-input profile-readonly"><Mail size={17} /><input type="email" value={email} readOnly aria-readonly="true" /><span>Verified at sign-in</span></div></label>
              <div className="profile-form-footer"><span>Email changes aren't available in this version.</span><button className="button button-primary" type="submit" disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save changes"}</button></div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
