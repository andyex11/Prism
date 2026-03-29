'use client';

import { motion } from 'framer-motion';
import MainLayout from '@/components/layout/MainLayout';
import EventCard from '@/components/dashboard/EventCard';
import { useStore } from '@/store/useStore';

export default function DashboardPage() {
  const getFilteredEvents = useStore((s) => s.getFilteredEvents);
  const events = getFilteredEvents();

  return (
    <MainLayout>
      <div className="p-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-lg font-semibold text-text-primary">Macro Events</h1>
          <p className="text-xs text-text-tertiary mt-0.5">Track event probabilities and their market impact</p>
        </div>

        {/* Event Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.06, ease: 'easeOut' }}
            >
              <EventCard event={event} />
            </motion.div>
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
