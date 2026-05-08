import { useParams } from "react-router";
import ChatHeader from "../components/ChatHeader";
import MessageInputBox from "../components/MessageInputBox";
import useAuthUser from "../hooks/useAuthUser";
import { useQuery } from "@tanstack/react-query";
import { getChatMessages } from "../lib/api";
import useChatStore from "../hooks/useChatStore"
import { formatDate } from "../lib/utils";
import { useChatSocket } from "../hooks/useChatSocket";
import { useEffect, useRef } from "react";

function ChatPage() {
  const messageRef = useRef(null);
  const { id: targetUserId } = useParams();
  const { authUser } = useAuthUser();
  const { selectedChatUser } = useChatStore();
  const { isConnected } = useChatSocket(targetUserId);

  // Fetch initial messages
  const { data: messages = [] } = useQuery({
    queryKey: ["chatMessages", targetUserId],
    queryFn: () => getChatMessages(targetUserId),
    enabled: !!targetUserId && !!authUser,
  });
  useEffect(() => {
    if (messageRef.current && messages.length > 0) {
      messageRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="w-full h-full flex flex-col rounded-3xl overflow-hidden bg-base-200 shadow-inner">
      <ChatHeader />
      <div className="flex-1 overflow-hidden bg-base-200">
        <div className="h-full overflow-y-auto px-4 py-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-60 items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-100/80 p-6 text-center text-base-content/80">
              <div>
                <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
                <p className="text-sm opacity-80">Send the first message to start a conversation.</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                ref={messageRef}
                key={msg._id}
                className={`chat ${msg.senderId === authUser._id ? "chat-end" : "chat-start"}`}
              >
                <div className="chat-image avatar">
                  <div className="w-10 rounded-full">
                    <img src={msg.senderId === authUser._id ? authUser.profilePic : selectedChatUser.profilePic} alt="Profile" />
                  </div>
                </div>
                <div
                  className={`chat-bubble max-w-[80%] ${
                    msg.senderId === authUser._id
                      ? "chat-bubble-primary text-primary-content"
                      : "chat-bubble-secondary text-base-content"
                  }`}
                >
                  {msg.message}
                  <time className="text-xs opacity-50 ml-1">{formatDate(msg.createdAt)}</time>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      <div className="bg-base-100 border-t border-base-300 p-4">
        <MessageInputBox />
      </div>
    </div>
  );
}

export default ChatPage;
