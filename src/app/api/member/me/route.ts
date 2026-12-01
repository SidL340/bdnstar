import { NextResponse } from 'next/server';
import { getMemberSession } from '@/lib/member-auth';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

export async function GET() {
  try {
    const session = await getMemberSession();
    if (!session) {
      return NextResponse.json(
        { error: 'सदस्य प्रमाणीकरण आवश्यक छ।' },
        { status: 401 }
      );
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: 'डाटाबेस सेवा कन्फिगर गरिएको छैन।' },
        { status: 503 }
      );
    }

    const admin = createAdminSupabaseClient();
    const { data: member, error } = await admin
      .from('members')
      .select('*, membership_types(*)')
      .eq('id', session.memberId)
      .eq('status', 'approved')
      .maybeSingle();

    if (error || !member) {
      return NextResponse.json(
        { error: 'सदस्य विवरण फेला परेन।' },
        { status: 404 }
      );
    }

    return NextResponse.json({ member });
  } catch {
    return NextResponse.json(
      { error: 'विवरण लोड गर्न समस्या आयो।' },
      { status: 500 }
    );
  }
}
