import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import Sidebar from '@/components/layout/Sidebar';

export const metadata: Metadata = {
  title: 'CloudStack Inventory',
  description: 'Cloud Infrastructure Inventory Management System',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-[var(--font-body)] antialiased bg-background text-foreground">
        <Providers>
          <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 min-w-0 lg:ml-0 flex flex-col h-screen overflow-y-auto">
              <div className="p-5 lg:p-7 max-w-[1500px] w-full">
                {children}
              </div>
            </main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
