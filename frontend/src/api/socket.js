import { io } from "socket.io-client";
import { API_BASE_URL } from "./axios";

let socket;
export function getSocket() {
  if (!socket) socket = io(API_BASE_URL, { transports: ["websocket"] });
  return socket;
}
