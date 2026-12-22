import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import SessionCard from "./SessionCard.jsx";
import { dateFromKey, dateKey, formatDateRange, mondayOf, shiftDate } from "../lib/studyPlanner.js";

export default function WeeklyPlanner({ sessions, now = new Date(), onToggle, onDelete }) {
  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => shiftDate(weekStart, index)), [weekStart]);
  const weekEnd = shiftDate(weekStart, 6);
  const selectedSessions = sessions
    .filter((session) => session.studyDate === selectedDate)
    .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));

  function moveWeek(amount) {
    const nextStart = shiftDate(weekStart, amount * 7);
    setWeekStart(nextStart);
    setSelectedDate(dateKey(nextStart));
  }

  function selectToday() {
    const today = new Date();
    setWeekStart(mondayOf(today));
    setSelectedDate(dateKey(today));
  }

  return (
    <div className="weekly-planner">
      <div className="panel-heading weekly-heading">
        <div><h2>Weekly planner</h2><p>Make room for steady progress.</p></div>
        <div className="week-controls">
          <button className="icon-button" onClick={() => moveWeek(-1)} aria-label="Previous week"><ChevronLeft size={18} /></button>
          <span>{formatDateRange(weekStart, weekEnd)}</span>
          <button className="icon-button" onClick={() => moveWeek(1)} aria-label="Next week"><ChevronRight size={18} /></button>
          <button className="button button-outline today-button" onClick={selectToday}>Today</button>
        </div>
      </div>
      <div className="week-grid">
        {dates.map((date) => {
          const key = dateKey(date);
          const daySessions = sessions.filter((session) => session.studyDate === key);
          const done = daySessions.filter((session) => session.status === "Completed").length;
          return (
            <button
              className={`week-day ${key === selectedDate ? "selected" : ""} ${key === dateKey(now) ? "is-today" : ""}`}
              key={key}
              onClick={() => setSelectedDate(key)}
              aria-pressed={key === selectedDate}
            >
              <span className="week-day-name">{date.toLocaleDateString(undefined, { weekday: "short" })}</span>
              <strong className="week-day-number">{date.getDate()}</strong>
              {daySessions.length ? (
                <>
                  <span className="week-day-count">{daySessions.length} {daySessions.length === 1 ? "session" : "sessions"}</span>
                  <span className="week-status-dots" aria-label={`${done} completed, ${daySessions.length - done} pending`}>
                    {daySessions.slice(0, 5).map((session) => (
                      <i className={session.status === "Completed" ? "done" : ""} key={session._id} />
                    ))}
                    {daySessions.length > 5 && <small>+{daySessions.length - 5}</small>}
                  </span>
                </>
              ) : <span className="week-day-count muted-count">—</span>}
            </button>
          );
        })}
      </div>
      <div className="week-selected-heading">
        <div><CalendarDays size={16} /><strong>{dateFromKey(selectedDate).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</strong><span>{selectedSessions.length} planned</span></div>
        <Link className="text-link" to={`/sessions/new?date=${selectedDate}`}><Plus size={15} /> Plan this day</Link>
      </div>
      {selectedSessions.length ? (
        <div className="week-session-list">
          {selectedSessions.map((session) => (
            <SessionCard key={session._id} session={session} onToggle={onToggle} onDelete={onDelete} compact />
          ))}
        </div>
      ) : <p className="week-empty">No sessions planned for this day yet.</p>}
    </div>
  );
}
