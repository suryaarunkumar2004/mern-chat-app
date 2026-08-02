import io from "socket.io-client";

const SOCKET_URL = window.location.origin.includes('localhost') 
  ? "http://localhost:5001" 
  : window.location.origin;

export const socket = io(SOCKET_URL, { 
  autoConnect: false,
  path: "/socket.io",
  transports: ["websocket", "polling"]
});
