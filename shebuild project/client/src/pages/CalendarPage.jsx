import { useMemo, useState } from "react";
import { AlertCircle, CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import SessionCard from "../components/SessionCard.jsx";
import useSessions from "../hooks/useSessions.js";
import { dateFromKey, dateKey, monthGrid } from "../lib/studyPlanner.js";

export default function CalendarPage() {
  const { token } = useAuth();
  const { sessions, loading, error, setError, refresh } = useSessions();
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => dateKey());
  const [notice, setNotice] = useState("");
  const today = dateKey();
  const days = useMemo(() => monthGrid(month), [month]);
  const sessionsByDate = useMemo(() => sessions.reduce((groups, session) => {
    groups[session.studyDate] = [...(groups[session.studyDate] || []), session];
    return groups;
  }, {}), [sessions]);
  const selectedSessions = (sessionsByDate[selectedDate] || [])
    .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));

  function moveMonth(amount) {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function goToToday() {
    const now = new Date();
    setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(dateKey(now));
  }

  async function toggleSession(session) {
    setError("");
    try {
      const status = session.status === "Completed" ? "Pending" : "Completed";
      await apiRequest(`/sessions/${session._id}`, { method: "PUT", token, body: JSON.stringify({ status }) });
      await refresh();
      setNotice(`Session marked ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteSession(session) {
    if (!window.confirm(`Delete “${session.subject}”? This cannot be undone.`)) return;
    setError("");
    try {
      await apiRequest(`/sessions/${session._id}`, { method: "DELETE", token });
      await refresh();
      setNotice("Study session deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const monthLabel = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const selectedLabel = dateFromKey(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <div className="page-wrap content-page">
      <header className="page-header">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> PLANNING AHEAD</div><h1>Calendar</h1><p>See your study plan across the month.</p></div>
        <Link to={`/sessions/new?date=${selectedDate}`} className="button button-primary"><Plus size={17} /> Add to selected day</Link>
      </header>
      {notice && <div className="success-banner" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}
      {error && <div className="error-banner" role="alert"><AlertCircle size={16} /> {error}<button onClick={refresh}>Try again</button></div>}
      <section className="calendar-layout">
        <div className="panel calendar-panel">
          <div className="calendar-toolbar">
            <div className="calendar-month"><CalendarDays size={20} /><h2>{monthLabel}</h2></div>
            <div className="calendar-controls">
              <button className="button button-outline" onClick={goToToday}>Today</button>
              <button className="icon-button" onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
              <button className="icon-button" onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
            </div>
          </div>
          <div className="calendar-grid calendar-weekdays">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="calendar-grid calendar-days">
            {days.map((day) => {
              const key = dateKey(day);
              const daySessions = sessionsByDate[key] || [];
              return (
                <button
                  className={`calendar-day ${day.getMonth() === month.getMonth() ? "" : "outside-month"} ${key === today ? "calendar-today" : ""} ${key === selectedDate ? "calendar-selected" : ""}`}
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  aria-label={`${day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}, ${daySessions.length} sessions`}
                  aria-pressed={key === selectedDate}
                >
                  <span className="calendar-day-number">{day.getDate()}</span>
                  {daySessions.length > 0 && (
                    <span className="calendar-session-indicator">
                      <span className="calendar-dots">
                        {daySessions.slice(0, 4).map((session) => <i className={session.status === "Completed" ? "done" : ""} key={session._id} />)}
                      </span>
                      <small>{daySessions.length} {daySessions.length === 1 ? "session" : "sessions"}</small>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend"><span><i className="legend-pending" /> Pending</span><span><i className="legend-completed" /> Completed</span></div>
        </div>
        <aside className="panel selected-day-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">SELECTED DAY</div><h2>{selectedLabel}</h2></div>
            <Link to={`/sessions/new?date=${selectedDate}`} className="icon-button add-day-button" aria-label="Add session on selected day"><Plus size={18} /></Link>
          </div>
          {loading ? <div className="inline-loading">Loading your calendar…</div> : selectedSessions.length ? (
            <div className="session-list">
              {selectedSessions.map((session) => <SessionCard key={session._id} session={session} onToggle={toggleSession} onDelete={deleteSession} />)}
            </div>
          ) : (
            <EmptyState title="Nothing planned yet" description="Add a session to this day when you're ready." />
          )}
        </aside>
      </section>
    </div>
  );
}
