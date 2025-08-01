'use client';

import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface LayoutWrapperProps {
  children: React.ReactNode;
}

export function LayoutWrapper({ children }: LayoutWrapperProps) {
  const { isSidebarCollapsed } = useAppStore();

  return (
    <main className={cn(
      "flex-1 pt-12 transition-all duration-300 ease-in-out",
      isSidebarCollapsed ? "ml-16" : "ml-64"
    )}>
      {children}
    </main>
  );
}