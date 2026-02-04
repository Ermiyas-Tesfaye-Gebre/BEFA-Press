import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import { authStorage } from './api';
import { NotificationService } from './NotificationService';

interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;  
}

interface AuthContextType {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (user: User) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  isLoading: true,
  login: () => {},
  logout: async () => {},
  checkAuth: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pushTokenRef = useRef<string | null>(null);

  const checkAuth = async () => {
    try {
      const token = await authStorage.getAccessToken();
      if (token) {
        // Token exists - user is logged in
        // In a real app, you'd decode the JWT or fetch user profile
        // For now, we'll just mark as logged in
        // You can enhance this to fetch /api/v1/users/me
        setUser({ id: 0, fullName: 'User', email: '', role: 'USER' });
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Register push token when user logs in
  useEffect(() => {
    const registerPushToken = async () => {
      if (user) {
        const token = await NotificationService.registerForPushNotifications();
        if (token) {
          pushTokenRef.current = token;
          await NotificationService.registerTokenWithBackend(token);
        }
      }
    };
    registerPushToken();
  }, [user]);

  const login = (userData: User) => {
    setUser(userData);
  };

  const logout = async () => {
    // Unregister push token before logout
    if (pushTokenRef.current) {
      await NotificationService.unregisterTokenFromBackend(pushTokenRef.current);
      pushTokenRef.current = null;
    }
    await authStorage.clearTokens();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      isLoading,
      login,
      logout,
      checkAuth,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
