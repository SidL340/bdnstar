'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, ArrowRight } from 'lucide-react';
import type { EventItem } from '@/types/database';

interface EventsFilterListProps {
  events: EventItem[];
}

export function EventsFilterList({ events }: EventsFilterListProps) {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');

  const filtered = events.filter((ev) =>
    filter === 'all' ? true : ev.status === filter
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2.5 justify-center">
        {[
          { key: 'all', label: 'सबै कार्यक्रमहरू' },
          { key: 'upcoming', label: 'आगामी' },
          { key: 'completed', label: 'सम्पन्न' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key as 'all' | 'upcoming' | 'completed')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              filter === tab.key
                ? 'bg-[#1E3A8A] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          चयन गरिएको श्रेणीमा हाल कुनै कार्यक्रम उपलब्ध छैन।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((event) => (
            <div
              key={event.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              <div className="h-48 bg-gradient-to-br from-[#1E3A8A] to-[#B91C1C] relative">
                {event.cover_image_url ? (
                  <img
                    src={event.cover_image_url}
                    alt={event.title_np}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-center text-white/90 font-bold text-lg">
                    {event.title_np}
                  </div>
                )}
                <span
                  className={`absolute top-3 right-3 text-xs font-extrabold px-3 py-1 rounded-full shadow-sm ${
                    event.status === 'upcoming'
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {event.status === 'upcoming' ? 'आगामी' : 'सम्पन्न'}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-extrabold text-slate-900 mb-2 line-clamp-2">
                  {event.title_np}
                </h3>
                <div className="space-y-1.5 text-xs text-slate-600 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#B91C1C] shrink-0" />
                    <span>{event.event_date_bs}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#1E3A8A] shrink-0" />
                    <span className="line-clamp-1">{event.location_np}</span>
                  </div>
                </div>
                <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">
                  {event.description_np}
                </p>
                <Link
                  href={`/events/${event.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B91C1C] hover:text-red-800 mt-auto"
                >
                  <span>विस्तृत विवरण हेर्नुहोस्</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
