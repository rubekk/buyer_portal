import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAdminMeApi } from "@/services/adminApi";

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AdminAuthContextType {
  admin: AdminUser | null;
  token: string | null;
  loading: boolean;
  login: (token: string, user: AdminUser) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("admin_auth_token"));

  const adminMeQuery = useQuery({
    queryKey: ["admin", "me", token],
    queryFn: () => getAdminMeApi(),
    enabled: !!token,
    retry: false
  });

  const loading = !!token && adminMeQuery.isPending;

  const login = useCallback((newToken: string, userData: AdminUser) => {
    localStorage.setItem("admin_auth_token", newToken);
    setToken(newToken);
    setAdmin(userData);
    queryClient.setQueryData(["admin", "me", newToken], userData);
  }, [queryClient]);

  const logout = useCallback(() => {
    localStorage.removeItem("admin_auth_token");
    setToken(null);
    setAdmin(null);
    queryClient.removeQueries({ queryKey: ["admin", "me"] });
  }, [queryClient]);

  useEffect(() => {
    if (!token) {
      setAdmin(null);
      return;
    }

    if (adminMeQuery.data) {
      setAdmin(adminMeQuery.data);
    }

    if (adminMeQuery.error) {
      logout();
    }
  }, [token, adminMeQuery.data, adminMeQuery.error, logout]);

  return (
    <AdminAuthContext.Provider value={{ admin, token, loading, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
};

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be inside AdminAuthProvider");
  return ctx;
}
