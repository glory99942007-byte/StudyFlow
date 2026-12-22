import { useState } from "react";
import { ArrowRight, BookOpenCheck, Check, Clock3, Target } from "lucide-react";
import { Link } from "react-router-dom";

export default function AuthPage({ mode, onSubmit }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (isRegister && form.name.trim().length < 2) {
      setError("Please enter a name with at least 2 characters.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Enter a valid email address.");
      return;
    }
    if (form.password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      await onSubmit(isRegister ? { ...form, name: form.name.trim() } : { email: form.email, password: form.password });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-intro">
        <Link className="brand auth-brand" to="/"><span className="brand-mark"><BookOpenCheck size={21} /></span><span>study<span className="brand-light">flow</span></span></Link>
        <div className="intro-content">
          <span className="eyebrow"><span className="eyebrow-dot" /> YOUR SPACE TO GROW</span>
          <h1>Make time for<br />what <em>matters.</em></h1>
          <p>Plan your learning. Stay consistent. Reach your goals.</p>
          <div className="intro-points">
            <span><Check size={15} /> A plan that fits your day</span>
            <span><Clock3 size={15} /> Gentle reminders, right on time</span>
            <span><Target size={15} /> Progress you can feel</span>
          </div>
        </div>
        <div className="intro-footer">A little focus goes a long way.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <span className="form-kicker">{isRegister ? "GET STARTED" : "WELCOME BACK"}</span>
          <h2>{isRegister ? "Create your account" : "Good to see you."}</h2>
          <p className="auth-subtitle">{isRegister ? "A calmer, clearer way to study starts here." : "Pick up right where you left off."}</p>
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {isRegister && <label>Your name<input name="name" autoComplete="name" value={form.name} onChange={update} placeholder="e.g. Alex Morgan" maxLength={60} required /></label>}
            <label>Email address<input name="email" type="email" autoComplete="email" value={form.email} onChange={update} placeholder="you@example.com" maxLength={254} required /></label>
            <label>Password<input name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} value={form.password} onChange={update} placeholder="At least 8 characters" minLength={8} required /></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button button-primary auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"} {!busy && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="auth-switch">{isRegister ? "Already have an account?" : "New to Studyflow?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
          <div className="auth-privacy">Your study plan is personal and private.</div>
        </div>
      </section>
    </div>
  );
}
