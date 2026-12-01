import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

const ALLOWED_BUCKETS = new Set(['gallery', 'members', 'documents', 'general']);
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB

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

    const formData = await request.formData();
    const file = formData.get('file');
    const bucket = String(formData.get('bucket') ?? 'general').trim();
    const folder = String(formData.get('folder') ?? 'uploads')
      .trim()
      .replace(/[^a-zA-Z0-9_-]/g, '');

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json(
        { error: 'अमान्य स्टोरेज बकेट चयन गरियो।' },
        { status: 400 }
      );
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: 'अपलोड गर्नको लागि फाइल चयन गर्नुहोस्।' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'फाइलको साइज १५ MB भन्दा कम हुनुपर्छ।' },
        { status: 400 }
      );
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
    const filePath = `${folder || 'uploads'}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const admin = createAdminSupabaseClient();
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await admin.storage
      .from(bucket)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type || 'application/octet-stream',
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `फाइल अपलोड असफल: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data } = admin.storage.from(bucket).getPublicUrl(filePath);
    return NextResponse.json({ url: data.publicUrl });
  } catch {
    return NextResponse.json(
      { error: 'फाइल अपलोड गर्दा त्रुटि देखियो।' },
      { status: 500 }
    );
  }
}
