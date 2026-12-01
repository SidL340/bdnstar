import Link from 'next/link';
import { getNotices } from '@/lib/data';
import { NoticesBoard } from '@/components/public/NoticesMeetingsBoard';

export const dynamic = 'force-dynamic';

export default async function NoticesPage() {
  const notices = await getNotices();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-extrabold bg-red-50 text-[#B91C1C] border border-red-200 px-3 py-1 rounded-full mb-2">
            आधिकारिक जानकारी
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            सूचना तथा अपडेट
          </h1>
          <p className="text-slate-600 text-sm sm:text-base mt-1">
            क्लबद्वारा प्रकाशित जरुरी सूचना, सामान्य सूचना तथा प्रेस विज्ञप्तिहरू
          </p>
        </div>
        <Link
          href="/meetings"
          className="text-sm font-bold text-[#1E3A8A] hover:underline shrink-0"
        >
          बैठक तथा निर्णयहरू हेर्नुहोस् →
        </Link>
      </div>

      <NoticesBoard notices={notices} />
    </div>
  );
}
