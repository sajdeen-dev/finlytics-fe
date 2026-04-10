import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../lib/axios'

export default function RegisterPage() {
  const navigate = useNavigate()

  const [name,            setName]            = useState('')
  const [email,           setEmail]           = useState('')
  const [password,        setPassword]        = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role,            setRole]            = useState<'viewer' | 'analyst' | 'admin'>('viewer')
  const [showPassword,    setShowPassword]    = useState(false)
  const [showConfirm,     setShowConfirm]     = useState(false)
  const [, setFocused]                        = useState<string | null>(null)
  const [error,           setError]           = useState('')
  const [loading,         setLoading]         = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading(true)
    try {
      await api.post('/api/auth/register', { name, email, password, role })
      navigate('/login', { state: { success: 'Account created! Please sign in.' }, replace: true })
    } catch (err: any) {
      setError(err.response?.data?.message ?? err.response?.data?.error ?? 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Cinzel+Decorative:wght@400;700&family=Lato:wght@300;400;600&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --accent:       #4ade80;
          --accent-dark:  #16a34a;
          --accent-light: #86efac;
          --bg-page:      #09090b;
          --bg-card:      #111113;
          --bg-card-2:    #18181b;
          --border:       #1f1f23;
          --border-2:     #27272a;
          --text-main:    #f4f4f5;
          --text-sub:     #d4d4d8;
          --text-muted:   #71717a;
          --text-dim:     #52525b;
        }

        .login-wrapper {
          min-height: 100vh;
          display: flex;
          font-family: 'Lato', sans-serif;
          background: var(--bg-page);
          position: relative;
          overflow: hidden;
        }

        /* ── Left Panel ── */
        .brand-panel {
          flex: 1.1;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          overflow: hidden;
          padding: 60px 50px;
        }

        .brand-bg {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 30% 40%, rgba(74,222,128,0.1) 0%, transparent 60%),
            radial-gradient(ellipse at 80% 80%, rgba(74,222,128,0.05) 0%, transparent 50%),
            linear-gradient(145deg, #09090b 0%, #0d0d0f 40%, #111113 70%, #0d0d0f 100%);
          z-index: 0;
        }

        .spice-dots {
          position: absolute;
          inset: 0;
          z-index: 1;
          background-image:
            radial-gradient(circle, rgba(74,222,128,0.15) 1px, transparent 1px),
            radial-gradient(circle, rgba(74,222,128,0.08) 1px, transparent 1px);
          background-size: 40px 40px, 70px 70px;
          background-position: 0 0, 20px 20px;
        }

        .torn-edge {
          position: absolute;
          right: -2px;
          top: 0;
          bottom: 0;
          width: 60px;
          z-index: 10;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 800' preserveAspectRatio='none'%3E%3Cpath d='M60,0 L50,30 L60,55 L45,80 L58,110 L48,140 L60,165 L52,195 L60,220 L47,250 L60,275 L50,300 L60,330 L44,360 L60,390 L50,420 L60,445 L48,475 L60,500 L52,530 L60,555 L45,580 L60,605 L50,635 L60,660 L48,690 L60,720 L50,750 L60,780 L52,800 L0,800 L0,0 Z' fill='%23111113'/%3E%3C/svg%3E") no-repeat right / 100% 100%;
        }

        .brand-content {
          position: relative;
          z-index: 5;
          text-align: center;
          max-width: 420px;
        }

        .brand-logo-area { margin-bottom: 40px; }

        .brand-logo-text {
          font-family: 'Cinzel Decorative', cursive;
          font-size: 42px;
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: 2px;
        }

        .brand-logo-text .prayacha {
          color: var(--accent-light);
          display: block;
          text-shadow: 0 2px 20px rgba(74,222,128,0.4);
        }

        .brand-logo-text .ruchi {
          color: var(--accent);
          display: block;
          font-size: 52px;
          text-shadow: 0 2px 30px rgba(74,222,128,0.5);
          animation: glowPulse 3s ease-in-out infinite;
        }

        @keyframes glowPulse {
          0%, 100% { text-shadow: 0 2px 30px rgba(74,222,128,0.5); }
          50%       { text-shadow: 0 2px 50px rgba(74,222,128,0.85), 0 0 80px rgba(74,222,128,0.25); }
        }

        .brand-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 24px auto;
          width: 240px;
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
        }

        .divider-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent-light);
          box-shadow: 0 0 10px var(--accent);
        }

        .brand-tagline {
          font-family: 'Playfair Display', serif;
          font-style: italic;
          font-size: 20px;
          color: var(--text-sub);
          line-height: 1.6;
          opacity: 0.85;
          margin-bottom: 40px;
        }

        .brand-tagline span {
          color: var(--accent);
          font-style: normal;
          font-weight: 600;
        }

        .brand-features {
          display: flex;
          flex-direction: column;
          gap: 16px;
          text-align: left;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 20px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(74,222,128,0.12);
          border-radius: 10px;
          backdrop-filter: blur(4px);
          transition: all 0.3s ease;
        }

        .feature-item:hover {
          background: rgba(74,222,128,0.06);
          border-color: rgba(74,222,128,0.3);
          transform: translateX(4px);
        }

        .feature-icon { font-size: 22px; flex-shrink: 0; }

        .feature-text {
          color: var(--text-sub);
          font-size: 13.5px;
          line-height: 1.4;
          letter-spacing: 0.3px;
        }

        .feature-text strong {
          color: var(--accent-light);
          font-weight: 600;
          display: block;
          font-size: 14px;
          margin-bottom: 1px;
        }

        .spice-float {
          position: absolute;
          z-index: 3;
          font-size: 28px;
          opacity: 0.1;
          animation: floatSpice 6s ease-in-out infinite;
        }

        .spice-float:nth-child(1) { top: 15%; left: 10%; animation-delay: 0s; }
        .spice-float:nth-child(2) { top: 70%; left: 15%; animation-delay: 1.5s; font-size: 20px; }
        .spice-float:nth-child(3) { top: 85%; left: 5%;  animation-delay: 3s;   font-size: 24px; }
        .spice-float:nth-child(4) { top: 30%; left: 80%; animation-delay: 0.7s; font-size: 18px; }

        @keyframes floatSpice {
          0%, 100% { transform: translateY(0)     rotate(0deg);  }
          50%       { transform: translateY(-14px) rotate(10deg); }
        }

        /* ── Right Panel ── */
        .form-panel {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          padding: 48px 50px;
          background: var(--bg-card);
          position: relative;
          overflow: hidden;
        }

        .form-panel::before {
          content: '';
          position: absolute;
          top: -100px; right: -100px;
          width: 300px; height: 300px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(74,222,128,0.05) 0%, transparent 70%);
        }

        .form-panel::after {
          content: '';
          position: absolute;
          bottom: -80px; left: -80px;
          width: 250px; height: 250px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(74,222,128,0.04) 0%, transparent 70%);
        }

        .form-container {
          width: 100%;
          max-width: 400px;
          position: relative;
          z-index: 1;
          animation: slideInRight 0.7s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
        }

        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(30px); }
          to   { opacity: 1; transform: translateX(0);    }
        }

        .form-header { margin-bottom: 28px; }

        .form-welcome {
          font-family: 'Lato', sans-serif;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 3px;
          text-transform: uppercase;
          color: var(--accent);
          margin-bottom: 8px;
        }

        .form-title {
          font-family: 'Playfair Display', serif;
          font-size: 34px;
          font-weight: 600;
          color: var(--text-main);
          line-height: 1.2;
          margin-bottom: 10px;
        }

        .form-title em { color: var(--accent); font-style: italic; }

        .form-subtitle {
          font-size: 14px;
          color: var(--text-muted);
          line-height: 1.6;
        }

        .form-title-underline {
          width: 60px;
          height: 3px;
          background: linear-gradient(90deg, var(--accent), var(--accent-light));
          border-radius: 2px;
          margin: 12px 0 14px;
        }

        .input-group { margin-bottom: 18px; }

        .input-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          color: var(--text-muted);
          margin-bottom: 8px;
        }

        .input-wrapper { position: relative; }

        .input-field {
          width: 100%;
          padding: 13px 46px 13px 18px;
          font-family: 'Lato', sans-serif;
          font-size: 15px;
          color: var(--text-main);
          background: var(--bg-card-2);
          border: 1.5px solid var(--border-2);
          border-radius: 10px;
          outline: none;
          transition: all 0.3s ease;
          letter-spacing: 0.3px;
        }

        .input-field::placeholder { color: var(--text-dim); font-style: italic; }

        .input-field:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px rgba(74,222,128,0.12), 0 2px 12px rgba(74,222,128,0.08);
          background: #1a1a1d;
        }

        .input-icon {
          position: absolute;
          right: 15px; top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          font-size: 16px;
          pointer-events: none;
          transition: color 0.3s;
        }

        .input-field:focus ~ .input-icon { color: var(--accent); }

        .password-toggle {
          position: absolute;
          right: 15px; top: 50%;
          transform: translateY(-50%);
          background: none; border: none;
          cursor: pointer;
          color: var(--text-muted);
          font-size: 15px;
          padding: 4px;
          transition: color 0.2s;
          display: flex; align-items: center;
        }

        .password-toggle:hover { color: var(--accent); }

        .login-btn {
          width: 100%;
          padding: 15px 24px;
          background: linear-gradient(135deg, #4ade80, #22c55e, #16a34a);
          color: #052e16;
          border: none;
          border-radius: 10px;
          font-family: 'Lato', sans-serif;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 2px;
          text-transform: uppercase;
          cursor: pointer;
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
          box-shadow: 0 4px 20px rgba(74,222,128,0.2);
          margin-top: 8px;
        }

        .login-btn::before {
          content: '';
          position: absolute;
          top: 0; left: -100%;
          width: 100%; height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          transition: left 0.5s;
        }

        .login-btn:hover::before { left: 100%; }

        .login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(74,222,128,0.3);
        }

        .login-btn:active {
          transform: translateY(0);
          box-shadow: 0 3px 12px rgba(74,222,128,0.15);
        }

        .login-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .signup-prompt {
          text-align: center;
          font-size: 14px;
          color: var(--text-muted);
          margin-top: 24px;
        }

        .signup-link {
          color: var(--accent);
          font-weight: 700;
          text-decoration: none;
          margin-left: 4px;
          transition: color 0.2s;
        }

        .signup-link:hover { color: var(--accent-dark); text-decoration: underline; }

        /* ── Role Selector ── */
        .role-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }

        .role-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 7px;
          padding: 12px 8px;
          background: var(--bg-card-2);
          border: 1.5px solid var(--border-2);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-family: 'Lato', sans-serif;
        }

        .role-card:hover {
          border-color: rgba(74,222,128,0.4);
          background: rgba(74,222,128,0.04);
        }

        .role-card.selected {
          border-color: var(--accent);
          background: rgba(74,222,128,0.08);
          box-shadow: 0 0 0 3px rgba(74,222,128,0.1);
        }

        .role-card-icon {
          width: 34px; height: 34px;
          border-radius: 8px;
          display: flex; align-items: center; justify-content: center;
          font-size: 16px;
          transition: background 0.2s;
        }

        .role-card-icon.viewer  { background: rgba(99,102,241,0.12); }
        .role-card-icon.analyst { background: rgba(234,179,8,0.12); }
        .role-card-icon.admin   { background: rgba(239,68,68,0.12); }

        .role-card.selected .role-card-icon.viewer  { background: rgba(99,102,241,0.2); }
        .role-card.selected .role-card-icon.analyst { background: rgba(234,179,8,0.2); }
        .role-card.selected .role-card-icon.admin   { background: rgba(239,68,68,0.2); }

        .role-card-name {
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: var(--text-muted);
          transition: color 0.2s;
        }

        .role-card.selected .role-card-name { color: var(--accent); }

        .role-card-desc {
          font-size: 10.5px;
          color: var(--text-dim);
          text-align: center;
          line-height: 1.3;
        }

        /* ── Alerts ── */
        .alert {
          display: flex; align-items: center; gap: 8px;
          border-radius: 10px; padding: 10px 14px;
          font-size: 13px; margin-bottom: 20px;
        }
        .alert-error { background: #2a1010; border: 1px solid rgba(248,113,113,0.25); color: #f87171; }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .brand-panel { display: none; }
          .form-panel  { flex: 1; padding: 40px 28px; }
        }

        @media (max-width: 480px) {
          .form-panel { padding: 32px 20px; }
        }

        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div className="login-wrapper">


        {/* ═══════════ RIGHT — form panel ═══════════ */}
        <div className="form-panel">
          <div className="form-container">
            <div className="form-header">
              <p className="form-welcome">Get Started</p>
              <h1 className="form-title">Create your<br /><em>Account</em></h1>
              <div className="form-title-underline" />
              <p className="form-subtitle">
                Start tracking your finances in minutes
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M7 4.5v3M7 9v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>

              {/* Full Name */}
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    className="input-field"
                    placeholder="John Doe"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    onFocus={() => setFocused('name')}
                    onBlur={() => setFocused(null)}
                    required
                  />
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Email */}
              <div className="input-group">
                <label className="input-label">Email Address</label>
                <div className="input-wrapper">
                  <input
                    type="email"
                    className="input-field"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    required
                  />
                  <span className="input-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                      <polyline points="22,6 12,13 2,6" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Role */}
              <div className="input-group">
                <label className="input-label">Role</label>
                <div className="role-grid">

                  {/* Viewer */}
                  <button
                    type="button"
                    className={`role-card${role === 'viewer' ? ' selected' : ''}`}
                    onClick={() => setRole('viewer')}
                  >
                    <div className="role-card-icon viewer">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    </div>
                    <span className="role-card-name">Viewer</span>
                    <span className="role-card-desc">Read-only access to records</span>
                  </button>

                  {/* Analyst */}
                  <button
                    type="button"
                    className={`role-card${role === 'analyst' ? ' selected' : ''}`}
                    onClick={() => setRole('analyst')}
                  >
                    <div className="role-card-icon analyst">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" strokeWidth="2">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                      </svg>
                    </div>
                    <span className="role-card-name">Analyst</span>
                    <span className="role-card-desc">Records + dashboard insights</span>
                  </button>

                  {/* Admin */}
                  <button
                    type="button"
                    className={`role-card${role === 'admin' ? ' selected' : ''}`}
                    onClick={() => setRole('admin')}
                  >
                    <div className="role-card-icon admin">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                      </svg>
                    </div>
                    <span className="role-card-name">Admin</span>
                    <span className="role-card-desc">Full access & user management</span>
                  </button>

                </div>
              </div>

              {/* Password */}
              <div className="input-group">
                <label className="input-label">Password</label>
                <div className="input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="input-field"
                    placeholder="Min. 6 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(p => !p)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="input-group">
                <label className="input-label">Confirm Password</label>
                <div className="input-wrapper">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    className="input-field"
                    placeholder="Repeat your password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocused('confirm')}
                    onBlur={() => setFocused(null)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirm(p => !p)}
                    tabIndex={-1}
                  >
                    {showConfirm ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" className="login-btn" disabled={loading}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <svg style={{ animation: 'spin 1s linear infinite' }} width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="7" r="5" stroke="rgba(5,46,22,0.3)" strokeWidth="1.5" />
                      <path d="M7 2a5 5 0 015 5" stroke="#052e16" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    Creating account…
                  </span>
                ) : 'Create Account'}
              </button>
            </form>

            <p className="signup-prompt">
              Already have an account?
              <Link to="/login" className="signup-link">Sign in</Link>
            </p>
          </div>
        </div>

      </div>
    </>
  )
}
