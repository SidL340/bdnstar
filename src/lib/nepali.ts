import type { NoticeType, SiteSettings, WorkCategory } from '@/types/database';

const NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

export function toNepaliDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => NEPALI_DIGITS[Number(d)] ?? d);
}

export const WORK_CATEGORIES: WorkCategory[] = [
  'शिक्षा',
  'स्वास्थ्य',
  'खेलकुद',
  'सरसफाइ',
  'वातावरण संरक्षण',
  'सामाजिक सेवा',
];

export const NOTICE_TYPES: NoticeType[] = ['सूचना', 'जरुरी सूचना', 'प्रेस विज्ञप्ति'];

export const DESIGNATION_OPTIONS = [
  'अध्यक्ष',
  'उपाध्यक्ष',
  'सचिव',
  'सह-सचिव',
  'कोषाध्यक्ष',
  'सदस्य',
  'सल्लाहकार',
];

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const GENDER_OPTIONS = ['पुरुष', 'महिला', 'अन्य'];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  club_name_np: 'ब्राइट स्टार युवा क्लब',
  tagline_np: 'युवा एकता, सामाजिक रूपान्तरण र समृद्ध समुदायको निर्माण',
  address_np: 'वृन्दावन नगरपालिका वडा नं. १, रौतहट',
  ward_no_np: 'वडा नं. १',
  district_np: 'रौतहट जिल्ला, मधेश प्रदेश, नेपाल',
  phone: '+९७७-९८४५०१२३४५',
  email: 'info@brightstaryouthclub.com.np',
  map_embed_url:
    'https://www.google.com/maps?q=Brindaban+Municipality+Rautahat+Nepal&output=embed',
  hero_title_np: 'सचेत युवा, सभ्य समाज र समृद्ध वृन्दावन निर्माणको अभियान',
  hero_subtitle_np:
    'वृन्दावन नगरपालिका वडा नं. १, रौतहटमा स्थापित ब्राइट स्टार युवा क्लब शिक्षा, स्वास्थ्य, खेलकुद, सरसफाइ तथा सामाजिक सेवाका माध्यमबाट समुदायको सकारात्मक परिवर्तनका लागि निरन्तर क्रियाशील छ।',
  hero_image_url: '/images/hero-banner.svg',
  logo_url: '/images/club-logo.svg',
  about_title_np: 'ब्राइट स्टार युवा क्लबको परिचय',
  about_text_np:
    'ब्राइट स्टार युवा क्लब वृन्दावन नगरपालिका वडा नं. १, रौतहट जिल्लाका ऊर्जाशील र समाजसेवी युवाहरूको साझा मञ्च हो। वि.सं. २०७५ सालमा स्थापना भएको यस क्लबले स्थानीय स्तरमा शैक्षिक जागरण, स्वास्थ्य सचेतना, रक्तदान, खेलकुद प्रतियोगिता र वृक्षारोपण जस्ता रचनात्मक कार्यहरू सञ्चालन गर्दै आएको छ।',
  mission_np:
    'स्थानीय युवाहरूलाई सकारात्मक, सिर्जनशील र सामाजिक कार्यमा संगठित गर्दै शिक्षा, स्वास्थ्य, खेलकुद, वातावरण संरक्षण र सामुदायिक सशक्तीकरणमा सक्रिय योगदान पुऱ्याउनु।',
  vision_np:
    'वृन्दावन नगरपालिका तथा समग्र रौतहट जिल्लालाई शिक्षित, स्वस्थ, सफा, सद्भावपूर्ण र आत्मनिर्भर युवा समाजको रूपमा स्थापित गर्नु।',
  bidhan_pdf_url: '',
  facebook_page_url: 'https://www.facebook.com/brightstaryouthclub',
  footer_text_np:
    '© २०८३ ब्राइट स्टार युवा क्लब, वृन्दावन नगरपालिका वडा नं. १, रौतहट। सर्वाधिकार सुरक्षित।',
};

export function slugifyNepali(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-');
  const suffix = Date.now().toString(36);
  return ascii ? `${ascii}-${suffix}` : `event-${suffix}`;
}
