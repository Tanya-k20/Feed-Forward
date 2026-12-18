import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requestPasswordReset, resetPassword } from "../services/storage";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestCode = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const c = await requestPasswordReset(email);
      setDevCode(c);
      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const doReset = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      await resetPassword(email, code, password);
      setStep(3);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page auth-page">
      <form className="card form-card" onSubmit={step === 1 ? requestCode : doReset}>
        <h2>Reset your password</h2>
        {error && <div className="alert alert-error">{error}</div>}

        {step === 1 && (
          <>
            <p className="muted">Enter your account email and we'll send you a reset code.</p>
            <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
            <button className="btn btn-block" disabled={loading}>{loading ? "Sending…" : "Send reset code"}</button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="alert alert-success">
              This demo has no email server, so here's your code: <strong>{devCode}</strong>
            </div>
            <label>6-digit code<input value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} /></label>
            <label>New password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <button className="btn btn-block" disabled={loading}>{loading ? "Resetting…" : "Reset password"}</button>
          </>
        )}

        {step === 3 && <div className="alert alert-success">Password updated! Redirecting to login…</div>}

        <p className="small center"><Link to="/login">Back to login</Link></p>
      </form>
    </div>
  );
}
