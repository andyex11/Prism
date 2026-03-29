'use client';

import MainLayout from '@/components/layout/MainLayout';
import EventCard from '@/components/dashboard/EventCard';
import { useStore } from '@/store/useStore';

export default function DashboardPage() {
  const allEvents = useStore((s) => s.events);
  const categoryFilter = useStore((s) => s.categoryFilter);
  const searchQuery = useStore((s) => s.searchQuery);

  const events = allEvents.filter(e => {
    if (categoryFilter && e.category !== categoryFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <MainLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">Macro Events</h1>
          <p className="text-xs text-text-tertiary mt-0.5">Track event probabilities and their market impact</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>

        {events.length === 0 && (
          <div className="text-center py-16 text-text-muted text-sm">
            No events match your search
          </div>
        )}
      </div>
    </MainLayout>
  );
}
