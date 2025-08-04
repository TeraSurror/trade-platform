import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { AuthProvider } from '@/components/auth/auth-provider';
import { Ticker } from '@/components/ticker';
import { Sidebar } from '@/components/sidebar';
import { LayoutWrapper } from '@/components/layout-wrapper';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'MiraiX - Trading Platform',
  description: 'Professional web-based trading platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>
        <Providers>
          <AuthProvider>
            <div className="min-h-screen bg-background">
              <Ticker />
              <div className="flex">
                <Sidebar />
                <LayoutWrapper>
                  {children}
                </LayoutWrapper>
              </div>
            </div>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}