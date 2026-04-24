// frontend/src/components/VideoCallButton.jsx
import { useNavigate } from 'react-router-dom';

export default function VideoCallButton({ communityId }) {
  const navigate = useNavigate();
  return (
    <button
      className="icon-btn"
      title="Start video call"
      onClick={() => navigate(`/call/${communityId}`)}
    >
      📹
    </button>
  );
}
