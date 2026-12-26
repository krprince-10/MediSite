import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('811214');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login({ phone, password });
        notify(`Welcome back, ${user.name}!`);
        navigate(user.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, { replace: true });
      } else {
        const user = await register({
          name,
          phone,
          email: email || undefined,
          password,
          defaultAddress: {
            line1: address,
            city: 'Jamalpur',
            district: 'Munger',
            state: 'Bihar',
            pinCode,
          },
        });
        notify(`Account created! Welcome, ${user.name}`);
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(type) {
    setMode('login');
    setError('');
    if (type === 'admin') {
      setPhone('9999999999');
      setPassword('Admin@1234');
    } else {
      setPhone('9876543210');
      setPassword('User@1234');
    }
  }

  return (
    <div className="container section" style={{ maxWidth: 480 }}>
      <motion.div
        className="card"
        style={{ padding: 28 }}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28 }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#f4f8f7', padding: 4, borderRadius: 10, marginBottom: 22 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => { setMode('login'); setError(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => { setMode('register'); setError(''); }}
          >
            Create Account
          </button>
        </div>

        <h1 style={{ margin: '0 0 6px', fontSize: '1.4rem', fontWeight: 800, color: '#0f2942' }}>
          {mode === 'login' ? 'Welcome back' : 'Create your patient account'}
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: '0.84rem', color: '#506575' }}>
          Track orders, upload prescriptions, and save your Rampur Basti / Jamalpur delivery address.
        </p>

        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 12px', borderRadius: 8, fontSize: '0.82rem', fontWeight: 500, marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'register' && (
            <div className="field">
              <label>Full Name</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rahul Kumar" />
            </div>
          )}

          <div className="field">
            <label>10-Digit Mobile Number</label>
            <input className="input tabular" required type="tel" maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="e.g. 9876543210" />
          </div>

          {mode === 'register' && (
            <div className="field">
              <label>Email (Optional)</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
          )}

          <div className="field">
            <label>Password</label>
            <input className="input" required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 6 characters" />
          </div>

          {mode === 'register' && (
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="field">
                <label>Street / Locality</label>
                <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Rampur Basti, Jamalpur" />
              </div>
              <div className="field">
                <label>PIN Code</label>
                <input className="input tabular" maxLength={6} value={pinCode} onChange={(e) => setPinCode(e.target.value)} />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting} style={{ marginTop: 4 }}>
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #edf2f1' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#506575', marginBottom: 8 }}>
            Seeded Local Demo Accounts:
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('customer')}>
              Fill Customer Demo
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin')}>
              Fill Store Admin Demo
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
