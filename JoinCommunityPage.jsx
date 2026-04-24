// frontend/src/pages/JoinCommunityPage.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';

export default function JoinCommunityPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('joining'); // joining | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('kidlink_token');
    if (!token) { navigate(`/login?redirect=/join/${code}`); return; }

    api.post(`/communities/join/${code}`)
      .then(({ community }) => {
        setStatus('success');
        setMessage(`Welcome to ${community.name}! 🎉`);
        setTimeout(() => navigate('/'), 2000);
      })
      .catch(e => {
        setStatus('error');
        setMessage(e.message || 'This invite link is invalid or has expired.');
      });
  }, [code]);

  return (
    <div className="login-page">
      <div className="login-card" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>
          {status === 'joining' ? '⏳' : status === 'success' ? '🎉' : '😕'}
        </div>
        <h2 style={{ fontFamily: 'Fredoka One, cursive', fontSize: 22, color: '#2D3561', marginBottom: 8 }}>
          {status === 'joining' ? 'Joining community...' : status === 'success' ? 'Joined!' : 'Oops!'}
        </h2>
        <p style={{ color: '#8990B3', fontSize: 14, fontWeight: 600 }}>
          {status === 'joining' ? 'Please wait a moment...' : message}
        </p>
        {status === 'error' && (
          <button className="login-btn" style={{ marginTop: 20 }} onClick={() => navigate('/')}>
            Go to KidLink →
          </button>
        )}
      </div>
    </div>
  );
}
