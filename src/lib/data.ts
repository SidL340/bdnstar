import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { DEFAULT_SITE_SETTINGS } from '@/lib/nepali';
import type {
  BidhanSection,
  CommitteeMember,
  EventItem,
  FacebookPost,
  GalleryAlbum,
  MeetingItem,
  MembershipType,
  NoticeItem,
  SiteSettings,
  TestimonialItem,
  WorkItem,
} from '@/types/database';

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) return DEFAULT_SITE_SETTINGS;
  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return { ...DEFAULT_SITE_SETTINGS, ...data };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublicStats() {
  if (!isSupabaseConfigured()) {
    return {
      approvedMembersCount: 0,
      completedEventsCount: 0,
      worksCount: 0,
      establishedYearBs: '२०७५',
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    const admin = isServiceRoleConfigured() ? createAdminSupabaseClient() : null;

    const [membersRes, eventsRes, worksRes] = await Promise.all([
      admin
        ? admin
            .from('members')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'approved')
        : Promise.resolve({ count: 0 }),
      supabase
        .from('events')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed'),
      supabase
        .from('works')
        .select('id', { count: 'exact', head: true })
        .eq('is_published', true),
    ]);

    return {
      approvedMembersCount: membersRes.count ?? 0,
      completedEventsCount: eventsRes.count ?? 0,
      worksCount: worksRes.count ?? 0,
      establishedYearBs: '२०७५',
    };
  } catch {
    return {
      approvedMembersCount: 0,
      completedEventsCount: 0,
      worksCount: 0,
      establishedYearBs: '२०७५',
    };
  }
}

export async function getMembershipTypes(): Promise<MembershipType[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('membership_types')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    return (data as MembershipType[]) ?? [];
  } catch {
    return [];
  }
}

export async function getCommitteeMembers(): Promise<CommitteeMember[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('committee_members')
      .select('*')
      .order('display_order', { ascending: true });
    return (data as CommitteeMember[]) ?? [];
  } catch {
    return [];
  }
}

export async function getEvents(limit?: number): Promise<EventItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('events')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as EventItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('events')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();
    return (data as EventItem) ?? null;
  } catch {
    return null;
  }
}

export async function getWorks(limit?: number): Promise<WorkItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('works')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as WorkItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getGalleryAlbums(limit?: number): Promise<GalleryAlbum[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('gallery_albums')
      .select('*, gallery_photos(*)')
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    const albums = (data as GalleryAlbum[]) ?? [];
    return albums.map((album) => ({
      ...album,
      gallery_photos: (album.gallery_photos ?? []).sort(
        (a, b) => a.display_order - b.display_order
      ),
    }));
  } catch {
    return [];
  }
}

export async function getNotices(limit?: number): Promise<NoticeItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('notices')
      .select('*')
      .eq('is_published', true)
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as NoticeItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getMeetings(limit?: number): Promise<MeetingItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('meetings')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as MeetingItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getTestimonials(): Promise<TestimonialItem[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('testimonials')
      .select('*')
      .eq('is_approved', true)
      .order('display_order', { ascending: true });
    return (data as TestimonialItem[]) ?? [];
  } catch {
    return [];
  }
}

export async function getBidhanSections(): Promise<BidhanSection[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from('bidhan_sections')
      .select('*')
      .order('display_order', { ascending: true });
    return (data as BidhanSection[]) ?? [];
  } catch {
    return [];
  }
}

export async function getFacebookPosts(limit?: number): Promise<FacebookPost[]> {
  if (!isSupabaseConfigured()) return [];
  try {
    const supabase = await createServerSupabaseClient();
    let query = supabase
      .from('facebook_posts')
      .select('*')
      .order('is_featured', { ascending: false })
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as FacebookPost[]) ?? [];
  } catch {
    return [];
  }
}
