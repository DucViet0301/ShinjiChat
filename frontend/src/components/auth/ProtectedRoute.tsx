import { useAuthStore } from "@/stores/useAuthStore";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";

const ProtectedRoute = () => {
  const accessToken = useAuthStore(state => state.accessToken); // reactive
  const loading = useAuthStore(state => state.loading);
  const { refresh, fetchMe } = useAuthStore();
  const [starting, setStarting] = useState(true);

  useEffect(() => {
    const init = async () => {
      if (!useAuthStore.getState().accessToken) {
        await refresh();
      }
      const state = useAuthStore.getState();
      if (state.accessToken && !state.user) {
        await fetchMe();
      }
      setStarting(false);
    };
    init();
  }, []);

  if (starting || loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Đang tải trang...
      </div>
    );
  }

  if (!accessToken) {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
};
export default ProtectedRoute;