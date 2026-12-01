export type MemberStatus = 'pending' | 'approved' | 'rejected';
export type CommitteeCategory = 'current' | 'previous';
export type EventStatus = 'upcoming' | 'completed';
export type WorkCategory =
  | 'शिक्षा'
  | 'स्वास्थ्य'
  | 'खेलकुद'
  | 'सरसफाइ'
  | 'वातावरण संरक्षण'
  | 'सामाजिक सेवा';
export type NoticeType = 'सूचना' | 'जरुरी सूचना' | 'प्रेस विज्ञप्ति';

export interface SiteSettings {
  id: number;
  club_name_np: string;
  tagline_np: string;
  address_np: string;
  ward_no_np: string;
  district_np: string;
  phone: string;
  email: string;
  map_embed_url: string;
  hero_title_np: string;
  hero_subtitle_np: string;
  hero_image_url: string;
  logo_url: string;
  about_title_np: string;
  about_text_np: string;
  mission_np: string;
  vision_np: string;
  bidhan_pdf_url: string;
  facebook_page_url: string;
  footer_text_np: string;
  updated_at?: string;
}

export interface MembershipType {
  id: string;
  title_np: string;
  fee_amount_np: string;
  duration_np: string;
  benefits_np: string[];
  is_active: boolean;
  display_order: number;
  created_at?: string;
}

export interface Member {
  id: string;
  membership_id: string | null;
  full_name_np: string;
  father_name_np: string;
  dob: string;
  gender_np: string;
  address_np: string;
  ward_no_np: string;
  phone: string;
  email: string;
  blood_group: string;
  occupation_np: string;
  citizenship_no: string;
  photo_url: string;
  membership_type_id: string | null;
  membership_types?: MembershipType | null;
  status: MemberStatus;
  joined_date_bs: string;
  valid_until_bs: string;
  created_at?: string;
}

export interface CommitteeMember {
  id: string;
  full_name_np: string;
  designation_np: string;
  tenure_bs: string;
  category: CommitteeCategory;
  phone: string;
  photo_url: string;
  bio_np: string;
  display_order: number;
  created_at?: string;
}

export interface EventItem {
  id: string;
  title_np: string;
  slug: string;
  description_np: string;
  event_date_bs: string;
  location_np: string;
  cover_image_url: string;
  status: EventStatus;
  is_featured: boolean;
  created_at?: string;
}

export interface WorkItem {
  id: string;
  title_np: string;
  category_np: WorkCategory;
  description_np: string;
  impact_stats_np: string;
  date_bs: string;
  image_url: string;
  is_published: boolean;
  created_at?: string;
}

export interface GalleryAlbum {
  id: string;
  title_np: string;
  description_np: string;
  event_date_bs: string;
  cover_image_url: string;
  created_at?: string;
  gallery_photos?: GalleryPhoto[];
}

export interface GalleryPhoto {
  id: string;
  album_id: string;
  image_url: string;
  caption_np: string;
  display_order: number;
  created_at?: string;
}

export interface NoticeItem {
  id: string;
  title_np: string;
  content_np: string;
  notice_type_np: NoticeType;
  attachment_url: string;
  published_date_bs: string;
  is_pinned: boolean;
  is_published: boolean;
  created_at?: string;
}

export interface MeetingItem {
  id: string;
  meeting_no_np: string;
  title_np: string;
  meeting_date_bs: string;
  location_np: string;
  agenda_np: string;
  decisions_np: string;
  attachment_url: string;
  is_published: boolean;
  created_at?: string;
}

export interface TestimonialItem {
  id: string;
  person_name_np: string;
  designation_org_np: string;
  message_np: string;
  photo_url: string;
  is_approved: boolean;
  display_order: number;
  created_at?: string;
}

export interface BidhanSection {
  id: string;
  chapter_no_np: string;
  title_np: string;
  content_np: string;
  display_order: number;
  created_at?: string;
}

export interface FacebookPost {
  id: string;
  title_np: string;
  post_url: string;
  embed_code: string;
  summary_np: string;
  posted_date_bs: string;
  is_featured: boolean;
  display_order: number;
  created_at?: string;
}

export interface ContactQuery {
  id: string;
  sender_name_np: string;
  phone: string;
  email: string;
  subject_np: string;
  message_np: string;
  is_read: boolean;
  admin_reply_np: string;
  replied_at: string | null;
  created_at?: string;
}
