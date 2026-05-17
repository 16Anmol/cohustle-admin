import { createContext, useContext, useState, ReactNode } from "react";

// ── Hardcoded admin credentials ────────────────────────────────────────────────
const ADMIN_USER_ID = "anmoladmin";
const ADMIN_PASSWORD = "Lkg987&*(";
const SESSION_KEY   = "cohustle_admin_session";

export interface AdminAuthUser {
  userId: string;
}

interface AdminAuthCtx {
  user: AdminAuthUser | null;
  login: (userId: string, password: string) => boolean;
  signOut: () => void;
}

const Ctx = createContext<AdminAuthCtx | undefined>(undefined);

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AdminAuthUser | null>(() => {
    // Persist session across page refreshes
    return sessionStorage.getItem(SESSION_KEY) ? { userId: ADMIN_USER_ID } : null;
  });

  const login = (userId: string, password: string): boolean => {
    if (userId === ADMIN_USER_ID && password === ADMIN_PASSWORD) {
      sessionStorage.setItem(SESSION_KEY, "1");
      setUser({ userId });
      return true;
    }
    return false;
  };

  const signOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, login, signOut }}>
      {children}
    </Ctx.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminAuth must be inside AdminAuthProvider");
  return ctx;
};
