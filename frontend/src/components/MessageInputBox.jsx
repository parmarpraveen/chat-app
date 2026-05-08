import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useState } from "react";
import { sendMessage } from "../lib/api";
import { useParams } from "react-router";

function MessageInputBox() {
  const queryClient = useQueryClient();
  const { id: targetUserId } = useParams();
  const [message, setMessage] = useState("");
  const { mutate: sendMessageMutation, isPending } = useMutation({
    mutationFn: async ({ targetUserId, message }) => {
      const newMsg = await sendMessage(targetUserId, message);
      return newMsg;
    },
    onSuccess: (newMsg) => {
      queryClient.setQueryData(["chatMessages", targetUserId], (old) => [
        ...(old || []),
        newMsg,
      ]);
      setMessage("");
    },
  });
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto] items-center">
      <input
        type="text"
        placeholder="Type a message..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="input input-bordered w-full bg-base-100 text-base-content placeholder:text-base-content/50 focus:outline-none"
      />
      <button
        className="btn btn-primary btn-square"
        onClick={() => {
          sendMessageMutation({ targetUserId, message });
        }}
        disabled={isPending || !message.trim()}
        type="button"
      >
        {isPending ? <span className="loading loading-spinner" /> : <Send />}
      </button>
    </div>
  );
}

export default MessageInputBox;
