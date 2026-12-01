import { getEvents } from '@/lib/data';
import { EventsFilterList } from '@/components/public/EventsFilterList';

export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-block text-xs font-extrabold bg-red-50 text-[#B91C1C] border border-red-200 px-3 py-1 rounded-full">
          सामाजिक तथा खेलकुद गतिविधि
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          क्लबका कार्यक्रमहरू
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          आगामी तथा सम्पन्न भएका सम्पूर्ण कार्यक्रमहरूको विस्तृत जानकारी
        </p>
      </div>

      <EventsFilterList events={events} />
    </div>
  );
}
