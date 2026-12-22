import { useMemo, useState } from "react";
import { AlertCircle, BookOpen, Check, ChevronDown, ChevronUp, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import SessionCard from "../components/SessionCard.jsx";
import useSessions from "../hooks/useSessions.js";

function organizeSubjects(sessions) {
  const subjects = new Map();
  sessions.forEach((session) => {
    const key = session.subject.trim().toLocaleLowerCase();
    if (!subjects.has(key)) subjects.set(key, { name: session.subject.trim(), sessions: [], topics: new Map() });
    const subject = subjects.get(key);
    subject.sessions.push(session);
    const topicName = session.topic.trim() || "General study";
    const topicKey = topicName.toLocaleLowerCase();
    if (!subject.topics.has(topicKey)) subjects.get(key).topics.set(topicKey, { name: topicName, completed: 0, pending: 0 });
    const topic = subject.topics.get(topicKey);
    if (session.status === "Completed") topic.completed += 1;
    else topic.pending += 1;
  });
  return [...subjects.values()]
    .map((subject) => ({ ...subject, topics: [...subject.topics.values()].sort((a, b) => a.name.localeCompare(b.name)) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export default function SubjectsPage() {
  const { token } = useAuth();
  const { sessions, loading, error, setError, refresh } = useSessions();
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState("");
  const subjects = useMemo(() => organizeSubjects(sessions), [sessions]);
  const visibleSubjects = subjects.filter((subject) => subject.name.toLowerCase().includes(search.trim().toLowerCase()));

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

  return (
    <div className="page-wrap content-page">
      <header className="page-header">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR LEARNING LIBRARY</div><h1>My subjects</h1><p>Topics and progress, grouped from your study sessions.</p></div>
        <Link to="/sessions/new" className="button button-primary"><BookOpen size={17} /> Add a session</Link>
      </header>
      {notice && <div className="success-banner" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}
      {error && <div className="error-banner" role="alert"><AlertCircle size={16} /> {error}<button onClick={refresh}>Try again</button></div>}
      <section className="panel subject-library">
        <div className="panel-heading">
          <div><h2>Subject library</h2><p>{subjects.length} {subjects.length === 1 ? "subject" : "subjects"} from your records</p></div>
          <label className="search-field subject-search"><BookOpen size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a subject" aria-label="Search subjects" /></label>
        </div>
        {loading ? <div className="panel-loading">Loading subjects…</div> : visibleSubjects.length ? (
          <div className="subject-grid">
            {visibleSubjects.map((subject) => {
              const completedTopics = subject.topics.filter((topic) => topic.completed > 0).length;
              const pendingTopics = subject.topics.filter((topic) => topic.pending > 0).length;
              const completedSessions = subject.sessions.filter((session) => session.status === "Completed");
              const completedMinutes = completedSessions.reduce((total, session) => total + session.duration, 0);
              return (
                <SubjectCard
                  key={subject.name}
                  subject={subject}
                  completedTopics={completedTopics}
                  pendingTopics={pendingTopics}
                  completedMinutes={completedMinutes}
                  onToggle={toggleSession}
                  onDelete={deleteSession}
                />
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={sessions.length ? "No subjects match" : "Your subjects will appear here"}
            description={sessions.length ? "Try another subject name." : "Create study sessions to build your subject library automatically."}
          />
        )}
      </section>
    </div>
  );
}

function SubjectCard({ subject, completedTopics, pendingTopics, completedMinutes, onToggle, onDelete }) {
  const [expanded, setExpanded] = useState(true);
  return (
    <article className="subject-card">
      <button className="subject-card-heading" onClick={() => setExpanded((current) => !current)} aria-expanded={expanded}>
        <span className="subject-mark"><BookOpen size={18} /></span>
        <span className="subject-card-title"><strong>{subject.name}</strong><small>{subject.sessions.length} {subject.sessions.length === 1 ? "session" : "sessions"} · {completedMinutes} min completed</small></span>
        {expanded ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
      </button>
      <div className="subject-topic-summary">
        <span><Check size={14} /> {completedTopics} completed topics</span>
        <span><Clock3 size={14} /> {pendingTopics} pending topics</span>
      </div>
      {expanded && (
        <div className="subject-topics">
          {subject.topics.map((topic) => (
            <div className="topic-row" key={topic.name}>
              <span>{topic.name}</span>
              <span className="topic-counts">{topic.completed > 0 && <b className="topic-completed">{topic.completed} done</b>}{topic.pending > 0 && <b className="topic-pending">{topic.pending} pending</b>}</span>
            </div>
          ))}
          <div className="subject-session-list">
            {subject.sessions
              .slice()
              .sort((a, b) => a.studyDate.localeCompare(b.studyDate) || a.reminderTime.localeCompare(b.reminderTime))
              .map((session) => <SessionCard key={session._id} session={session} onToggle={onToggle} onDelete={onDelete} compact />)}
          </div>
        </div>
      )}
    </article>
  );
}
