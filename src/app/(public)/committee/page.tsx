import { getCommitteeMembers } from '@/lib/data';
import { CommitteeTabs } from '@/components/public/CommitteeTabs';

export const dynamic = 'force-dynamic';

export default async function CommitteePage() {
  const members = await getCommitteeMembers();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-block text-xs font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200 px-3 py-1 rounded-full">
          नेतृत्व र संस्थागत इतिहास
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          कार्यसमिति र पूर्व सदस्यहरू
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          ब्राइट स्टार युवा क्लबको वर्तमान कार्यकारी समिति तथा पूर्व पदाधिकारीहरूको
          नामावली
        </p>
      </div>

      <CommitteeTabs members={members} />
    </div>
  );
}
