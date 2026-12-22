export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateFromKey(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function shiftDate(date, days) {
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  shifted.setDate(shifted.getDate() + days);
  return shifted;
}

export function mondayOf(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - offset);
  return monday;
}

export function sessionStart(session) {
  return new Date(`${session.studyDate}T${session.reminderTime}:00`);
}

export function sessionEnd(session) {
  return new Date(sessionStart(session).getTime() + session.duration * 60_000);
}

export function reminderState(session, now = new Date()) {
  if (session.status === "Completed") return null;
  const start = sessionStart(session);
  const end = sessionEnd(session);
  if (now >= end) return "Overdue";
  if (now >= start) return "Due now";
  return "Upcoming";
}

export function formatDateRange(start, end) {
  const options = { month: "short", day: "numeric" };
  if (start.getMonth() === end.getMonth()) {
    return `${start.toLocaleDateString(undefined, options)} – ${end.getDate()}, ${end.getFullYear()}`;
  }
  return `${start.toLocaleDateString(undefined, options)} – ${end.toLocaleDateString(undefined, { ...options, year: "numeric" })}`;
}

export function monthGrid(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const start = shiftDate(first, -offset);
  return Array.from({ length: 42 }, (_, index) => shiftDate(start, index));
}
