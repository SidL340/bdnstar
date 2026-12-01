import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, IdCard, User } from 'lucide-react';
import { getMemberSession } from '@/lib/member-auth';
import { getSiteSettings } from '@/lib/data';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { DigitalMembershipCard } from '@/components/shared/DigitalMembershipCard';
import { MemberLogoutButton } from '@/components/member/MemberLogoutButton';
import type { Member } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function MemberDashboardPage() {
  const session = await getMemberSession();
  if (!session) {
    redirect('/member/login');
  }

  if (!isServiceRoleConfigured()) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <p className="text-red-700 font-bold">
          डाटाबेस सेवा कन्फिगर गरिएको छैन।
        </p>
      </div>
    );
  }

  const admin = createAdminSupabaseClient();
  const [{ data: member }, settings] = await Promise.all([
    admin
      .from('members')
      .select('*, membership_types(*)')
      .eq('id', session.memberId)
      .eq('status', 'approved')
      .maybeSingle(),
    getSiteSettings(),
  ]);

  if (!member) {
    redirect('/member/login');
  }

  const typedMember = member as Member;

  return (
    <div className="min-h-screen bg-slate-100 pb-14">
      {/* Top Member Bar */}
      <header className="bg-[#1E3A8A] text-white shadow-sm print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={settings.logo_url || '/images/club-logo.svg'}
              alt={settings.club_name_np}
              className="w-10 h-10 rounded-full bg-white p-0.5"
            />
            <div>
              <h1 className="font-extrabold text-lg leading-tight">
                सदस्य पोर्टल ड्यासबोर्ड
              </h1>
              <p className="text-xs text-blue-200">
                {settings.club_name_np} • {settings.address_np}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-100 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>वेबसाइट</span>
            </Link>
            <MemberLogoutButton />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Personal Details */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden print:hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center gap-2.5">
            <User className="w-5 h-5 text-[#1E3A8A]" />
            <h2 className="text-lg font-extrabold text-slate-900">
              मेरो व्यक्तिगत विवरण
            </h2>
          </div>

          <div className="p-6 flex flex-col md:flex-row gap-6 items-start">
            <div className="shrink-0">
              {typedMember.photo_url ? (
                <img
                  src={typedMember.photo_url}
                  alt={typedMember.full_name_np}
                  className="w-28 h-32 object-cover rounded-xl border-2 border-[#1E3A8A] shadow-sm"
                />
              ) : (
                <div className="w-28 h-32 rounded-xl border-2 border-[#1E3A8A] bg-blue-50 text-[#1E3A8A] font-extrabold text-4xl flex items-center justify-center">
                  {typedMember.full_name_np.slice(0, 1)}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1 w-full text-sm">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">नाम</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.full_name_np}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">सदस्यता नं.</p>
                <p className="font-mono font-bold text-[#B91C1C] mt-0.5">
                  {typedMember.membership_id}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">सदस्यताको प्रकार</p>
                <p className="font-bold text-[#1E3A8A] mt-0.5">
                  {typedMember.membership_types?.title_np || 'साधारण सदस्य'}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">बुबाको नाम</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.father_name_np}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">जन्म मिति</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.dob}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">ठेगाना</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.address_np}, {typedMember.ward_no_np}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">सम्पर्क नं.</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.phone}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">रक्त समूह</p>
                <p className="font-bold text-[#B91C1C] mt-0.5">
                  {typedMember.blood_group || '—'}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <p className="text-xs text-slate-500">पेशा</p>
                <p className="font-bold text-slate-900 mt-0.5">
                  {typedMember.occupation_np || '—'}
                </p>
              </div>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 sm:col-span-2 lg:col-span-3 flex flex-wrap justify-between gap-4">
                <div>
                  <span className="text-xs text-slate-500">दर्ता मिति: </span>
                  <span className="font-bold text-slate-800">
                    {typedMember.joined_date_bs || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-slate-500">सदस्यता अवधि: </span>
                  <span className="font-bold text-emerald-700">
                    {typedMember.valid_until_bs || 'आजीवन'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Digital Membership Card */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 print:hidden">
            <IdCard className="w-5 h-5 text-[#B91C1C]" />
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                डिजिटल सदस्यता परिचयपत्र
              </h2>
              <p className="text-xs text-slate-500">
                प्रिन्ट वा PNG/PDF को रूपमा सुरक्षित राख्नुहोस्
              </p>
            </div>
          </div>

          <DigitalMembershipCard
            member={typedMember}
            clubName={settings.club_name_np}
            clubAddress={settings.address_np}
            logoUrl={settings.logo_url}
          />
        </section>
      </main>
    </div>
  );
}
