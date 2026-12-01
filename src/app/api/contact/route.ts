import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: 'डाटाबेस सेवा कन्फिगर गरिएको छैन।' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const sender_name_np = String(body.sender_name_np ?? '').trim();
    const phone = String(body.phone ?? '').trim();
    const email = String(body.email ?? '').trim();
    const subject_np = String(body.subject_np ?? '').trim();
    const message_np = String(body.message_np ?? '').trim();

    if (!sender_name_np || !phone || !subject_np || !message_np) {
      return NextResponse.json(
        { error: 'कृपया नाम, फोन नम्बर, विषय र सन्देश अनिवार्य रूपमा भर्नुहोस्।' },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    const { error } = await admin.from('contact_queries').insert({
      sender_name_np,
      phone,
      email,
      subject_np,
      message_np,
      is_read: false,
      admin_reply_np: '',
    });

    if (error) {
      return NextResponse.json(
        { error: 'सन्देश पठाउन समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'तपाईंको सन्देश सफलतापूर्वक प्राप्त भयो। धन्यवाद!',
    });
  } catch {
    return NextResponse.json(
      { error: 'सर्भरमा त्रुटि देखियो।' },
      { status: 500 }
    );
  }
}
