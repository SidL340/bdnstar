import { getWorks } from '@/lib/data';
import { WorksFilterList } from '@/components/public/WorksFilterList';

export const dynamic = 'force-dynamic';

export default async function WorksPage() {
  const works = await getWorks();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-block text-xs font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
          सामाजिक योगदान र परियोजनाहरू
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          हाम्रा कार्यहरू
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          शिक्षा, स्वास्थ्य, खेलकुद, सरसफाइ, वातावरण संरक्षण र सामाजिक सेवाका
          क्षेत्रमा क्लबले गरेका प्रमुख कार्यहरू
        </p>
      </div>

      <WorksFilterList works={works} />
    </div>
  );
}
