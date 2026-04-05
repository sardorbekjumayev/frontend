"use client";

import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getMe, loginWithPassword, logoutSession, registerWithPassword } from "@/lib/api";

interface User {
    id: number;
    name: string;
    email: string;
    role?: string;
    status?: string;
}

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login: (payload: { email: string; password: string }) => Promise<User>;
    register: (payload: { name: string; email: string; password: string; password_confirmation: string }) => Promise<User>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
    setUser: (user: User | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const me = await getMe();
            setUser(me);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const login = useCallback(async (payload: { email: string; password: string }) => {
        const response = await loginWithPassword(payload);
        setUser(response.user);
        return response.user;
    }, []);

    const register = useCallback(async (payload: { name: string; email: string; password: string; password_confirmation: string }) => {
        const response = await registerWithPassword(payload);
        setUser(response.user);
        return response.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutSession();
        } catch {
            // Ignore logout API failures and clear local state anyway.
        } finally {
            setUser(null);
        }
    }, []);

    const value = useMemo<AuthContextValue>(() => ({
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
        setUser,
    }), [user, loading, login, register, logout, refreshUser]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }

    return context;
}
