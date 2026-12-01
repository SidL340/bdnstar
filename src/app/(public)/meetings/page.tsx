import Link from 'next/link';
import { getMeetings } from '@/lib/data';
import { MeetingsAccordion } from '@/components/public/NoticesMeetingsBoard';

export const dynamic = 'force-dynamic';

export default async function MeetingsPage() {
  const meetings = await getMeetings();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200 px-3 py-1 rounded-full mb-2">
            पारदर्शिता र निर्णय अभिलेख
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            बैठक तथा निर्णयहरू
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            कार्यसमिति तथा साधारण सभाका बैठक एजेन्डा र प्रमुख निर्णयहरूको अभिलेख
          </p>
        </div>
        <Link
          href="/notices"
          className="text-sm font-bold text-[#B91C1C] hover:underline shrink-0"
        >
          सूचना तथा अपडेट हेर्नुहोस् →
        </Link>
      </div>

      <MeetingsAccordion meetings={meetings} />
    </div>
  );
}
