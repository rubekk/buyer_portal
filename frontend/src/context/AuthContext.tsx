import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getMeApi } from "@/services/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("auth_token"));

  const meQuery = useQuery({
    queryKey: ["auth", "me", token],
    queryFn: () => getMeApi(token ?? undefined, "auth_token"),
    enabled: !!token,
    retry: false
  });

  const loading = !!token && meQuery.isPending;

  const login = useCallback((newToken: string, userData: User) => {
    localStorage.setItem("auth_token", newToken);
    setToken(newToken);
    setUser(userData);
    queryClient.setQueryData(["auth", "me", newToken], userData);
  }, [queryClient]);

  const logout = useCallback(() => {
    localStorage.removeItem("auth_token");
    setToken(null);
    setUser(null);
    queryClient.removeQueries({ queryKey: ["auth", "me"] });
    queryClient.removeQueries({ queryKey: ["favourites"] });
  }, [queryClient]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    if (meQuery.data) {
      setUser(meQuery.data);
    }

    if (meQuery.error) {
      logout();
    }
  }, [token, meQuery.data, meQuery.error, logout]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}
