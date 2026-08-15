import { io, Socket } from 'socket.io-client';

let base = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
if (base && !base.includes('/api/v1')) {
    base = base.endsWith('/') ? `${base}api/v1` : `${base}/api/v1`;
}
const SOCKET_URL = base.replace(/\/api\/v1\/?$/, '');

export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
});
