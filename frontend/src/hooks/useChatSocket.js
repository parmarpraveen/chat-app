import { useEffect } from "react";
import { useSocket } from "../context/SocketContext";
import { useQueryClient } from "@tanstack/react-query";

export const useChatSocket = (targetUserId) => {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket || !isConnected || !targetUserId) return;

    // Listen for new messages
    socket.on("newMessage", (newMessage) => {
      if (
        newMessage.senderId === targetUserId ||
        newMessage.receiverId === targetUserId
      ) {
        queryClient.setQueryData(["chatMessages", targetUserId], (old) => [
          ...old,
          newMessage,
        ]);
      }
    });

    

    return () => {
      socket.off("newMessage");
      socket.off("getOnlineUsers");
    };
  }, [socket, isConnected, targetUserId, queryClient]);

  return { isConnected };
};
