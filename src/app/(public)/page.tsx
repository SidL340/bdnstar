import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Calendar,
  FileText,
  HeartHandshake,
  MapPin,
  Sparkles,
  Users,
  Images,
  ClipboardList,
} from 'lucide-react';
import {
  getEvents,
  getFacebookPosts,
  getGalleryAlbums,
  getMeetings,
  getNotices,
  getPublicStats,
  getSiteSettings,
  getTestimonials,
  getWorks,
} from '@/lib/data';
import { toNepaliDigits } from '@/lib/nepali';
import { NoticeTicker } from '@/components/public/NoticeTicker';
import { TestimonialsSlider } from '@/components/public/TestimonialsSlider';
import { FacebookFeedSection } from '@/components/public/FacebookFeedSection';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [
    settings,
    stats,
    events,
    works,
    albums,
    notices,
    meetings,
    testimonials,
    facebookPosts,
  ] = await Promise.all([
    getSiteSettings(),
    getPublicStats(),
    getEvents(3),
    getWorks(3),
    getGalleryAlbums(3),
    getNotices(5),
    getMeetings(3),
    getTestimonials(),
    getFacebookPosts(3),
  ]);

  return (
    <div>
      {/* 1. Breaking / Pinned Notice Ticker */}
      <NoticeTicker notices={notices} />

      {/* 2. Dynamic Hero Banner */}
      <section className="relative bg-[#1E3A8A] text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage: `url('${settings.hero_image_url || '/images/hero-banner.svg'}')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/90 via-[#1E3A8A]/85 to-[#B91C1C]/65" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/25 text-amber-300 text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full">
              <Sparkles className="w-4 h-4" />
              <span>{settings.address_np}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              {settings.hero_title_np}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed">
              {settings.hero_subtitle_np}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/membership"
                className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg transition-all"
              >
                <span>सदस्यता लिनुहोस्</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/works"
                className="inline-flex items-center gap-2 bg-white text-[#1E3A8A] hover:bg-slate-100 font-bold px-6 py-3.5 rounded-xl shadow-lg transition-all"
              >
                <span>हाम्रा कार्यहरू</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Live Club Statistics Bar */}
      <section className="relative z-10 -mt-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 bg-white rounded-2xl shadow-lg border border-slate-200 p-5 sm:p-6">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-blue-50 text-[#1E3A8A]">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">
                {toNepaliDigits(stats.approvedMembersCount)}+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-500">
                सदस्य संख्या
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-red-50 text-[#B91C1C]">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">
                {toNepaliDigits(stats.completedEventsCount)}+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-500">
                सम्पन्न कार्यक्रम
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">
                {toNepaliDigits(stats.worksCount)}+
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-500">
                सामाजिक कार्यहरू
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-700">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-slate-900">
                वि.सं. {stats.establishedYearBs}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-slate-500">
                स्थापना वर्ष
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. About Club & Mission Summary */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-block text-xs font-extrabold bg-red-50 text-[#B91C1C] border border-red-200 px-3 py-1 rounded-full">
              हाम्रो परिचय र उद्देश्य
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E3A8A]">
              {settings.about_title_np}
            </h2>
            <p className="text-slate-700 leading-relaxed text-base">
              {settings.about_text_np}
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-blue-900 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
              >
                <span>विस्तृत परिचय र विधान पढ्नुहोस्</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/committee"
                className="inline-flex items-center gap-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold px-5 py-2.5 rounded-xl transition-colors"
              >
                <span>कार्यसमिति हेर्नुहोस्</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-extrabold text-[#B91C1C] mb-2">
                हाम्रो लक्ष्य (Mission)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {settings.mission_np}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-base font-extrabold text-[#1E3A8A] mb-2">
                हाम्रो दृष्टिकोण (Vision)
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {settings.vision_np}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Upcoming & Recent Events */}
      <section className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold text-[#B91C1C] uppercase tracking-wider">
                गतिविधि र तालिका
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                कार्यक्रमहरू
              </h2>
            </div>
            <Link
              href="/events"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:underline"
            >
              <span>सबै कार्यक्रम हेर्नुहोस्</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {events.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              हाल कुनै कार्यक्रम उपलब्ध छैन।
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="h-44 bg-gradient-to-br from-[#1E3A8A] to-[#B91C1C] relative">
                    {event.cover_image_url ? (
                      <img
                        src={event.cover_image_url}
                        alt={event.title_np}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-4 text-center text-white font-bold">
                        {event.title_np}
                      </div>
                    )}
                    <span
                      className={`absolute top-3 right-3 text-xs font-extrabold px-3 py-1 rounded-full ${
                        event.status === 'upcoming'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {event.status === 'upcoming' ? 'आगामी' : 'सम्पन्न'}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-extrabold text-slate-900 text-lg mb-2 line-clamp-2">
                      {event.title_np}
                    </h3>
                    <div className="text-xs text-slate-600 space-y-1 mb-3">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                        <span>{event.event_date_bs}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#1E3A8A]" />
                        <span className="line-clamp-1">{event.location_np}</span>
                      </p>
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2 mb-4 flex-1">
                      {event.description_np}
                    </p>
                    <Link
                      href={`/events/${event.slug}`}
                      className="text-sm font-bold text-[#B91C1C] inline-flex items-center gap-1 hover:underline"
                    >
                      <span>थप पढ्नुहोस्</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Our Social Works */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold text-[#B91C1C] uppercase tracking-wider">
              समुदायप्रति उत्तरदायित्व
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              हाम्रा कार्यहरू
            </h2>
          </div>
          <Link
            href="/works"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:underline"
          >
            <span>सबै कार्यहरू हेर्नुहोस्</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {works.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
            हाल कुनै सामाजिक कार्य प्रकाशित गरिएको छैन।
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {works.map((work) => (
              <div
                key={work.id}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col space-y-3"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="bg-blue-50 text-[#1E3A8A] font-bold px-3 py-1 rounded-full">
                    {work.category_np}
                  </span>
                  <span className="text-slate-500">{work.date_bs}</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {work.title_np}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {work.description_np}
                </p>
                {work.impact_stats_np && (
                  <div className="pt-3 border-t border-slate-100 text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    <span>{work.impact_stats_np}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7. Photo Gallery Highlights */}
      <section className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-extrabold text-[#B91C1C] uppercase tracking-wider">
                स्मरणीय क्षणहरू
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                फोटो ग्यालरी
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1E3A8A] hover:underline"
            >
              <span>पूरा ग्यालरी हेर्नुहोस्</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {albums.length === 0 ? (
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              ग्यालरीमा हाल फोटो एल्बम उपलब्ध छैन।
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {albums.map((album) => (
                <Link
                  key={album.id}
                  href="/gallery"
                  className="group rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 hover:shadow-md transition-all"
                >
                  <div className="h-48 relative overflow-hidden">
                    <img
                      src={
                        album.cover_image_url ||
                        album.gallery_photos?.[0]?.image_url ||
                        '/images/hero-banner.svg'
                      }
                      alt={album.title_np}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute bottom-3 right-3 bg-slate-900/80 text-white text-xs font-bold px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                      <Images className="w-3.5 h-3.5" />
                      {album.gallery_photos?.length ?? 0} फोटो
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-xs text-slate-500">{album.event_date_bs}</p>
                    <h3 className="font-bold text-slate-900 mt-1 group-hover:text-[#B91C1C]">
                      {album.title_np}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 8. Latest Notices & Recent Meetings */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Latest Notices */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#B91C1C]" />
                <h2 className="text-xl font-extrabold text-slate-900">
                  ताजा सूचनाहरू
                </h2>
              </div>
              <Link
                href="/notices"
                className="text-xs font-bold text-[#1E3A8A] hover:underline"
              >
                सबै हेर्नुहोस् →
              </Link>
            </div>
            {notices.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                हाल कुनै सूचना उपलब्ध छैन।
              </p>
            ) : (
              <div className="space-y-4">
                {notices.slice(0, 4).map((notice) => (
                  <Link
                    key={notice.id}
                    href="/notices"
                    className="block p-4 rounded-xl bg-slate-50 hover:bg-red-50/40 border border-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="font-bold text-[#B91C1C]">
                        {notice.notice_type_np}
                      </span>
                      <span className="text-slate-500">
                        {notice.published_date_bs}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {notice.title_np}
                    </h3>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Meetings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#1E3A8A]" />
                <h2 className="text-xl font-extrabold text-slate-900">
                  बैठक तथा निर्णयहरू
                </h2>
              </div>
              <Link
                href="/meetings"
                className="text-xs font-bold text-[#1E3A8A] hover:underline"
              >
                सबै हेर्नुहोस् →
              </Link>
            </div>
            {meetings.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">
                हाल कुनै बैठक विवरण उपलब्ध छैन।
              </p>
            ) : (
              <div className="space-y-4">
                {meetings.map((meeting) => (
                  <Link
                    key={meeting.id}
                    href="/meetings"
                    className="block p-4 rounded-xl bg-slate-50 hover:bg-blue-50/40 border border-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs mb-1">
                      <span className="font-bold text-[#1E3A8A]">
                        {meeting.meeting_no_np}
                      </span>
                      <span className="text-slate-500">
                        {meeting.meeting_date_bs}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                      {meeting.title_np}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                      {meeting.decisions_np}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 9. Testimonials Slider */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-extrabold text-[#B91C1C] uppercase tracking-wider">
            अभिभावक तथा समुदायको विश्वास
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            शुभकामना तथा विचारहरू
          </h2>
        </div>
        <TestimonialsSlider testimonials={testimonials} />
      </section>

      {/* 10. Facebook Page & Updates */}
      <FacebookFeedSection
        facebookPageUrl={settings.facebook_page_url}
        posts={facebookPosts}
      />
    </div>
  );
}
