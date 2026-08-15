import { io, Socket } from 'socket.io-client';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';
const SOCKET_URL = API_BASE_URL.replace('/api/v1', '');

export const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: true,
});
