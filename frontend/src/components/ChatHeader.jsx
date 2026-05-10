import { ArrowLeft } from "lucide-react";
import useChatStore from "../hooks/useChatStore";
import { useNavigate } from "react-router";
function ChatHeader() {
  const navigate = useNavigate();
  // todo show active and inactive users
  const { selectedChatUser } = useChatStore();
  if (!selectedChatUser) navigate("/");
  return (
    <div className="flex items-center justify-between bg-base-100 border-b border-base-300 px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          className="btn btn-ghost btn-circle"
          onClick={() => navigate(-1)}
          type="button"
        >
          <ArrowLeft className="text-base-content" />
        </button>
        <img
          src={selectedChatUser?.profilePic || ""}
          alt="Profile"
          className="w-11 h-11 rounded-full bg-base-200"
        />
        <div>
          <h2 className="text-lg font-semibold text-base-content">
            {selectedChatUser?.username || "Unknown"}
          </h2>
          <p className="text-sm opacity-70">Active now</p>
        </div>
      </div>
      <button className="btn btn-ghost btn-circle" type="button" onClick={()=>navigate("/call")}>
        <span className="text-base-content opacity-70">Call</span>
      </button>
    </div>
  );
}

export default ChatHeader;
