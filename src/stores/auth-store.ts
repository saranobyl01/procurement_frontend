import { create } from "zustand";
import { persist } from "zustand/middleware";
import { setStoredToken } from "@/lib/api-client";
import type { Role, User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  setSession: (session: { user: User; token: string }) => void;
  clearSession: () => void;
  isAuthenticated: () => boolean;
  hasRole: (role: Role) => boolean;
  hasAnyRole: (roles: Role[]) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      hydrated: false,
      setSession: ({ user, token }) => {
        setStoredToken(token);
        set({ user, token });
      },
      clearSession: () => {
        setStoredToken(null);
        set({ user: null, token: null });
      },
      isAuthenticated: () => Boolean(get().token && get().user),
      hasRole: (role) => get().user?.role === role,
      hasAnyRole: (roles) => {
        const role = get().user?.role;
        return Boolean(role && roles.includes(role));
      },
    }),
    {
      name: "hk.session",
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) setStoredToken(state.token);
        useAuthStore.setState({ hydrated: true });
      },
    },
  ),
);

/**
 * During SSR the persisted store never rehydrates, so the `hydrated` flag has
 * to be settled explicitly on the client once the store exists.
 */
if (typeof window !== "undefined") {
  if (useAuthStore.persist.hasHydrated()) {
    useAuthStore.setState({ hydrated: true });
  }
  useAuthStore.persist.onFinishHydration(() => {
    useAuthStore.setState({ hydrated: true });
  });
  void useAuthStore.persist.rehydrate();
}