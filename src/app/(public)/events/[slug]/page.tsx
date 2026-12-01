import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, MapPin } from 'lucide-react';
import { getEventBySlug } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <Link
        href="/events"
        className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>सबै कार्यक्रममा फर्कनुहोस्</span>
      </Link>

      <article className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {event.cover_image_url ? (
          <img
            src={event.cover_image_url}
            alt={event.title_np}
            className="w-full h-72 sm:h-96 object-cover"
          />
        ) : (
          <div className="h-56 bg-gradient-to-r from-[#1E3A8A] to-[#B91C1C] flex items-center justify-center p-8 text-center text-white font-extrabold text-2xl">
            {event.title_np}
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                event.status === 'upcoming'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {event.status === 'upcoming' ? 'आगामी कार्यक्रम' : 'सम्पन्न कार्यक्रम'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {event.title_np}
          </h1>

          <div className="flex flex-wrap gap-6 text-sm text-slate-600 py-3 border-y border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#B91C1C]" />
              <span>
                <strong>मिति:</strong> {event.event_date_bs}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#1E3A8A]" />
              <span>
                <strong>स्थान:</strong> {event.location_np}
              </span>
            </div>
          </div>

          <div className="text-slate-700 leading-relaxed whitespace-pre-line text-base">
            {event.description_np}
          </div>
        </div>
      </article>
    </div>
  );
}
