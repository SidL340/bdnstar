import { NextRequest, NextResponse } from 'next/server';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

const MAX_PHOTO_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export async function POST(request: NextRequest) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json(
        { error: 'डाटाबेस सेवा कन्फिगर गरिएको छैन।' },
        { status: 503 }
      );
    }

    const formData = await request.formData();

    const full_name_np = String(formData.get('full_name_np') ?? '').trim();
    const father_name_np = String(formData.get('father_name_np') ?? '').trim();
    const dob = String(formData.get('dob') ?? '').trim();
    const gender_np = String(formData.get('gender_np') ?? '').trim();
    const address_np = String(formData.get('address_np') ?? '').trim();
    const ward_no_np = String(formData.get('ward_no_np') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const blood_group = String(formData.get('blood_group') ?? '').trim();
    const occupation_np = String(formData.get('occupation_np') ?? '').trim();
    const citizenship_no = String(formData.get('citizenship_no') ?? '').trim();
    const membership_type_id = String(
      formData.get('membership_type_id') ?? ''
    ).trim();
    const photoFile = formData.get('photo');

    if (
      !full_name_np ||
      !father_name_np ||
      !dob ||
      !gender_np ||
      !address_np ||
      !ward_no_np ||
      !phone ||
      !membership_type_id
    ) {
      return NextResponse.json(
        { error: 'कृपया सबै अनिवार्य (*) विवरणहरू भर्नुहोस्।' },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      return NextResponse.json(
        { error: 'जन्म मिति YYYY-MM-DD ढाँचामा (उदाहरण: 2001-05-14) हुनुपर्छ।' },
        { status: 400 }
      );
    }

    const admin = createAdminSupabaseClient();
    let photo_url = '';

    if (photoFile instanceof File && photoFile.size > 0) {
      if (!ALLOWED_MIME_TYPES.includes(photoFile.type)) {
        return NextResponse.json(
          { error: 'फोटो JPG, PNG वा WebP ढाँचामा मात्र हुनुपर्छ।' },
          { status: 400 }
        );
      }
      if (photoFile.size > MAX_PHOTO_SIZE) {
        return NextResponse.json(
          { error: 'फोटोको साइज ५ MB भन्दा कम हुनुपर्छ।' },
          { status: 400 }
        );
      }

      const ext = photoFile.name.split('.').pop()?.toLowerCase() || 'jpg';
      const filePath = `applications/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;
      const arrayBuffer = await photoFile.arrayBuffer();

      const { error: uploadError } = await admin.storage
        .from('members')
        .upload(filePath, Buffer.from(arrayBuffer), {
          contentType: photoFile.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { error: 'फोटो अपलोड गर्न सकिएन। कृपया पुनः प्रयास गर्नुहोस्।' },
          { status: 500 }
        );
      }

      const { data: publicUrlData } = admin.storage
        .from('members')
        .getPublicUrl(filePath);
      photo_url = publicUrlData.publicUrl;
    }

    const { data: inserted, error: insertError } = await admin
      .from('members')
      .insert({
        membership_id: null,
        full_name_np,
        father_name_np,
        dob,
        gender_np,
        address_np,
        ward_no_np,
        phone,
        email,
        blood_group,
        occupation_np,
        citizenship_no,
        photo_url,
        membership_type_id,
        status: 'pending',
        joined_date_bs: '',
        valid_until_bs: '',
      })
      .select('id, full_name_np, created_at')
      .single();

    if (insertError || !inserted) {
      return NextResponse.json(
        { error: 'आवेदन दर्ता गर्न समस्या आयो। कृपया पुनः प्रयास गर्नुहोस्।' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      applicationId: inserted.id,
      full_name_np: inserted.full_name_np,
      message: 'तपाईंको सदस्यता आवेदन सफलतापूर्वक दर्ता भएको छ।',
    });
  } catch {
    return NextResponse.json(
      { error: 'सर्भरमा त्रुटि देखियो। कृपया केही समयपछि पुनः प्रयास गर्नुहोस्।' },
      { status: 500 }
    );
  }
}
