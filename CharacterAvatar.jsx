// frontend/src/components/CharacterAvatar.jsx
const CHARACTERS = {
  bird:        { emoji: '🐦', color: '#E3F2FD' },
  chick:       { emoji: '🐥', color: '#FFF8E1' },
  unicorn:     { emoji: '🦄', color: '#F3E5F5' },
  ghost:       { emoji: '👻', color: '#FCE4EC' },
  fish:        { emoji: '🐟', color: '#FFF3E0' },
  caterpillar: { emoji: '🐛', color: '#E8F5E9' },
  bear:        { emoji: '🐻', color: '#EFEBE9' },
  monkey:      { emoji: '🐒', color: '#E8F5E9' },
  bat:         { emoji: '🦇', color: '#E8EAF6' },
  witch:       { emoji: '🧙', color: '#F3E5F5' },
  knight:      { emoji: '⚔️',  color: '#E3F2FD' },
  walrus:      { emoji: '🦭', color: '#E0F2F1' },
};

export default function CharacterAvatar({ characterId, size = 36, border = false }) {
  const char = CHARACTERS[characterId] || CHARACTERS.bird;
  return (
    <div style={{
      width: size, height: size,
      borderRadius: '50%',
      background: char.color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.5,
      flexShrink: 0,
      border: border ? '3px solid #FFD54F' : 'none',
    }}>
      {char.emoji}
    </div>
  );
}
