// frontend/src/pages/ParentDashboard.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CharacterAvatar from '../components/CharacterAvatar';
import PaymentSheet from '../components/PaymentSheet';

const BASE = import.meta.env.VITE_API_URL || '/api';

function parentApi(method, path, body) {
  const token = localStorage.getItem('kidlink_parent_token');
  return fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    ...(body ? { body: JSON.stringify(body) } : {}),
  }).then(r => r.json());
}

export default function ParentDashboard() {
  const [data, setData] = useState(null);
  const [showPayment, setShowPayment] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('kidlink_parent_token');
    if (!token) { navigate('/parent/login'); return; }
    parentApi('GET', '/parent/dashboard').then(d => setData(d));
  }, []);

  if (!data) return (
    <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ fontFamily: 'Nunito, sans-serif', color: '#8990B3' }}>Loading dashboard...</p>
    </div>
  );

  const { parent, kids } = data;

  return (
    <div className="parent-page">
      <nav className="parent-nav">
        <span className="parent-nav-logo"><span>Kid</span>Link</span>
        <a href="/parent/dashboard">Dashboard</a>
        <a href="/parent/safety">Safety Logs</a>
        <a href="/parent/billing">Billing</a>
        <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.7)', fontSize: 13 }}>
          {parent.name} · <strong style={{ color: '#4FC3F7' }}>{parent.plan} plan</strong>
        </span>
        <button onClick={() => { localStorage.removeItem('kidlink_parent_token'); navigate('/parent/login'); }}
          style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 700 }}>
          Sign out
        </button>
      </nav>

      <div className="parent-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <h1 style={{ fontFamily: 'Fredoka One, cursive', fontSize: 24, color: '#2D3561' }}>Family Dashboard</h1>
            <p style={{ color: '#8990B3', fontSize: 13, fontWeight: 600, marginTop: 4 }}>
              Monitor your kids' activity and keep them safe
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {parent.plan === 'free' && (
              <button onClick={() => setShowPayment(true)}
                style={{ background: 'linear-gradient(135deg,#AED581,#7CB342)', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 18px', fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
                ⭐ Upgrade Plan
              </button>
            )}
            <button onClick={() => navigate('/parent/add-kid')}
              style={{ background: 'linear-gradient(135deg,#4FC3F7,#0288D1)', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 18px', fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
              + Add Kid
            </button>
          </div>
        </div>

        <div className="parent-grid">
          {kids.map(kid => (
            <KidCard key={kid.id} kid={kid} />
          ))}
          {kids.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 60, color: '#8990B3' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>👶</div>
              <p style={{ fontWeight: 700 }}>No kid accounts yet. Add your first kid to get started!</p>
            </div>
          )}
        </div>
      </div>

      {showPayment && (
        <PaymentSheet
          onClose={() => setShowPayment(false)}
          onSuccess={(plan) => {
            setData(d => ({ ...d, parent: { ...d.parent, plan } }));
            setShowPayment(false);
          }}
        />
      )}
    </div>
  );
}

function KidCard({ kid }) {
  const navigate = useNavigate();
  return (
    <div className="kid-card">
      <div className="kid-card-header">
        <CharacterAvatar characterId={kid.characterId} size={44} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#2D3561' }}>{kid.displayName}</div>
          <div style={{ fontSize: 12, color: '#8990B3', fontWeight: 600 }}>Age {kid.age} · @{kid.username}</div>
        </div>
        {kid.safetyAlerts > 0 && <span className="alert-badge">⚠️ {kid.safetyAlerts}</span>}
      </div>

      <div className="kid-stat"><span>Communities</span><span className="kid-stat-value">{kid.communities?.length || 0}</span></div>
      <div className="kid-stat"><span>Messages today</span><span className="kid-stat-value">{kid.messageCount24h || 0}</span></div>
      <div className="kid-stat"><span>Total points</span><span className="kid-stat-value">{(kid.totalPoints || 0).toLocaleString()} ⭐</span></div>
      <div className="kid-stat"><span>Last active</span><span className="kid-stat-value">{kid.lastActive ? new Date(kid.lastActive).toLocaleDateString() : 'Never'}</span></div>

      <button onClick={() => navigate(`/parent/kids/${kid.id}`)}
        style={{ marginTop: 12, width: '100%', background: '#F7F9FC', border: '1px solid #E0E6F0', borderRadius: 10, padding: 9, fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: 12, cursor: 'pointer', color: '#2D3561' }}>
        View Activity & Settings →
      </button>
    </div>
  );
}
