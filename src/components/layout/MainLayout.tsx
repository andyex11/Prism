'use client';

import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function MainLayout({ children, showTopBar = true }: { children: React.ReactNode; showTopBar?: boolean }) {
  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {showTopBar && <TopBar />}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
