import { create } from "zustand";


const useChatStore = create((set) => ({
    selectedChatUser: null,
    setSelectedChatUser: (user) => set({ selectedChatUser: user }),
  messages: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
}));

export default useChatStore;
