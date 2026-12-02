
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, saveToken, clearToken, getToken } from './api';

export type User = {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
};

type AuthState = {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (data: { name: string; email: string; phone: string; password: string }) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (u: User) => void;
};

const AuthContext = createContext<AuthState>(null as any);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // on app start: if a token is saved, ask the server who it belongs to
    useEffect(() => {
        (async () => {
            try {
                const token = await getToken();
                if (token) {
                    const me: any = await api('/auth/me');
                    setUser(me.user ?? me);
                }
            } catch (e: any) {
                // account gone or disabled, so drop the token
                if (e.status === 401 || e.status === 403) await clearToken();
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    async function login(email: string, password: string) {
        const data = await api<{ token: string; user: User }>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        await saveToken(data.token);
        setUser(data.user);
    }

    async function register(body: { name: string; email: string; phone: string; password: string }) {
        const data = await api<{ token: string; user: User }>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(body),
        });
        await saveToken(data.token);
        setUser(data.user);
    }

    async function logout() {
        await clearToken();
        setUser(null);
    }

    function updateUser(u: User) {
        setUser(u);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}
