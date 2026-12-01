import { getMembershipTypes } from '@/lib/data';
import { MembershipRegistrationForm } from '@/components/public/MembershipRegistrationForm';

export const dynamic = 'force-dynamic';

export default async function MembershipPage() {
  const membershipTypes = await getMembershipTypes();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="bg-gradient-to-r from-[#1E3A8A] to-[#B91C1C] text-white rounded-2xl p-8 sm:p-10 shadow-md">
        <span className="inline-block text-xs font-bold bg-white/15 px-3 py-1 rounded-full mb-3">
          डिजिटल सदस्यता प्रणाली
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold">
          सदस्यता दर्ता तथा प्रकारहरू
        </h1>
        <p className="text-slate-100 mt-2 max-w-2xl text-sm sm:text-base">
          ब्राइट स्टार युवा क्लबमा आबद्ध भई सामाजिक रूपान्तरण र सामुदायिक विकासको
          अभियानमा सहभागी बन्नुहोस्।
        </p>
      </div>

      <MembershipRegistrationForm membershipTypes={membershipTypes} />
    </div>
  );
}
