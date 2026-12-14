import React, { useEffect } from 'react';
import { AppRouter } from '@/router/AppRouter';
import { useThemeStore } from '@/store/themeStore';
import { useAuthStore } from '@/stores/useAuthStore';

export default function App() {
  const { theme } = useThemeStore();
  const { initAuth, isAuthReady } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-[var(--border-default)] border-t-[var(--text-primary)] animate-spin" />
      </div>
    );
  }

  return <AppRouter />;
}
