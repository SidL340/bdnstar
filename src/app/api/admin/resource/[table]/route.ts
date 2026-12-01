import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';

const ALLOWED_TABLES = new Set([
  'site_settings',
  'membership_types',
  'members',
  'committee_members',
  'events',
  'works',
  'gallery_albums',
  'gallery_photos',
  'notices',
  'meetings',
  'testimonials',
  'bidhan_sections',
  'facebook_posts',
  'contact_queries',
]);

async function ensureAdmin() {
  const user = await getAuthenticatedAdmin();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: 'व्यवस्थापक प्रमाणीकरण आवश्यक छ।' },
        { status: 401 }
      ),
    };
  }
  if (!isServiceRoleConfigured()) {
    return {
      error: NextResponse.json(
        { error: 'SUPABASE_SERVICE_ROLE_KEY कन्फिगर गरिएको छैन।' },
        { status: 503 }
      ),
    };
  }
  return { user };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ table: string }> }
) {
  const { table } = await context.params;
  if (!ALLOWED_TABLES.has(table)) {
    return NextResponse.json({ error: 'अमान्य तालिका नाम।' }, { status: 400 });
  }

  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const admin = createAdminSupabaseClient();

  if (table === 'members') {
    const status = request.nextUrl.searchParams.get('status');
    let query = admin
      .from('members')
      .select('*, membership_types(*)')
      .order('created_at', { ascending: false });
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ data });
  }

  if (table === 'gallery_albums') {
    const { data, error } = await admin
      .from('gallery_albums')
      .select('*, gallery_photos(*)')
      .order('created_at', { ascending: false });
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ data });
  }

  const orderBy =
    table === 'membership_types' ||
    table === 'committee_members' ||
    table === 'testimonials' ||
    table === 'bidhan_sections' ||
    table === 'facebook_posts' ||
    table === 'gallery_photos'
      ? 'display_order'
      : table === 'site_settings'
        ? 'id'
        : 'created_at';

  const ascending =
    orderBy === 'display_order' || orderBy === 'id';

  const { data, error } = await admin
    .from(table)
    .select('*')
    .order(orderBy, { ascending });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ data });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ table: string }> }
) {
  const { table } = await context.params;
  if (!ALLOWED_TABLES.has(table)) {
    return NextResponse.json({ error: 'अमान्य तालिका नाम।' }, { status: 400 });
  }

  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const body = await request.json();
  const admin = createAdminSupabaseClient();

  const payload = Array.isArray(body) ? body : { ...body };
  const { data, error } = await admin.from(table).insert(payload).select();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath('/', 'layout');
  return NextResponse.json({ data: Array.isArray(body) ? data : data?.[0] });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ table: string }> }
) {
  const { table } = await context.params;
  if (!ALLOWED_TABLES.has(table)) {
    return NextResponse.json({ error: 'अमान्य तालिका नाम।' }, { status: 400 });
  }

  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id, ...updates } = body as { id: string | number; [key: string]: unknown };

  if (id === undefined || id === null || id === '') {
    return NextResponse.json({ error: 'रेकर्ड ID आवश्यक छ।' }, { status: 400 });
  }

  // Remove joined relation objects if accidentally sent
  delete updates.membership_types;
  delete updates.gallery_photos;

  const admin = createAdminSupabaseClient();
  const { data, error } = await admin
    .from(table)
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath('/', 'layout');
  return NextResponse.json({ data });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ table: string }> }
) {
  const { table } = await context.params;
  if (!ALLOWED_TABLES.has(table)) {
    return NextResponse.json({ error: 'अमान्य तालिका नाम।' }, { status: 400 });
  }

  const auth = await ensureAdmin();
  if (auth.error) return auth.error;

  const id = request.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'रेकर्ड ID आवश्यक छ।' }, { status: 400 });
  }

  const admin = createAdminSupabaseClient();
  const { error } = await admin.from(table).delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  revalidatePath('/', 'layout');
  return NextResponse.json({ success: true });
}
