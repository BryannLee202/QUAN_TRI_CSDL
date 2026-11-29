/**
 * mobile/src/contexts/AuthContext.tsx
 * Quản lý phiên đăng nhập, lưu token và xác thực người dùng trên Mobile
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginApi, registerApi, getMeApi, UserProfile } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: any) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  quickLogin: (email: string, pass: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadSavedSession();
  }, []);

  const loadSavedSession = async () => {
    try {
      const savedToken = await AsyncStorage.getItem('@mc_token');
      const savedUser = await AsyncStorage.getItem('@mc_user');
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(JSON.parse(savedUser));
        // Kiểm tra token với backend
        try {
          const profile = await getMeApi();
          setUser(profile);
          await AsyncStorage.setItem('@mc_user', JSON.stringify(profile));
        } catch {}
      }
    } catch (err) {
      console.warn('Lỗi tải phiên đăng nhập lưu trữ:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, pass: string) => {
    try {
      const res = await loginApi({ email, password: pass });
      if (res.success && res.data) {
        const u = res.data.user;
        const t = res.data.token;
        setUser(u);
        setToken(t);
        await AsyncStorage.setItem('@mc_token', t);
        await AsyncStorage.setItem('@mc_user', JSON.stringify(u));
        return { success: true };
      }
      return { success: false, message: res.message || 'Đăng nhập không thành công' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Lỗi kết nối máy chủ' };
    }
  };

  const register = async (data: any) => {
    try {
      const res = await registerApi(data);
      if (res.success && res.data) {
        const u = res.data.user;
        const t = res.data.token;
        setUser(u);
        setToken(t);
        await AsyncStorage.setItem('@mc_token', t);
        await AsyncStorage.setItem('@mc_user', JSON.stringify(u));
        return { success: true };
      }
      return { success: false, message: res.message || 'Đăng ký không thành công' };
    } catch (err: any) {
      return { success: false, message: err.message || 'Lỗi kết nối máy chủ' };
    }
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    await AsyncStorage.removeItem('@mc_token');
    await AsyncStorage.removeItem('@mc_user');
  };

  const quickLogin = async (email: string, pass: string) => {
    await login(email, pass);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        quickLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
