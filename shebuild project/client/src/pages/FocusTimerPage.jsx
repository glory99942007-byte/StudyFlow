import { useEffect, useState } from "react";
import { Check, Clock3, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Link } from "react-router-dom";

const FOCUS_SECONDS = 25 * 60;

function formatRemaining(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function FocusTimerPage() {
  const [remaining, setRemaining] = useState(FOCUS_SECONDS);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running || remaining !== 0) return;
    setRunning(false);
    setFinished(true);
  }, [running, remaining]);

  function startOrResume() {
    if (finished || remaining === 0) setRemaining(FOCUS_SECONDS);
    setFinished(false);
    setStarted(true);
    setRunning(true);
  }

  function pause() {
    setRunning(false);
  }

  function reset() {
    setRunning(false);
    setStarted(false);
    setFinished(false);
    setRemaining(FOCUS_SECONDS);
  }

  function finishEarly() {
    if (!window.confirm("Finish this focus block now? This will not mark any planned study session as completed.")) return;
    setRunning(false);
    setFinished(true);
  }

  const progress = ((FOCUS_SECONDS - remaining) / FOCUS_SECONDS) * 100;

  return (
    <div className="page-wrap content-page">
      <header className="page-header">
        <div><div className="eyebrow"><span className="eyebrow-dot" /> ONE THING AT A TIME</div><h1>Focus timer</h1><p>Set aside 25 minutes for one distraction-free study block.</p></div>
        <Link to="/" className="button button-outline"><Clock3 size={16} /> My planner</Link>
      </header>
      <section className="focus-layout">
        <div className="panel focus-timer-panel">
          <span className="focus-kicker"><Timer size={16} /> POMODORO FOCUS</span>
          <div className={`timer-face ${finished ? "timer-finished" : ""}`}>
            <svg viewBox="0 0 220 220" aria-hidden="true">
              <circle className="timer-track" cx="110" cy="110" r="96" />
              <circle className="timer-progress" cx="110" cy="110" r="96" style={{ strokeDashoffset: `${603 - (603 * progress / 100)}` }} />
            </svg>
            <div className="timer-reading"><strong>{formatRemaining(remaining)}</strong><span>{finished ? "Block complete" : running ? "Stay focused" : started ? "Paused" : "Ready when you are"}</span></div>
          </div>
          <div className="timer-controls">
            {!running ? (
              <button className="button button-primary timer-main-button" onClick={startOrResume}><Play size={17} fill="currentColor" /> {started && !finished ? "Resume focus" : finished ? "Start another block" : "Start focus"}</button>
            ) : <button className="button button-primary timer-main-button" onClick={pause}><Pause size={17} fill="currentColor" /> Pause</button>}
            <button className="button button-outline" onClick={reset}><RotateCcw size={16} /> Reset</button>
            {started && !finished && <button className="button button-quiet" onClick={finishEarly}><Check size={16} /> Finish block</button>}
          </div>
          {finished && <div className="success-banner timer-success" role="status"><Check size={16} /> Focus block finished. Your planned sessions were not changed.</div>}
          <p className="timer-note">Completing the timer never changes a study session. Mark a scheduled session complete from My Planner when you confirm it.</p>
        </div>
        <aside className="focus-side">
          <div className="panel focus-guide">
            <span className="guide-number">01</span><h2>Choose one goal</h2><p>Decide what you want to make progress on before you begin.</p>
            <span className="guide-number">02</span><h2>Give it your attention</h2><p>Work for 25 minutes. Pause any time if you need a break.</p>
            <span className="guide-number">03</span><h2>Celebrate the effort</h2><p>When the timer ends, take a breath and choose what comes next.</p>
          </div>
          <div className="focus-tip"><Clock3 size={17} /><span><strong>A focus block is personal.</strong><br />It is not saved as a scheduled session or used to change your study records.</span></div>
        </aside>
      </section>
    </div>
  );
}
