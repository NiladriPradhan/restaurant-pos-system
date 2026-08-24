/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { APP_ROUTES } from '../config/routes';
import { useAuth } from '../contexts/AuthContext';


/* ─── Demo credentials ──────────────────────────────────────────────────── */
interface DemoCredential {
  role: string;
  email: string;
  password: string;
  color: string;
  icon: string;
}

const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    role: 'Admin',
    email: 'admin@restaurant.com',
    password: 'Admin@1234',
    color: '#7c3aed',
    icon: '👑',
  },
  {
    role: 'Manager',
    email: 'manager@restaurant.com',
    password: 'Manager@1234',
    color: '#0284c7',
    icon: '🏪',
  },
  {
    role: 'Cashier',
    email: 'cashier@restaurant.com',
    password: 'Cashier@1234',
    color: '#059669',
    icon: '💳',
  },
  {
    role: 'Kitchen',
    email: 'kitchen@restaurant.com',
    password: 'Kitchen@1234',
    color: '#d97706',
    icon: '👨‍🍳',
  },
  {
    role: 'Waiter',
    email: 'waiter@restaurant.com',
    password: 'Waiter@1234',
    color: '#db2777',
    icon: '🍽️',
  },
];

/* ─── Component ─────────────────────────────────────────────────────────── */
export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  /* Fill credentials from demo button */
  const fillDemo = (cred: DemoCredential) => {
    setActiveDemo(cred.role);
    setEmail(cred.email);
    setPassword(cred.password);
  };

  /* Handle form submit — authenticate via AuthContext */
  const { login: authLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setLoading(true);
    try {
      await authLogin(email, password);
      toast.success('Signed in successfully!');
      navigate(APP_ROUTES.DASHBOARD, { replace: true });
    } catch (err: any) {
      toast.error(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Demo Credentials Panel ─────────────────────────────────────── */}
      <div style={styles.demoPanel}>
        <p style={styles.demoPanelLabel}>
          <span style={styles.demoDot} />
          Quick Demo Login
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
          {DEMO_CREDENTIALS.map((cred) => {
            const isActive = activeDemo === cred.role;
            return (
              <button
                key={cred.role}
                type="button"
                onClick={() => fillDemo(cred)}
                title={`${cred.email} / ${cred.password}`}
                style={{
                  ...styles.demoBtn,
                  borderColor: isActive ? cred.color : 'transparent',
                  background: isActive
                    ? `${cred.color}18`
                    : 'rgba(255,255,255,0.55)',
                  color: isActive ? cred.color : '#475569',
                  boxShadow: isActive
                    ? `0 0 0 2px ${cred.color}40`
                    : '0 1px 3px rgba(0,0,0,0.06)',
                }}
              >
                <span style={{ fontSize: '16px', lineHeight: 1 }}>{cred.icon}</span>
                <span style={{ fontWeight: 600, fontSize: '12px' }}>{cred.role}</span>
              </button>
            );
          })}
        </div>
        {activeDemo && (
          <p style={styles.demoHint}>
            ✓ {activeDemo} credentials filled — click <strong>Sign In</strong> to continue.
          </p>
        )}
      </div>

      {/* ── Divider ───────────────────────────────────────────────────────── */}
      <div style={styles.divider}>
        <span style={styles.dividerLine} />
        <span style={styles.dividerText}>or enter manually</span>
        <span style={styles.dividerLine} />
      </div>

      {/* ── Login Form ────────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Email */}
        <div>
          <label style={styles.label} htmlFor="login-email">Email Address</label>
          <div style={styles.inputWrapper}>
            <span style={styles.inputIcon}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </span>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setActiveDemo(null); }}
              placeholder="you@restaurant.com"
              autoComplete="email"
              required
              style={styles.input}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label style={styles.label} htmlFor="login-password">Password</label>
          <div style={styles.inputWrapper}>
            <span style={styles.inputIcon}>
              <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => { setPassword(e.target.value); setActiveDemo(null); }}
              placeholder="••••••••"
              autoComplete="current-password"
              required
              style={{ ...styles.input, paddingRight: '42px' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              style={styles.eyeBtn}
              title={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            ...styles.submitBtn,
            opacity: loading ? 0.75 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? (
            <span style={styles.spinnerRow}>
              <span style={styles.spinner} />
              Signing in…
            </span>
          ) : (
            'Sign In'
          )}
        </button>
      </form>
    </div>
  );
};

/* ─── Inline styles ─────────────────────────────────────────────────────── */
const styles: Record<string, React.CSSProperties> = {
  demoPanel: {
    background: 'linear-gradient(135deg, #f8faff 0%, #f1f5fd 100%)',
    border: '1px solid #e2e8f8',
    borderRadius: '14px',
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  demoPanelLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
    color: '#64748b',
    margin: 0,
  },
  demoDot: {
    display: 'inline-block',
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  },
  demoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '8px',
  },
  demoBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
    padding: '10px 4px',
    borderRadius: '10px',
    border: '1.5px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
    fontSize: '12px',
  },
  demoHint: {
    margin: 0,
    fontSize: '12px',
    color: '#059669',
    background: '#ecfdf5',
    border: '1px solid #6ee7b7',
    borderRadius: '8px',
    padding: '6px 10px',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: '#e2e8f0',
  },
  dividerText: {
    fontSize: '11px',
    color: '#94a3b8',
    whiteSpace: 'nowrap',
  },
  label: {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: '#374151',
    marginBottom: '6px',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '12px',
    color: '#94a3b8',
    display: 'flex',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  input: {
    width: '100%',
    height: '44px',
    paddingLeft: '38px',
    paddingRight: '12px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#1e293b',
    background: '#fff',
    outline: 'none',
    transition: 'border-color 0.15s, box-shadow 0.15s',
    boxSizing: 'border-box',
  },
  eyeBtn: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#94a3b8',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
  },
  submitBtn: {
    width: '100%',
    height: '46px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: 700,
    letterSpacing: '0.01em',
    boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
    transition: 'all 0.18s ease',
    marginTop: '4px',
  },
  spinnerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid rgba(255,255,255,0.4)',
    borderTopColor: '#fff',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block',
  },
};
