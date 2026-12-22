import { Check, Clock3, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

export function formatTime(value) {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

export default function SessionCard({ session, onDelete, onToggle, compact = false }) {
  const completed = session.status === "Completed";

  return (
    <article className={`session-card ${completed ? "is-complete" : ""} ${compact ? "compact" : ""}`}>
      <div className="session-time">
        <span>{formatTime(session.reminderTime)}</span>
        <i />
      </div>
      <div className="session-body">
        <div className="session-title-row">
          <h3>{session.subject}</h3>
          {completed && <span className="completed-pill"><Check size={12} /> Done</span>}
        </div>
        <p>{session.topic || "Study session"}</p>
        <span className="duration"><Clock3 size={13} /> {session.duration} min</span>
      </div>
      <div className="session-actions">
        <button className={`icon-button complete-button ${completed ? "checked" : ""}`} onClick={() => onToggle(session)} aria-label={completed ? "Mark as pending" : "Mark as completed"} title={completed ? "Mark as pending" : "Mark as completed"}>
          <Check size={16} />
        </button>
        <Link className="icon-button" to={`/sessions/${session._id}/edit`} aria-label="Edit session" title="Edit session"><Pencil size={15} /></Link>
        <button className="icon-button delete-button" onClick={() => onDelete(session)} aria-label="Delete session" title="Delete session"><Trash2 size={15} /></button>
      </div>
    </article>
  );
}
