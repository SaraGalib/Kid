// frontend/src/pages/KidLoginPage.jsx
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKidAuth } from '../hooks/useKidAuth';

export default function KidLoginPage() {
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState(['', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const pinRefs = [useRef(), useRef(), useRef(), useRef()];
  const { login } = useKidAuth();
  const navigate = useNavigate();

  function handlePinChange(index, value) {
    if (!/^\d?$/.test(value)) return;
    const newPin = [...pin];
    newPin[index] = value;
    setPin(newPin);
    if (value && index < 3) pinRefs[index + 1].current?.focus();
  }

  function handlePinKeyDown(index, e) {
    if (e.key === 'Backspace' && !pin[index] && index > 0) {
      pinRefs[index - 1].current?.focus();
    }
  }

  async function handleLogin() {
    const fullPin = pin.join('');
    if (!username.trim() || fullPin.length < 4) return;
    setLoading(true);
    setError('');
    try {
      const kid = await login(username.trim(), fullPin);
      navigate(kid.characterId ? '/' : '/pick-character');
    } catch (e) {
      setError('Wrong username or PIN. Try again!');
      setPin(['', '', '', '']);
      pinRefs[0].current?.focus();
    } finally {
      setLoading(false);
    }
  }

  const pinFull = pin.every(d => d !== '');

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo"><span>Kid</span>Link 🌈</div>
        <p className="login-subtitle">Your safe space to connect with friends!</p>

        <label className="login-label">Your username</label>
        <input
          className="login-input"
          placeholder="Enter your username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          autoComplete="username"
        />

        <label className="login-label" style={{ textAlign: 'center', display: 'block', marginBottom: 12 }}>
          Your secret PIN
        </label>
        <div className="pin-row">
          {pin.map((digit, i) => (
            <input
              key={i}
              ref={pinRefs[i]}
              className="pin-input"
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handlePinChange(i, e.target.value)}
              onKeyDown={e => handlePinKeyDown(i, e)}
            />
          ))}
        </div>

        {error && <p className="login-error">{error}</p>}

        <button
          className="login-btn"
          disabled={!username.trim() || !pinFull || loading}
          onClick={handleLogin}
        >
          {loading ? 'Logging in...' : 'Let\'s Go! 🚀'}
        </button>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 12, color: '#8990B3' }}>
          New to KidLink? Ask your parent to set up your account.
        </p>
        <p style={{ textAlign: 'center', marginTop: 8, fontSize: 12 }}>
          <a href="/parent/login" style={{ color: '#4FC3F7', fontWeight: 700 }}>
            Parent login →
          </a>
        </p>
      </div>
    </div>
  );
}
