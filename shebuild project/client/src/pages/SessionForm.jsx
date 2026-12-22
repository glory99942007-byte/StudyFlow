import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Clock3, Save } from "lucide-react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";
import { dateFromKey, dateKey } from "../lib/studyPlanner.js";

function todayString() {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

function blankSession(preferredDate) {
  const parsedDate = preferredDate && /^\d{4}-\d{2}-\d{2}$/.test(preferredDate) ? dateFromKey(preferredDate) : null;
  const validDate = parsedDate && dateKey(parsedDate) === preferredDate;
  return { subject: "", topic: "", studyDate: validDate ? preferredDate : todayString(), reminderTime: "09:00", duration: "60" };
}

export default function SessionForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const editing = Boolean(id);
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => blankSession(searchParams.get("date")));
  const [customDuration, setCustomDuration] = useState("");
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!editing) return;
    let active = true;
    apiRequest(`/sessions/${id}`, { token })
      .then(({ session }) => {
        if (active) setForm({
          subject: session.subject,
          topic: session.topic || "",
          studyDate: session.studyDate,
          reminderTime: session.reminderTime,
          duration: String(session.duration),
        });
      })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [editing, id, token]);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (form.subject.trim().length < 2) {
      setError("Subject must be at least 2 characters.");
      return;
    }
    const duration = Number(form.duration === "custom" ? customDuration : form.duration);
    if (!form.studyDate || !form.reminderTime || !Number.isInteger(duration) || duration < 5 || duration > 720) {
      setError("Choose a date and time, and set a duration between 5 and 720 minutes.");
      return;
    }
    setSaving(true);
    const payload = { ...form, subject: form.subject.trim(), topic: form.topic.trim(), duration };
    try {
      await apiRequest(editing ? `/sessions/${id}` : "/sessions", {
        method: editing ? "PUT" : "POST", token, body: JSON.stringify(payload),
      });
      navigate("/", { replace: true, state: { notice: editing ? "Study session updated." : "Study session added." } });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="page-wrap"><div className="panel-loading">Loading session…</div></div>;

  return (
    <div className="page-wrap form-page">
      <header className="topbar"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to planner</Link><span className="topbar-date"><span className="date-dot" /> {editing ? "EDIT SESSION" : "NEW SESSION"}</span></header>
      <div className="form-page-heading">
        <span className="eyebrow"><span className="eyebrow-dot" /> MAKE A PLAN</span>
        <h1>{editing ? "Edit your session" : "Plan a study session"}</h1>
        <p>A little structure can make a big difference.</p>
      </div>
      <form className="session-form panel" onSubmit={submit} noValidate>
        <div className="form-section-label"><span>01</span> THE FOCUS</div>
        <div className="form-grid">
          <label className="field-wide">Subject<input name="subject" value={form.subject} onChange={update} placeholder="e.g. Biology" maxLength={80} required /></label>
          <label className="field-wide">Topic <span className="optional">(optional)</span><input name="topic" value={form.topic} onChange={update} placeholder="e.g. Cell structure" maxLength={120} /></label>
        </div>
        <div className="form-divider" />
        <div className="form-section-label"><span>02</span> MAKE TIME</div>
        <div className="form-grid">
          <label>Date<div className="input-with-icon"><CalendarDays size={16} /><input type="date" name="studyDate" value={form.studyDate} onChange={update} required /></div></label>
          <label>Reminder time<div className="input-with-icon"><Clock3 size={16} /><input type="time" name="reminderTime" value={form.reminderTime} onChange={update} required /></div></label>
          <label>Duration<select name="duration" value={form.duration} onChange={update}>
            {!["25", "30", "45", "60", "90", "120", "180", "custom"].includes(form.duration) && <option value={form.duration}>{form.duration} minutes</option>}
            <option value="25">25 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">1 hour</option><option value="90">1 hour 30 min</option><option value="120">2 hours</option><option value="180">3 hours</option><option value="custom">Custom</option>
          </select></label>
          {form.duration === "custom" && <label>Custom duration<input type="number" name="customDuration" value={customDuration} onChange={(event) => setCustomDuration(event.target.value)} min="5" max="720" placeholder="Minutes" required /></label>}
        </div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="form-actions"><Link to="/" className="button button-quiet">Cancel</Link><button className="button button-primary" type="submit" disabled={saving}><Save size={16} /> {saving ? "Saving…" : editing ? "Save changes" : "Add to my plan"}</button></div>
      </form>
    </div>
  );
}
