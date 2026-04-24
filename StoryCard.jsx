// frontend/src/components/StoryCard.jsx
import { useState } from 'react';
import CharacterAvatar from './CharacterAvatar';
import { api } from '../utils/api';

export default function StoryCard({ story, currentKidId }) {
  const [likes, setLikes] = useState(story.likes || 0);
  const [liked, setLiked] = useState(false);

  async function handleLike() {
    if (liked) return;
    setLiked(true);
    setLikes(l => l + 1);
    await api.post(`/stories/${story.id}/like`).catch(() => {
      setLiked(false); setLikes(l => l - 1);
    });
  }

  const isTopRanked = story.rankScore > 5 || likes > 10;

  return (
    <div className={`msg-row ${story.senderId === currentKidId ? 'mine' : ''}`}>
      {story.senderId !== currentKidId && <CharacterAvatar characterId={story.characterId} size={30} />}
      <div>
        {story.senderId !== currentKidId && (
          <div style={{ fontSize: 11, fontWeight: 700, color: '#8990B3', marginBottom: 3, paddingLeft: 4 }}>
            {story.username}
          </div>
        )}
        <div className="story-card">
          <div className="story-card-header">
            <span className="story-type-tag">📖 STORY</span>
            {isTopRanked && <span className="rank-chip">⭐ Top Ranked</span>}
          </div>
          <div className="story-title">{story.title || story.content?.substring(0, 40)}</div>
          <div className="story-preview">
            {(story.preview || story.content)?.substring(0, 120)}
            {(story.preview || story.content)?.length > 120 ? '...' : ''}
          </div>
          <div className="story-actions">
            <button className="story-action" onClick={handleLike} style={{ color: liked ? '#E91E63' : undefined }}>
              {liked ? '❤️' : '🤍'} {likes}
            </button>
            <button className="story-action">💬 {story.commentCount || 0}</button>
          </div>
        </div>
        <div className="msg-meta">
          {new Date(story.timestamp || story.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
      {story.senderId === currentKidId && <CharacterAvatar characterId={story.characterId} size={30} />}
    </div>
  );
}
