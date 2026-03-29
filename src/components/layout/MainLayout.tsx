'use client';

import { useEffect } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { useStore } from '@/store/useStore';

export default function MainLayout({ children, showTopBar = true }: { children: React.ReactNode; showTopBar?: boolean }) {
  const fetchLivePrices = useStore((s) => s.fetchLivePrices);
  const livePricesLoaded = useStore((s) => s.livePricesLoaded);

  useEffect(() => {
    if (!livePricesLoaded) {
      fetchLivePrices();
    }
  }, [fetchLivePrices, livePricesLoaded]);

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
