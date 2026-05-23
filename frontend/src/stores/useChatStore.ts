import { chatService } from "@/services/ChatService";
import type { ChatState } from "@/types/stores";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      conversations: [],
      messages: {},
      activeConversationId: null,
      loading: false,

      setActiveConversation: (id) =>
        set({ activeConversationId: id }),

      reset: () => {
        set({
          conversations: [],
          messages: {},
          activeConversationId: null,
          loading: false,
        });
      },
      fetchConversation: async () => {
        try {
          set({ loading: true});
          const {conversations} = await chatService.fetchConversation(); 
          set({conversations, loading: false});
        } catch (error) {
          console.error("Loi xay ra khi fetchConversation: ", error);
          set({loading: false});
        }
      }
    }),
    {
      name: "chat-storage",

      partialize: (state) => ({
        conversations: state.conversations
      }),
    },
  ),
);