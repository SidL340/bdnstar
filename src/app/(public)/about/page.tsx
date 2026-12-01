import { getBidhanSections, getSiteSettings } from '@/lib/data';
import { AboutBidhanReader } from '@/components/public/AboutBidhanReader';
import { Target, Eye, Shield } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [settings, bidhanSections] = await Promise.all([
    getSiteSettings(),
    getBidhanSections(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#B91C1C] text-white rounded-2xl p-8 sm:p-10 shadow-md">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-1 rounded-full mb-3">
          <Shield className="w-3.5 h-3.5 text-amber-300" />
          <span>{settings.address_np}</span>
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          हाम्रो बारेमा र क्लबको विधान
        </h1>
        <p className="text-slate-100 mt-2 max-w-2xl text-sm sm:text-base">
          {settings.tagline_np}
        </p>
      </div>

      {/* Club Story */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-2xl font-extrabold text-[#1E3A8A]">
          {settings.about_title_np}
        </h2>
        <p className="text-slate-700 leading-relaxed whitespace-pre-line text-base">
          {settings.about_text_np}
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-3">
          <div className="inline-flex items-center gap-2 text-[#B91C1C] font-extrabold text-lg">
            <Target className="w-5 h-5" />
            <h2>हाम्रो लक्ष्य (Mission)</h2>
          </div>
          <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
            {settings.mission_np}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-3">
          <div className="inline-flex items-center gap-2 text-[#1E3A8A] font-extrabold text-lg">
            <Eye className="w-5 h-5" />
            <h2>हाम्रो दृष्टिकोण (Vision)</h2>
          </div>
          <p className="text-slate-700 leading-relaxed text-sm sm:text-base">
            {settings.vision_np}
          </p>
        </div>
      </section>

      {/* Interactive Club Bidhan Reader */}
      <section>
        <AboutBidhanReader
          sections={bidhanSections}
          bidhanPdfUrl={settings.bidhan_pdf_url}
        />
      </section>
    </div>
  );
}
