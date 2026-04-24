// frontend/src/components/Leaderboard.jsx
import CharacterAvatar from './CharacterAvatar';

const MEDALS = ['🥇', '🥈', '🥉'];
const NUM_CLASSES = ['gold', 'silver', 'bronze'];

export default function Leaderboard({ entries = [], currentKidId }) {
  return (
    <div className="leaderboard">
      <h3>🏆 Top Members</h3>
      <div className="rank-list">
        {entries.slice(0, 6).map((entry, i) => (
          <div key={entry.kidId} className={`rank-item ${entry.kidId === currentKidId ? 'is-me' : ''}`}>
            <span className={`rank-num ${NUM_CLASSES[i] || ''}`}>{i + 1}</span>
            <CharacterAvatar characterId={entry.characterId} size={28} />
            <div className="rank-info">
              <div className="rank-name">{entry.kidId === currentKidId ? `You (${entry.displayName})` : entry.displayName}</div>
              <div className="rank-pts">{entry.points.toLocaleString()} pts</div>
            </div>
            {i < 3 && <span style={{ fontSize: 14 }}>{MEDALS[i]}</span>}
          </div>
        ))}
        {entries.length === 0 && (
          <p style={{ fontSize: 12, color: '#8990B3', textAlign: 'center', padding: '12px 0' }}>
            Be the first to post a story! 🚀
          </p>
        )}
      </div>
    </div>
  );
}
