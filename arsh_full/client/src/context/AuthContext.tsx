import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

interface User {
    _id: string;
    name: string;
    email: string;
    timezone: string;
    notifications: {
        postPublished: boolean;
        scheduledReminder: boolean;
        weeklyReport: boolean;
        accountAlerts: boolean;
    };
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    register: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => void;
    updateUser: (data: Partial<User>) => void;
}

export const AuthContext = createContext<AuthContextType>({
    user: null,
    token: null,
    loading: true,
    login: async () => ({ success: false }),
    register: async () => ({ success: false }),
    logout: () => {},
    updateUser: () => {},
});

export const API_URL = "/api";

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem("arsh_token"));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const savedToken = localStorage.getItem("arsh_token");
            if (savedToken) {
                try {
                    const res = await fetch(`${API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${savedToken}` },
                    });
                    const data = await res.json();
                    if (data.success) {
                        setUser(data.user);
                        setToken(savedToken);
                    } else {
                        localStorage.removeItem("arsh_token");
                        setToken(null);
                    }
                } catch (error) {
                    console.error("Auth init error:", error);
                    localStorage.removeItem("arsh_token");
                    setToken(null);
                }
            }
            setLoading(false);
        };
        initAuth();
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const res = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json();
            if (data.success) {
                setUser(data.user);
                setToken(data.token);
                localStorage.setItem("arsh_token", data.token);
                return { success: true };
            }
            return { success: false, message: data.message };
        } catch (error) {
            console.error("Login error:", error);
            return { success: false, message: "Cannot connect to server. Make sure the backend is running." };
        }
    };

    const register = async (name: string, email: string, password: string) => {
        try {
            const res = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });
            const data = await res.json();
            if (data.success) {
                setUser(data.user);
                setToken(data.token);
                localStorage.setItem("arsh_token", data.token);
                return { success: true };
            }
            return { success: false, message: data.message };
        } catch (error) {
            console.error("Register error:", error);
            return { success: false, message: "Cannot connect to server. Make sure the backend is running." };
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem("arsh_token");
    };

    const updateUser = (data: Partial<User>) => {
        setUser((prev) => (prev ? { ...prev, ...data } : null));
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}