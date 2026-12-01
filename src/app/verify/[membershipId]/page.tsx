import Link from 'next/link';
import { CheckCircle2, XCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { getSiteSettings } from '@/lib/data';
import type { Member } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function VerifyMembershipPage({
  params,
}: {
  params: Promise<{ membershipId: string }>;
}) {
  const { membershipId } = await params;
  const normalizedId = decodeURIComponent(membershipId).trim().toUpperCase();
  const settings = await getSiteSettings();

  let member: Member | null = null;

  if (isServiceRoleConfigured()) {
    const admin = createAdminSupabaseClient();
    const { data } = await admin
      .from('members')
      .select('id, membership_id, full_name_np, photo_url, status, valid_until_bs, joined_date_bs, address_np, ward_no_np, membership_types(title_np)')
      .eq('membership_id', normalizedId)
      .eq('status', 'approved')
      .maybeSingle();

    member = (data as unknown as Member) ?? null;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#1E3A8A] to-[#B91C1C] text-white p-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <ShieldCheck className="w-6 h-6 text-amber-300" />
            <h1 className="text-xl font-extrabold">{settings.club_name_np}</h1>
          </div>
          <p className="text-xs text-blue-100">
            डिजिटल सदस्यता QR प्रमाणीकरण प्रणाली
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {member ? (
            <div className="text-center space-y-5">
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 font-extrabold text-sm px-4 py-1.5 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                <span>प्रमाणित सक्रिय सदस्य</span>
              </div>

              <div className="flex justify-center">
                {member.photo_url ? (
                  <img
                    src={member.photo_url}
                    alt={member.full_name_np}
                    className="w-28 h-32 object-cover rounded-xl border-2 border-[#1E3A8A] shadow-sm"
                  />
                ) : (
                  <div className="w-28 h-32 rounded-xl border-2 border-[#1E3A8A] bg-blue-50 text-[#1E3A8A] font-extrabold text-4xl flex items-center justify-center">
                    {member.full_name_np.slice(0, 1)}
                  </div>
                )}
              </div>

              <div className="space-y-2 text-sm bg-slate-50 rounded-xl border border-slate-200 p-4 text-left">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">पूरा नाम:</span>
                  <span className="font-extrabold text-slate-900">
                    {member.full_name_np}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">सदस्यता नं.:</span>
                  <span className="font-mono font-bold text-[#B91C1C]">
                    {member.membership_id}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">सदस्यताको प्रकार:</span>
                  <span className="font-bold text-[#1E3A8A]">
                    {member.membership_types?.title_np || 'साधारण सदस्य'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">ठेगाना:</span>
                  <span className="font-semibold text-slate-800">
                    {member.address_np}, {member.ward_no_np}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">सदस्यता अवधि:</span>
                  <span className="font-bold text-emerald-700">
                    {member.valid_until_bs || 'आजीवन'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 rounded-full bg-red-100 text-[#B91C1C] flex items-center justify-center mx-auto">
                <XCircle className="w-9 h-9" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                सदस्यता प्रमाणित हुन सकेन
              </h2>
              <p className="text-sm text-slate-600">
                सदस्यता नं. <strong className="font-mono">{normalizedId}</strong>{' '}
                कुनै सक्रिय तथा स्वीकृत सदस्यको अभिलेखसँग मेल खाएन।
              </p>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>मुख्य वेबसाइटमा जानुहोस्</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
