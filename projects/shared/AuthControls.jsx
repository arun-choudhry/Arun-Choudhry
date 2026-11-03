import { useEffect, useState } from 'react';
import { LogIn, LogOut, ShieldCheck, UserRound, X } from 'lucide-react';
import { apiRequest, clearAuth, saveAuth, storedUser } from './api.js';
import './auth.css';

export function AuthControls({ project }) {
  const [user, setUser] = useState(() => storedUser(project));
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('login');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');

  useEffect(() => {
    const changed = (event) => { if (event.detail?.project === project) setUser(event.detail.user); };
    const askToOpen = (event) => {
      if (!event.detail?.project || event.detail.project === project) {
        setMode('login'); setNotice(''); setError('Please sign in to continue.'); setOpen(true);
      }
    };
    window.addEventListener('demo-auth:changed', changed);
    window.addEventListener('demo-auth:open', askToOpen);
    if (storedUser(project)) {
      apiRequest(project, '/auth/me').then(setUser).catch(() => clearAuth(project));
    }
    return () => {
      window.removeEventListener('demo-auth:changed', changed);
      window.removeEventListener('demo-auth:open', askToOpen);
    };
  }, [project]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(''); setNotice('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email')).trim();
    const payload = { email, password: form.get('password') };
    if (mode === 'register') payload.displayName = form.get('displayName');
    try {
      if (mode === 'register') {
        const result = await apiRequest(project, '/auth/register', { method: 'POST', body: JSON.stringify(payload), auth: false });
        setPendingEmail(result.email || email);
        setNotice(result.message || 'Check your inbox for a verification link.');
        setMode('verification');
        return;
      }
      const result = await apiRequest(project, '/auth/login', { method: 'POST', body: JSON.stringify(payload), auth: false });
      if (result.user.role === 'ADMIN') {
        const adminProjects = ['shopsphere', 'taskflow', 'medicare', 'learnloop', 'devpulse', 'greenbasket'];
        const adminSessions = await Promise.all(adminProjects.map((adminProject) => adminProject === project
          ? Promise.resolve(result)
          : apiRequest(adminProject, '/auth/login', { method: 'POST', body: JSON.stringify(payload), auth: false })));
        if (adminSessions.some((session) => session.user.role !== 'ADMIN')) throw new Error('Administrator access is not enabled for every admin service.');
        if (!adminProjects.includes(project)) saveAuth(project, result);
        adminSessions.forEach((session, index) => saveAuth(adminProjects[index], session));
        window.location.assign('/admin/');
        return;
      }
      saveAuth(project, result);
      setUser(result.user);
      setOpen(false);
    } catch (reason) {
      if (reason.message.toLowerCase().includes('verify your email')) {
        setPendingEmail(email);
        setNotice(reason.message);
        setMode('verification');
      } else setError(reason.message);
    } finally { setBusy(false); }
  }

  async function resendVerification() {
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await apiRequest(project, '/auth/verification/resend', {
        method: 'POST', auth: false, body: JSON.stringify({ email: pendingEmail }),
      });
      setNotice(result.message);
    } catch (reason) { setError(reason.message); }
    finally { setBusy(false); }
  }

  function logout() { clearAuth(project); setUser(null); }

  return <>
    {user ? <div className="demo-auth-user"><span className="demo-auth-avatar"><UserRound size={14} /></span><span className="demo-auth-name">{user.displayName}</span><button className="demo-auth-logout" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={14} /></button></div>
      : <button className="demo-auth-trigger" onClick={() => { setMode('login'); setNotice(''); setError(''); setOpen(true); }}><LogIn size={14} /> Sign in</button>}
    {open && <div className="demo-auth-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section className="demo-auth-card" role="dialog" aria-modal="true" aria-labelledby="demo-auth-title">
        <button className="demo-auth-close" aria-label="Close" onClick={() => setOpen(false)}><X size={17} /></button>
        <span className="demo-auth-lock"><ShieldCheck size={20} /></span>
        <span className="demo-auth-kicker">YOUR PROJECT WORKSPACE</span>
        <h2 id="demo-auth-title">{mode === 'register' ? 'Create your account' : mode === 'verification' ? 'Verify your email' : 'Welcome back'}</h2>
        {mode === 'verification' ? <>
          <p>{notice || 'Open the verification link we sent, then return here to sign in.'}</p>
          {pendingEmail && <div className="demo-auth-pending-email">{pendingEmail}</div>}
          {error && <div className="demo-auth-error" role="alert">{error}</div>}
          <button className="demo-auth-submit" type="button" onClick={resendVerification} disabled={busy || !pendingEmail}>
            {busy ? 'Please wait…' : 'Resend verification email'}
          </button>
          <div className="demo-auth-switch">Already verified? <button onClick={() => { setMode('login'); setError(''); setNotice(''); }}>Back to sign in</button></div>
        </> : <>
          <p>{mode === 'register' ? 'Verify your email to finish creating your account.' : 'Sign in to access your saved project data.'}</p>
          <form onSubmit={submit}>
            {mode === 'register' && <label>Your name<input name="displayName" autoComplete="name" placeholder="Arun Choudhry" required maxLength="120" /></label>}
            <label>Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
            <label>Password<input name="password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'} required minLength={mode === 'register' ? 8 : 1} /></label>
            {error && <div className="demo-auth-error" role="alert">{error}</div>}
            <button className="demo-auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : 'Sign in'}</button>
          </form>
          <div className="demo-auth-switch">{mode === 'register' ? 'Already have an account?' : 'New here?'} <button onClick={() => { setMode(mode === 'register' ? 'login' : 'register'); setError(''); setNotice(''); }}>{mode === 'register' ? 'Sign in' : 'Create an account'}</button></div>
        </>}
        <small className="demo-auth-note">Passwords are hashed with BCrypt. Verification links expire after 24 hours.</small>
      </section>
    </div>}
  </>;
}
