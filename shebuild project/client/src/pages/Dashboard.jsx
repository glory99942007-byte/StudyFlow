import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, ArrowDownUp, BookOpen, CalendarDays, Check, Clock3, Plus, Search,
  Target, TrendingUp,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { apiRequest } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import SessionCard from "../components/SessionCard.jsx";
import WeeklyPlanner from "../components/WeeklyPlanner.jsx";
import useSessions from "../hooks/useSessions.js";
import { dateKey, mondayOf, reminderState, sessionStart } from "../lib/studyPlanner.js";

function greetingFor(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function StatCard({ icon: Icon, label, value, detail, tone = "blue" }) {
  return (
    <article className={`stat-card stat-${tone}`}>
      <div className="stat-top"><span className="stat-icon"><Icon size={18} /></span><span>{label}</span></div>
      <strong className="stat-value">{value}</strong>
      {detail && <span className="stat-detail">{detail}</span>}
    </article>
  );
}

export default function Dashboard() {
  const { token, user } = useAuth();
  const { sessions, loading, error, setError, refresh } = useSessions();
  const [now, setNow] = useState(new Date());
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("upcoming");
  const [notice, setNotice] = useState("");
  const location = useLocation();
  const navigate = useNavigate();
  const today = dateKey(now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!location.state?.notice) return;
    setNotice(location.state.notice);
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, location.state, navigate]);

  const completedSessions = useMemo(() => sessions.filter((session) => session.status === "Completed"), [sessions]);
  const pendingSessions = useMemo(() => sessions.filter((session) => session.status === "Pending"), [sessions]);
  const overdueSessions = useMemo(
    () => pendingSessions.filter((session) => reminderState(session, now) === "Overdue"),
    [pendingSessions, now],
  );
  const todaySessions = useMemo(() => sessions.filter((session) => session.studyDate === today), [sessions, today]);
  const todayCompleted = todaySessions.filter((session) => session.status === "Completed").length;
  const dailyCompletion = todaySessions.length ? Math.round((todayCompleted / todaySessions.length) * 100) : 0;
  const totalPlannedMinutes = sessions.reduce((total, session) => total + session.duration, 0);
  const completedMinutes = completedSessions.reduce((total, session) => total + session.duration, 0);
  const weekStart = mondayOf(now);
  const weekStartKey = dateKey(weekStart);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const weekSessions = sessions.filter((session) => {
    const start = session.studyDate;
    return start >= weekStartKey && start < dateKey(weekEnd);
  });
  const weekPlannedMinutes = weekSessions.reduce((total, session) => total + session.duration, 0);
  const weekCompletedMinutes = weekSessions
    .filter((session) => session.status === "Completed")
    .reduce((total, session) => total + session.duration, 0);
  const weeklyProgress = weekPlannedMinutes ? Math.round((weekCompletedMinutes / weekPlannedMinutes) * 100) : 0;
  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";

  const reminders = useMemo(() => {
    const groups = { "Due now": [], Upcoming: [], Overdue: [] };
    sessions
      .filter((session) => session.status === "Pending")
      .sort((a, b) => sessionStart(a) - sessionStart(b))
      .forEach((session) => {
        const state = reminderState(session, now);
        if (state) groups[state].push(session);
      });
    return groups;
  }, [sessions, now]);

  const visibleSessions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return sessions
      .filter((session) => !normalizedQuery
        || session.subject.toLowerCase().includes(normalizedQuery)
        || (session.topic || "").toLowerCase().includes(normalizedQuery))
      .filter((session) => !dateFilter || session.studyDate === dateFilter)
      .filter((session) => statusFilter === "all" || session.status === statusFilter)
      .sort((a, b) => {
        const difference = sessionStart(a) - sessionStart(b);
        return sortOrder === "upcoming" ? difference : -difference;
      });
  }, [sessions, query, dateFilter, statusFilter, sortOrder]);

  async function toggleSession(session) {
    setError("");
    setNotice("");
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
    setNotice("");
    try {
      await apiRequest(`/sessions/${session._id}`, { method: "DELETE", token });
      await refresh();
      setNotice("Study session deleted.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const dateLabel = now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <div className="page-wrap dashboard-page">
      <header className="page-header">
        <div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {dateLabel}</div>
          <h1>{greetingFor(now.getHours())}, {firstName}</h1>
          <p>Keep your momentum going, one focused session at a time.</p>
        </div>
        <Link to="/sessions/new" className="button button-primary"><Plus size={17} /> Add a session</Link>
      </header>

      {notice && <div className="success-banner" role="status"><Check size={16} /> {notice}<button onClick={() => setNotice("")} aria-label="Dismiss message">×</button></div>}
      {error && <div className="error-banner" role="alert"><AlertCircle size={16} /> {error}<button onClick={refresh}>Try again</button></div>}

      <section className="stats-grid" aria-label="Study overview">
        <article className="stat-card stat-progress">
          <div className="stat-top"><span className="stat-icon"><Target size={18} /></span><span>Daily completion</span></div>
          <div className="stat-progress-line"><strong>{dailyCompletion}%</strong><span>{todayCompleted} of {todaySessions.length} today</span></div>
          <div className="progress-track"><span style={{ width: `${dailyCompletion}%` }} /></div>
        </article>
        <StatCard icon={BookOpen} label="Total sessions" value={sessions.length} detail="Across your planner" />
        <StatCard icon={Check} label="Completed sessions" value={completedSessions.length} detail="Marked complete" tone="green" />
        <StatCard icon={Clock3} label="Pending" value={pendingSessions.length} detail="Still on your plan" tone="sky" />
        <StatCard icon={AlertCircle} label="Overdue" value={overdueSessions.length} detail="Pending past reminders" tone="amber" />
        <StatCard icon={CalendarDays} label="Planned minutes" value={totalPlannedMinutes} detail="All scheduled sessions" tone="sky" />
        <StatCard icon={Clock3} label="Minutes studied" value={completedMinutes} detail="From completed sessions" tone="green" />
        <StatCard icon={TrendingUp} label="Weekly progress" value={`${weeklyProgress}%`} detail={`${weekCompletedMinutes} / ${weekPlannedMinutes} min completed`} tone="green" />
      </section>

      <div className="dashboard-overview-grid">
        <section className="panel weekly-panel">
          <WeeklyPlanner
            sessions={sessions}
            now={now}
            onToggle={toggleSession}
            onDelete={deleteSession}
          />
        </section>
        <section className="panel reminders-panel">
          <div className="panel-heading">
            <div><h2>Smart reminders</h2><p>One clear reminder per pending session.</p></div>
            <span className="panel-heading-icon"><Clock3 size={17} /></span>
          </div>
          {loading ? <div className="inline-loading">Loading your reminders…</div> : (
            <div className="reminder-groups">
              {[
                ["Due now", reminders["Due now"]],
                ["Upcoming", reminders.Upcoming.slice(0, 3)],
                ["Overdue", reminders.Overdue],
              ].map(([label, items]) => (
                <div className={`reminder-group reminder-${label.toLowerCase().replace(" ", "-")}`} key={label}>
                  <div className="reminder-group-title"><span />{label}<b>{items.length}</b></div>
                  {items.length ? items.map((session) => (
                    <Link to={`/sessions/${session._id}/edit`} className="reminder-row" key={session._id}>
                      <strong>{session.subject}</strong>
                      <span>{session.topic || "Study session"} · {session.studyDate} at {session.reminderTime}</span>
                    </Link>
                  )) : <p className="reminder-empty">No {label.toLowerCase()} sessions.</p>}
                  {label === "Upcoming" && reminders.Upcoming.length > items.length && (
                    <span className="reminder-more">+{reminders.Upcoming.length - items.length} more upcoming</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="panel session-manager">
        <div className="panel-heading manager-heading">
          <div><h2>All study sessions</h2><p>Search, filter, and keep your learning plan in order.</p></div>
          <span className="record-count">{visibleSessions.length} shown</span>
        </div>
        <div className="session-filters">
          <label className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search subject or topic" aria-label="Search subject or topic" /></label>
          <label className="filter-field"><CalendarDays size={16} /><input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} aria-label="Filter by date" /></label>
          <label className="filter-field"><Check size={16} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status"><option value="all">All statuses</option><option value="Pending">Pending</option><option value="Completed">Completed</option></select></label>
          <label className="filter-field sort-field"><ArrowDownUp size={16} /><select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} aria-label="Sort sessions"><option value="upcoming">Upcoming first</option><option value="latest">Latest first</option></select></label>
        </div>
        {loading ? <div className="panel-loading">Loading your sessions…</div> : visibleSessions.length ? (
          <div className="session-list">
            {visibleSessions.map((session) => (
              <SessionCard key={session._id} session={session} onToggle={toggleSession} onDelete={deleteSession} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={sessions.length ? "No matching sessions" : "Your plan starts here"}
            description={sessions.length ? "Try changing the search or filters." : "Add a study session and give your goals a little structure."}
          />
        )}
      </section>
      <footer className="dashboard-footer"><span>StudyFlow · Your learning, at your pace.</span><Link to="/focus"><TimerIcon /> Start a focus block</Link></footer>
    </div>
  );
}

function TimerIcon() {
  return <Clock3 size={14} />;
}
