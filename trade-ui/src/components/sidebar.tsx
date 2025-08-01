'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  TrendingUp, 
  MessageSquare, 
  Settings,
  PieChart,
  BarChart3,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/lib/store';

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Trading', href: '/trading', icon: BarChart3 },
  { name: 'Portfolio', href: '/portfolio', icon: PieChart },

  // { name: 'Markets', href: '/markets', icon: TrendingUp },
  // { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { toggleChat, isChatOpen, isSidebarCollapsed, toggleSidebar } = useAppStore();

  return (
    <div className={cn(
      "fixed left-0 top-12 bottom-0 bg-card border-r border-border transition-all duration-300 ease-in-out",
      isSidebarCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className={cn(
          "p-6 border-b border-border",
          isSidebarCollapsed && "p-4"
        )}>
          {!isSidebarCollapsed ? (
            <>
              <h1 className="text-2xl font-bold text-primary">MiraiX</h1>
              <p className="text-sm text-muted-foreground mt-1">Trading Platform</p>
            </>
          ) : (
            <div className="flex justify-center">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">M</span>
              </div>
            </div>
          )}
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors group relative',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                  isSidebarCollapsed && 'justify-center'
                )}
                title={isSidebarCollapsed ? item.name : undefined}
              >
                <item.icon className={cn(
                  "h-5 w-5",
                  !isSidebarCollapsed && "mr-3"
                )} />
                {!isSidebarCollapsed && item.name}
                
                {/* Tooltip for collapsed state */}
                {isSidebarCollapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Chat Button */}
        <div className="p-4 border-t border-border">
          <button
            onClick={toggleChat}
            className={cn(
              'flex items-center w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors group relative',
              isChatOpen
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted',
              isSidebarCollapsed && 'justify-center'
            )}
            title={isSidebarCollapsed ? 'AI Assistant' : undefined}
          >
            <MessageSquare className={cn(
              "h-5 w-5",
              !isSidebarCollapsed && "mr-3"
            )} />
            {!isSidebarCollapsed && 'AI Assistant'}
            
            {/* Tooltip for collapsed state */}
            {isSidebarCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                AI Assistant
              </div>
            )}
          </button>
        </div>

        {/* Toggle Button */}
        <div className="p-4 border-t border-border">
          <button
            onClick={toggleSidebar}
            className={cn(
              'flex items-center w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors text-muted-foreground hover:text-foreground hover:bg-muted group relative',
              isSidebarCollapsed && 'justify-center'
            )}
            title={isSidebarCollapsed ? (isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar') : undefined}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-5 w-5" />
            ) : (
              <>
                <ChevronLeft className="h-5 w-5 mr-3" />
                Collapse
              </>
            )}
            
            {/* Tooltip for collapsed state */}
            {isSidebarCollapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                Expand Sidebar
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}