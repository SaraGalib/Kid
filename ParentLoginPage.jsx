// frontend/src/pages/ParentLoginPage.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

export default function ParentLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleLogin() {
    setLoading(true); setError('');
    try {
      const { token } = await api.post('/auth/parent/login', { email, password });
      localStorage.setItem('kidlink_parent_token', token);
      navigate('/parent/dashboard');
    } catch (e) {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo"><span>Kid</span>Link</div>
        <p className="login-subtitle">Parent dashboard — keep your kids safe</p>

        <label className="login-label">Email address</label>
        <input className="login-input" type="email" placeholder="parent@email.com" value={email} onChange={e => setEmail(e.target.value)} />

        <label className="login-label">Password</label>
        <input className="login-input" type="password" placeholder="••••••••••" value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()} />

        {error && <p className="login-error">{error}</p>}

        <button className="login-btn" disabled={!email || !password || loading} onClick={handleLogin}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 12, color: '#8990B3' }}>
          Don't have an account? <a href="/parent/signup" style={{ color: '#4FC3F7', fontWeight: 700 }}>Create one →</a>
        </p>
      </div>
    </div>
  );
}
