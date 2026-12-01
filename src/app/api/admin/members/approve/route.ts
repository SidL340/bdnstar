import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

const PREFIX = 'BSYC-2083-';

export async function POST(request: NextRequest) {
  try {
    const adminUser = await getAuthenticatedAdmin();
    if (!adminUser) {
      return NextResponse.json(
        { error: 'व्यवस्थापक प्रमाणीकरण आवश्यक छ।' },
        { status: 401 }
      );
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY कन्फिगर गरिएको छैन।' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const memberId = String(body.memberId ?? '').trim();
    const customJoined = String(body.joined_date_bs ?? '').trim();
    const customValidUntil = String(body.valid_until_bs ?? '').trim();

    if (!memberId) {
      return NextResponse.json(
        { error: 'सदस्य ID आवश्यक छ।' },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();

    const { data: targetMember, error: fetchError } = await admin
      .from('members')
      .select('*, membership_types(*)')
      .eq('id', memberId)
      .maybeSingle();

    if (fetchError || !targetMember) {
      return NextResponse.json(
        { error: 'सदस्य फेला परेन।' },
        { status: 404 }
      );
    }

    // Generate next sequential membership ID if not already assigned
    let assignedId = targetMember.membership_id as string | null;
    if (!assignedId) {
      const { data: existingIds } = await admin
        .from('members')
        .select('membership_id')
        .like('membership_id', `${PREFIX}%`);

      let maxNumber = 0;
      for (const row of existingIds ?? []) {
        const val = row.membership_id as string | null;
        if (!val) continue;
        const numPart = Number.parseInt(val.replace(PREFIX, ''), 10);
        if (!Number.isNaN(numPart) && numPart > maxNumber) {
          maxNumber = numPart;
        }
      }
      assignedId = `${PREFIX}${String(maxNumber + 1).padStart(3, '0')}`;
    }

    const typeDuration = String(
      targetMember.membership_types?.duration_np ?? '१ वर्ष'
    );
    const defaultValidUntil = typeDuration.includes('आजीवन')
      ? typeDuration
      : '२०८४-०८-१५';

    const { data: updated, error: updateError } = await admin
      .from('members')
      .update({
        status: 'approved',
        membership_id: assignedId,
        joined_date_bs:
          customJoined || targetMember.joined_date_bs || '२०८३-०८-१६',
        valid_until_bs:
          customValidUntil || targetMember.valid_until_bs || defaultValidUntil,
      })
      .eq('id', memberId)
      .select('*, membership_types(*)')
      .single();

    if (updateError || !updated) {
      return NextResponse.json(
        { error: 'सदस्य स्वीकृत गर्न समस्या आयो।' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      member: updated,
      message: `सदस्यता स्वीकृत गरियो! सदस्यता नं.: ${assignedId}`,
    });
  } catch {
    return NextResponse.json(
      { error: 'सदस्य स्वीकृत गर्दा सर्भर त्रुटि देखियो।' },
      { status: 500 }
    );
  }
}
