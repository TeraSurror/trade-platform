'use client';

import { useEffect, useState } from 'react';
import { AuthService } from '@/lib/auth';
import { useAppStore } from '@/lib/store';
import { AuthPage } from './auth-page';

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const { user, setUser, isAuthenticated } = useAppStore();

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = AuthService.getToken();
        if (token) {
          const userData = await AuthService.getCurrentUser();
          setUser(userData);
        }
      } catch (error) {
        // Token is invalid or expired
        AuthService.removeToken();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [setUser]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthPage />;
  }

  return <>{children}</>;
}