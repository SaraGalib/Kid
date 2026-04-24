// frontend/src/components/MessageBubble.jsx
import CharacterAvatar from './CharacterAvatar';

export default function MessageBubble({ message, isMine }) {
  const time = new Date(message.timestamp || message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`msg-row ${isMine ? 'mine' : ''}`}>
      {!isMine && <CharacterAvatar characterId={message.characterId} size={30} />}
      <div>
        {!isMine && (
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8990B3', marginBottom: 3, paddingLeft: 4 }}>
            {message.username}
          </div>
        )}
        <div className="msg-bubble">{message.content}</div>
        <div className="msg-meta">{isMine ? `You · ${time}` : time}</div>
      </div>
      {isMine && <CharacterAvatar characterId={message.characterId} size={30} />}
    </div>
  );
}
