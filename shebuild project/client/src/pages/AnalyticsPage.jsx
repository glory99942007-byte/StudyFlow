import { useEffect, useMemo, useState } from "react";
import { AlertCircle, BarChart3, BookOpen, CalendarDays, Check, Clock3, Target, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import useSessions from "../hooks/useSessions.js";
import { dateKey, mondayOf, reminderState, shiftDate } from "../lib/studyPlanner.js";

export default function AnalyticsPage() {
  const { sessions, loading, error, refresh } = useSessions();
  const [now, setNow] = useState(new Date());
  const today = dateKey(now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const completed = sessions.filter((session) => session.status === "Completed");
  const pending = sessions.filter((session) => session.status === "Pending");
  const totalStudied = completed.reduce((total, session) => total + session.duration, 0);
  const totalPlanned = sessions.reduce((total, session) => total + session.duration, 0);
  const overdue = pending.filter((session) => reminderState(session, now) === "Overdue").length;
  const weekStart = mondayOf(now);
  const weekStartKey = dateKey(weekStart);
  const weekEndKey = dateKey(shiftDate(weekStart, 7));
  const weekSessions = sessions.filter((session) => session.studyDate >= weekStartKey && session.studyDate < weekEndKey);
  const weekPlanned = weekSessions.reduce((total, session) => total + session.duration, 0);
  const weekCompleted = weekSessions.filter((session) => session.status === "Completed")
    .reduce((total, session) => total + session.duration, 0);
  const subjectStats = useMemo(() => {
    const groups = new Map();
    sessions.forEach((session) => {
      const key = session.subject.trim().toLocaleLowerCase();
      if (!groups.has(key)) groups.set(key, { name: session.subject.trim(), planned: 0, completed: 0, sessions: 0 });
      const group = groups.get(key);
      group.planned += session.duration;
      group.sessions += 1;
      if (session.status === "Completed") group.completed += session.duration;
    });
    return [...groups.values()].sort((a, b) => b.completed - a.completed || b.planned - a.planned || a.name.localeCompare(b.name));
  }, [sessions]);
  const mostStudied = subjectStats.find((subject) => subject.completed > 0);
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const day = shiftDate(weekStart, index);
    const key = dateKey(day);
    const daySessions = weekSessions.filter((session) => session.studyDate === key);
    return {
      day,
      planned: daySessions.reduce((total, session) => total + session.duration, 0),
      completed: daySessions.filter((session) => session.status === "Completed")
        .reduce((total, session) => total + session.duration, 0),
    };
  });
  const chartMax = Math.max(1, ...weekDays.map((day) => day.planned));
  const donePercent = sessions.length ? Math.round((completed.length / sessions.length) * 100) : 0;

  return (
    <div className="page-wrap content-page">
      <header className="page-header">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> YOUR PROGRESS, FROM YOUR PLAN</div><h1>Study analytics</h1><p>Understand how your time and consistency are adding up.</p></div>
        <Link to="/" className="button button-outline"><Target size={16} /> Back to planner</Link>
      </header>
      {error && <div className="error-banner" role="alert"><AlertCircle size={16} /> {error}<button onClick={refresh}>Try again</button></div>}
      {loading ? <div className="panel panel-loading">Loading your study analytics…</div> : (
        <>
          <section className="analytics-kpis">
            <AnalyticsKpi icon={Clock3} label="Minutes studied" value={totalStudied} detail="From completed sessions" />
            <AnalyticsKpi icon={CalendarDays} label="Planned minutes" value={totalPlanned} detail="All recorded sessions" />
            <AnalyticsKpi icon={Check} label="Completed sessions" value={completed.length} detail={`${donePercent}% of your sessions`} />
            <AnalyticsKpi icon={TrendingUp} label="This week" value={`${weekCompleted} min`} detail={`${weekPlanned} min planned`} />
          </section>
          <div className="analytics-grid">
            <section className="panel analytics-panel weekly-analytics">
              <div className="panel-heading"><div><h2>This week's study</h2><p>Completed minutes against your planned time.</p></div><span className="panel-heading-icon"><BarChart3 size={18} /></span></div>
              <div className="weekly-chart" role="img" aria-label="Weekly planned and completed study minutes">
                {weekDays.map(({ day, planned, completed: dayCompleted }) => (
                  <div className="chart-day" key={dateKey(day)}>
                    <div className="chart-bar-area">
                      <span className="chart-planned" style={{ height: `${planned / chartMax * 100}%` }} title={`${planned} planned minutes`} />
                      <span className="chart-completed" style={{ height: `${dayCompleted / chartMax * 100}%` }} title={`${dayCompleted} completed minutes`} />
                    </div>
                    <strong>{day.toLocaleDateString(undefined, { weekday: "short" })}</strong>
                    <small>{dayCompleted}m</small>
                  </div>
                ))}
              </div>
              <div className="chart-legend"><span><i className="legend-planned" /> Planned</span><span><i className="legend-completed" /> Completed</span></div>
              <div className="week-analytics-total"><span>{weekCompleted} <small>min completed</small></span><span>{weekPlanned ? Math.round(weekCompleted / weekPlanned * 100) : 0}% of this week's plan</span></div>
            </section>

            <section className="panel analytics-panel completion-analytics">
              <div className="panel-heading"><div><h2>Session status</h2><p>How your scheduled sessions stand.</p></div><span className="panel-heading-icon"><Target size={18} /></span></div>
              <div className="status-total"><strong>{sessions.length}</strong><span>total sessions</span></div>
              <div className="status-progress"><span className="status-done" style={{ width: `${donePercent}%` }} /></div>
              <div className="status-breakdown">
                <div><span className="status-dot completed-dot" /> Completed <strong>{completed.length}</strong></div>
                <div><span className="status-dot pending-dot" /> Pending <strong>{pending.length}</strong></div>
                <div><span className="status-dot overdue-dot" /> Overdue <strong>{overdue}</strong></div>
              </div>
              <div className="status-footnote">{today ? `As of ${new Date(`${today}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : ""} · Based on your saved sessions</div>
            </section>
          </div>

          <section className="panel subject-analytics">
            <div className="panel-heading"><div><h2>Study time by subject</h2><p>Completed minutes show time from sessions you marked complete.</p></div><BookOpen size={19} className="muted-icon" /></div>
            {subjectStats.length ? (
              <>
                {mostStudied && <div className="most-studied"><span className="most-studied-icon"><TrendingUp size={17} /></span><span><small>Most studied subject</small><strong>{mostStudied.name}</strong></span><b>{mostStudied.completed} min</b></div>}
                <div className="subject-bars">
                  {subjectStats.map((subject) => (
                    <div className="subject-bar-row" key={subject.name}>
                      <div className="subject-bar-label"><strong>{subject.name}</strong><span>{subject.completed} / {subject.planned} min · {subject.sessions} {subject.sessions === 1 ? "session" : "sessions"}</span></div>
                      <div className="subject-bar-track"><span style={{ width: `${subject.planned ? subject.completed / subject.planned * 100 : 0}%` }} /></div>
                    </div>
                  ))}
                </div>
              </>
            ) : <EmptyState title="No study data yet" description="Your subject analytics will build from the sessions you add." />}
          </section>
        </>
      )}
    </div>
  );
}

function AnalyticsKpi({ icon: Icon, label, value, detail }) {
  return <article className="analytics-kpi"><span className="analytics-kpi-icon"><Icon size={18} /></span><span className="analytics-kpi-label">{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

