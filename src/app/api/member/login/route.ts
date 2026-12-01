import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { MEMBER_COOKIE_NAME, signMemberToken } from '@/lib/member-auth';

export async function POST(request: NextRequest) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: 'डाटाबेस सेवा कन्फिगर गरिएको छैन।' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const membershipId = String(body.membership_id ?? '')
      .trim()
      .toUpperCase();
    const dob = String(body.dob ?? '').trim();

    if (!membershipId || !dob) {
      return NextResponse.json(
        { error: 'कृपया सदस्यता नं. र जन्म मिति दुवै भर्नुहोस्।' },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    const { data: member, error } = await admin
      .from('members')
      .select('id, membership_id, dob, status, full_name_np')
      .eq('membership_id', membershipId)
      .eq('status', 'approved')
      .maybeSingle();

    if (error || !member || member.dob !== dob || !member.membership_id) {
      return NextResponse.json(
        {
          error:
            'सदस्यता नं. वा जन्म मिति मिलेन, अथवा तपाईंको सदस्यता अझै स्वीकृत भएको छैन।',
        },
        { status: 401 }
      );
    }

    const token = await signMemberToken({
      memberId: member.id,
      membershipId: member.membership_id,
    });

    const response = NextResponse.json({
      success: true,
      full_name_np: member.full_name_np,
    });

    response.cookies.set(MEMBER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: 'लगइन प्रक्रियामा त्रुटि देखियो।' },
      { status: 500 }
    );
  }
}
