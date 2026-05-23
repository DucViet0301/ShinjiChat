import { create } from "zustand";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import type { AuthState } from "@/types/stores";
import { persist } from "zustand/middleware";
import { useChatStore } from "./useChatStore";

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      user: null,
      loading: false,
      setAccessToken: (accessToken) => {
        set({ accessToken });
      },

      clearState: () => {
        set({ accessToken: null, user: null, loading: false });
        localStorage.clear();
        useChatStore.getState().reset();
      },
      signUp: async (username, password, email, firstname, lastname) => {
        try {
          set({ loading: true });
          await authService.signUp(
            username,
            password,
            email,
            firstname,
            lastname,
          );
          toast.success(
            "Đăng ký thành công! Bạn sẽ được chuyển sang trang đăng nhập",
          );
        } catch (error) {
          console.error(error);
          toast.error("Đăng ký không thành công");
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      signIn: async (username, password) => {
        try {
          set({ loading: true });
          localStorage.clear();
          useChatStore.getState().reset();
          const { accessToken } = await authService.signIn(username, password);
          get().setAccessToken(accessToken);

          // Lấy thông tin user ngay sau khi đăng nhập thành công
          await get().fetchMe();
          useChatStore.getState().fetchConversation();
          toast.success("Chào mừng bạn quay lại Shinji");
        } catch (error) {
          console.error(error);
          toast.error("Đăng nhập không thành công");
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      signOut: async () => {
        try {
          set({ loading: true });
          // 1. Gọi API xóa session ở Backend trước
          await authService.signOut();
          // 2. Backend ok rồi thì mới xóa dữ liệu ở Frontend
          get().clearState();
          toast.success("Thoát thành công");
        } catch (error) {
          console.error(error);
          toast.error("Đăng xuất không thành công");
          throw error;
        } finally {
          set({ loading: false });
        }
      },

      fetchMe: async () => {
        try {
          set({ loading: true });
          const user = await authService.fetchMe();
          set({ user });

          // THÊM DÒNG NÀY: Tự động lấy danh sách chat ngay sau khi xác thực user thành công
          await useChatStore.getState().fetchConversation();
        } catch (error) {
          console.error("Fetch user profile failed:", error);
          get().clearState();
        } finally {
          set({ loading: false });
        }
      },
      refresh: async () => {
        try {
          set({ loading: true });
          const { user, fetchMe, setAccessToken } = get();
          const accessToken = await authService.refresh();

          setAccessToken(accessToken);

          if (!user) {
            await fetchMe();
          }
        } catch (error) {
          console.error(error);
          toast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại");
          get().clearState();
        } finally {
          set({ loading: false });
        }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user }), // chi persist user
    },
  ),
);
