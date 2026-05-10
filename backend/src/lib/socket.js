import { Server } from "socket.io";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin:  "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials:true,
  },
});
const userSockets = new Map();
const offers = [
  // offererUserId
  // offer
  // offerIceCandidates
  // answererUserId
  // answer
  // answererIceCandidates
];
export function getRecieverSocketId(userId) {
  return userSockets.get(userId);
}
io.on("connection", (socket) => {
  console.log(`[Socket] connected socketId=${socket.id}`);
  const userId = socket.handshake.query.userId;
  if (userId) {
    userSockets.set(userId, socket.id);
    console.log(`[Socket] registered userId=${userId} -> socketId=${socket.id}`);
  }

  socket.emit("getOnlineUsers", Array.from(userSockets.keys()));

  if (offers.length) {
    console.log(`[Socket] sending ${offers.length} available offer(s) to new user ${userId}`);
    socket.emit("availableOffers", offers);
  }

  socket.on("newOffer", (newOffer) => {
    console.log(`[Socket] newOffer from userId=${userId} socketId=${socket.id}`);
    offers.push({
      offererUserId: userId,
      offer: newOffer,
      offerIceCandidates: [],
      answererUserId: null,
      answer: null,
      answererIceCandidates: [],
    });
    socket.broadcast.emit("newOfferAwaiting", offers.slice(-1));
  });

  socket.on("newAnswer", (offerObj, ackFunction) => {
    console.log(`[Socket] newAnswer received from userId=${userId} for offerer=${offerObj.offererUserId}`);
    const socketIdToAnswer = offerObj.offererUserId
      ? userSockets.get(offerObj.offererUserId)
      : userSockets.get(offerObj.answererUserId);
    if (!socketIdToAnswer) {
      console.log(`[Socket] No matching socket for answer target=${offerObj.offererUserId || offerObj.answererUserId}`);
      return;
    }

    const offerToUpdate = offers.find(
      (o) => o.offererUserId === offerObj.offererUserId,
    );
    if (!offerToUpdate) {
      console.log(`[Socket] No offer found to update for offerer=${offerObj.offererUserId}`);
      return;
    }

    console.log(`[Socket] sending existing ICE candidates (${offerToUpdate.offerIceCandidates.length}) to answerer ${userId}`);
    ackFunction(offerToUpdate.offerIceCandidates);

    offerToUpdate.answer = offerObj.answer;
    offerToUpdate.answererUserId = userId;
    socket.to(socketIdToAnswer).emit("answerResponse", offerToUpdate);
    console.log(`[Socket] emitted answerResponse to socketId=${socketIdToAnswer}`);
  });

  socket.on("sendIceCandidateToSignalingServer", (iceCandidateObj) => {
    const { didIOffer, iceUserId, iceCandidate } = iceCandidateObj;
    console.log(`[Socket] ICE candidate from userId=${iceUserId} didIOffer=${didIOffer}`);

    if (didIOffer) {
      const offerInOffers = offers.find((o) => o.offererUserId === iceUserId);
      if (!offerInOffers) {
        console.log(`[Socket] no offer record found for offerer=${iceUserId}`);
        return;
      }

      offerInOffers.offerIceCandidates.push(iceCandidate);
      console.log(`[Socket] stored ICE candidate for offerer=${iceUserId} (total=${offerInOffers.offerIceCandidates.length})`);

      if (offerInOffers.answererUserId) {
        const answererSocketId = userSockets.get(offerInOffers.answererUserId);
        if (answererSocketId) {
          socket.to(answererSocketId).emit("receivedIceCandidateFromServer", iceCandidate);
          console.log(`[Socket] forwarded ICE candidate to answerer socketId=${answererSocketId}`);
        } else {
          console.log(`[Socket] ICE candidate received but could not find answerer socket for userId=${offerInOffers.answererUserId}`);
        }
      }
      return;
    }

    const offerInOffers = offers.find((o) => o.answererUserId === iceUserId);
    if (!offerInOffers) {
      console.log(`[Socket] no offer record found for answerer=${iceUserId}`);
      return;
    }

    const offererSocketId = userSockets.get(offerInOffers.offererUserId);
    if (offererSocketId) {
      socket.to(offererSocketId).emit("receivedIceCandidateFromServer", iceCandidate);
      console.log(`[Socket] forwarded ICE candidate to offerer socketId=${offererSocketId}`);
    } else {
      console.log(`[Socket] ICE candidate received but could not find offerer socket for userId=${offerInOffers.offererUserId}`);
    }
  });

  socket.on("disconnect", () => {
    console.log(`[Socket] disconnected socketId=${socket.id} userId=${userId}`);
    if (userId) {
      userSockets.delete(userId);
      console.log(`[Socket] removed userId=${userId} from userSockets`);
    }
  });
});
export { io, app, server };
