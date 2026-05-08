import {Server} from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
    }
});
export function getRecieverSocketId(userId) {
    return userSockets.get(userId);
}
const userSockets = new Map();
const offers = [
    // offererUserId
    // offer
    // offerIceCandidates
    // answererUserId
    // answer
    // answererIceCandidates
];
io.on("connection", (socket) => {
    console.log("a user connected", socket.id);
    const userId = socket.handshake.query.userId;
    if (userId) {
        userSockets.set(userId, socket.id);
    }
    socket.emit("getOnlineUsers",Array.from(userSockets.keys()));
    socket.on("disconnect", () => {
        console.log("a user disconnected", socket.id);
        if (userId) {
            userSockets.delete(userId);
        }
    });
});
export { io , app , server };