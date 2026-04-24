// frontend/src/components/CreateCommunityModal.jsx
import { useState } from 'react';
import { api } from '../utils/api';

const TYPES = [
  { id: 'school',   emoji: '📚', label: 'School' },
  { id: 'science',  emoji: '🔬', label: 'Science' },
  { id: 'friends',  emoji: '👥', label: 'Friends' },
  { id: 'stories',  emoji: '📖', label: 'Stories' },
  { id: 'sports',   emoji: '⚽', label: 'Sports' },
  { id: 'art',      emoji: '🎨', label: 'Art' },
  { id: 'games',    emoji: '🎮', label: 'Games' },
  { id: 'nature',   emoji: '🌿', label: 'Nature' },
  { id: 'music',    emoji: '🎵', label: 'Music' },
  { id: 'family',   emoji: '🏠', label: 'Family' },
];

export default function CreateCommunityModal({ onClose, onCreated }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleCreate() {
    if (!name.trim() || !type) return;
    setSaving(true);
    setError('');
    try {
      const { community } = await api.post('/communities', { name: name.trim(), type });
      onCreated(community);
    } catch (e) {
      setError(e.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-card">
        <div className="modal-header">
          <h2>New Community 🌟</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <label className="modal-label">Community name</label>
        <input
          className="modal-input"
          placeholder="e.g. Science Squad"
          value={name}
          onChange={e => setName(e.target.value)}
          maxLength={40}
        />

        <label className="modal-label">Type</label>
        <div className="type-grid">
          {TYPES.map(t => (
            <div
              key={t.id}
              className={`type-option ${type === t.id ? 'selected' : ''}`}
              onClick={() => setType(t.id)}
            >
              <div className="type-emoji">{t.emoji}</div>
              <div className="type-label">{t.label}</div>
            </div>
          ))}
        </div>

        {error && <p style={{ color: '#E53935', fontSize: 12, marginBottom: 8 }}>{error}</p>}

        <button
          className="modal-btn"
          disabled={!name.trim() || !type || saving}
          onClick={handleCreate}
        >
          {saving ? 'Creating...' : 'Create Community 🚀'}
        </button>
      </div>
    </div>
  );
}
