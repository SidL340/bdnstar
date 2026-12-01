import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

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
    const queryId = String(body.queryId ?? '').trim();
    const recipientEmail = String(body.recipientEmail ?? '').trim();
    const subject = String(body.subject ?? '').trim();
    const replyMessage = String(body.replyMessage ?? '').trim();

    if (!queryId || !replyMessage) {
      return NextResponse.json(
        { error: 'जिज्ञासा ID र जवाफ सन्देश अनिवार्य छ।' },
        { status: 400 }
      );
    }

    let emailSent = false;

    if (recipientEmail) {
      const host = process.env.SMTP_HOST;
      const port = Number(process.env.SMTP_PORT || 465);
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;
      const from =
        process.env.SMTP_FROM ||
        'ब्राइट स्टार युवा क्लब <info@brightstaryouthclub.com.np>';

      if (!host || !user || !pass || pass === 're_your_api_key') {
        return NextResponse.json(
          {
            error:
              'इमेल पठाउन SMTP वातावरण भेरिएबलहरू (SMTP_HOST, SMTP_USER, SMTP_PASS) सेट गरिएको छैन।',
          },
          { status: 400 }
        );
      }

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to: recipientEmail,
        subject: subject || 'ब्राइट स्टार युवा क्लबबाट जवाफ',
        text: replyMessage,
        html: `
          <div style="font-family: 'Noto Sans Devanagari', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
            <div style="background: #1E3A8A; color: #ffffff; padding: 20px;">
              <h2 style="margin: 0; font-size: 20px;">ब्राइट स्टार युवा क्लब</h2>
              <p style="margin: 4px 0 0; font-size: 13px; color: #cbd5e1;">वृन्दावन नगरपालिका वडा नं. १, रौतहट</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.7; white-space: pre-line;">
              ${replyMessage.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
            </div>
            <div style="background: #f8fafc; padding: 14px 24px; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0;">
              यो इमेल ब्राइट स्टार युवा क्लबको आधिकारिक पोर्टलमार्फत पठाइएको हो।
            </div>
          </div>
        `,
      });
      emailSent = true;
    }

    const admin = createAdminSupabaseClient();
    const { data: updated, error: dbError } = await admin
      .from('contact_queries')
      .update({
        admin_reply_np: replyMessage,
        replied_at: new Date().toISOString(),
        is_read: true,
      })
      .eq('id', queryId)
      .select('*')
      .single();

    if (dbError) {
      return NextResponse.json(
        { error: 'जवाफ डाटाबेसमा सुरक्षित गर्न सकिएन।' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      emailSent,
      query: updated,
      message: emailSent
        ? 'इमेल सफलतापूर्वक पठाइयो र जवाफ सुरक्षित गरियो।'
        : 'जवाफ सुरक्षित गरियो (प्रयोगकर्ताको इमेल ठेगाना नभएकोले इमेल पठाइएन)।',
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'इमेल पठाउन समस्या देखियो।';
    return NextResponse.json(
      { error: `इमेल पठाउन असफल: ${message}` },
      { status: 500 }
    );
  }
}
