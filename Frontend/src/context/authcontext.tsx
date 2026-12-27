import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api from "../api/axios";
import type { ProfileResponse, User } from "../types";

interface AuthcontextType {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  isAuthenticated: boolean;
  logout: () => Promise<void>;
}

const Authcontext = createContext<AuthcontextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const res = await api.get<ProfileResponse>("/users/profile", {
        withCredentials: true,
      });
      if (!res.data.status || !res.data.user) {
        throw new Error("Not authenticated");
      }
      setUser(res.data.user);
      setIsAuthenticated(true);
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  return (
    <Authcontext.Provider
      value={{ user, loading: isLoading, logout, fetchUser, isAuthenticated }}
    >
      {children}
    </Authcontext.Provider>
  );
};

export default Authcontext;
