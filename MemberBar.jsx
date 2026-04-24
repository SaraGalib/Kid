// frontend/src/components/MemberBar.jsx
import CharacterAvatar from './CharacterAvatar';

export default function MemberBar({ members }) {
  const online = members.filter(m => m.isOnline);
  if (online.length === 0) return null;

  return (
    <div className="members-bar">
      <span className="members-label">ONLINE</span>
      {online.map(m => (
        <div key={m.id} className="member-chip">
          <CharacterAvatar characterId={m.characterId} size={22} />
          <span>{m.displayName}</span>
          <div className="online-dot" />
        </div>
      ))}
    </div>
  );
}
