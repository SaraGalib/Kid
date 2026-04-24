// frontend/src/hooks/useSocket.js
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

let sharedSocket = null;

export function useSocket() {
  const [socket, setSocket] = useState(sharedSocket);

  useEffect(() => {
    const token = localStorage.getItem('kidlink_token');
    if (!token || sharedSocket) return;

    sharedSocket = io(import.meta.env.VITE_WS_URL || '/', {
      auth: { token },
      transports: ['websocket'],
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    sharedSocket.on('connect', () => setSocket(sharedSocket));
    sharedSocket.on('disconnect', () => setSocket(null));
    sharedSocket.on('connect_error', (err) => console.error('[Socket]', err.message));

    setSocket(sharedSocket);

    return () => {
      // Don't disconnect on unmount — socket is shared across the app
    };
  }, []);

  return socket;
}
