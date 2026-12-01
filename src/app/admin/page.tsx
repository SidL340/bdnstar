import Link from 'next/link';
import {
  Calendar,
  FileText,
  Mail,
  Settings,
  UserCheck,
  UserPlus,
  BookOpen,
  Images,
  ArrowRight,
} from 'lucide-react';
import { FacebookIcon } from '@/components/shared/FacebookIcon';
import {
  createAdminSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { toNepaliDigits } from '@/lib/nepali';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  let stats = {
    approvedMembers: 0,
    pendingMembers: 0,
    upcomingEvents: 0,
    publishedNotices: 0,
    unreadQueries: 0,
  };

  if (isServiceRoleConfigured()) {
    const admin = createAdminSupabaseClient();
    const [approvedRes, pendingRes, eventsRes, noticesRes, queriesRes] =
      await Promise.all([
        admin
          .from('members')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'approved'),
        admin
          .from('members')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'pending'),
        admin
          .from('events')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'upcoming'),
        admin
          .from('notices')
          .select('id', { count: 'exact', head: true })
          .eq('is_published', true),
        admin
          .from('contact_queries')
          .select('id', { count: 'exact', head: true })
          .eq('is_read', false),
      ]);

    stats = {
      approvedMembers: approvedRes.count ?? 0,
      pendingMembers: pendingRes.count ?? 0,
      upcomingEvents: eventsRes.count ?? 0,
      publishedNotices: noticesRes.count ?? 0,
      unreadQueries: queriesRes.count ?? 0,
    };
  }

  const cards = [
    {
      label: 'स्वीकृत सदस्यहरू',
      value: toNepaliDigits(stats.approvedMembers),
      icon: UserCheck,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      href: '/admin/members',
    },
    {
      label: 'नयाँ सदस्यता आवेदन',
      value: toNepaliDigits(stats.pendingMembers),
      icon: UserPlus,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      href: '/admin/members',
    },
    {
      label: 'आगामी कार्यक्रमहरू',
      value: toNepaliDigits(stats.upcomingEvents),
      icon: Calendar,
      color: 'bg-blue-50 text-[#1E3A8A] border-blue-200',
      href: '/admin/events',
    },
    {
      label: 'प्रकाशित सूचनाहरू',
      value: toNepaliDigits(stats.publishedNotices),
      icon: FileText,
      color: 'bg-purple-50 text-purple-700 border-purple-200',
      href: '/admin/notices',
    },
    {
      label: 'नपढिएका जिज्ञासाहरू',
      value: toNepaliDigits(stats.unreadQueries),
      icon: Mail,
      color: 'bg-red-50 text-[#B91C1C] border-red-200',
      href: '/admin/queries',
    },
  ];

  const shortcuts = [
    {
      href: '/admin/members',
      title: 'सदस्य आवेदन स्वीकृत गर्नुहोस्',
      desc: 'नयाँ आवेदन समीक्षा गरी परिचयपत्र नं. जारी गर्नुहोस्',
      icon: UserCheck,
    },
    {
      href: '/admin/settings',
      title: 'वेबसाइट सेटिङ अद्यावधिक',
      desc: 'क्लबको लोगो, ठेगाना, हिरो ब्यानर र विवरण सम्पादन',
      icon: Settings,
    },
    {
      href: '/admin/notices',
      title: 'नयाँ सूचना प्रकाशित गर्नुहोस्',
      desc: 'जरुरी सूचना, प्रेस विज्ञप्ति र PDF संलग्न गर्नुहोस्',
      icon: FileText,
    },
    {
      href: '/admin/gallery',
      title: 'फोटो ग्यालरी व्यवस्थापन',
      desc: 'नयाँ एल्बम सिर्जना र बहु-फोटो अपलोड गर्नुहोस्',
      icon: Images,
    },
    {
      href: '/admin/bidhan',
      title: 'क्लबको विधान व्यवस्थापन',
      desc: 'आधिकारिक विधान PDF तथा परिच्छेदहरू अद्यावधिक गर्नुहोस्',
      icon: BookOpen,
    },
    {
      href: '/admin/facebook',
      title: 'फेसबुक पेज र पोस्टहरू',
      desc: 'फेसबुक पेज लिंक र पोस्ट कार्डहरू व्यवस्थापन गर्नुहोस्',
      icon: FacebookIcon,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          ड्यासबोर्ड सिंहावलोकन
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          ब्राइट स्टार युवा क्लबको सम्पूर्ण वेब पोर्टल तथा सदस्यता गतिविधिको
          संक्षिप्त विवरण
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-xl border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-3xl font-extrabold text-slate-900">
                  {card.value}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-700">{card.label}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Action Shortcuts */}
      <div className="space-y-4">
        <h3 className="text-lg font-extrabold text-[#1E3A8A]">
          द्रुत कार्यहरू (Quick Actions)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-[#1E3A8A] transition-colors flex items-start gap-4 group"
              >
                <div className="p-3 rounded-xl bg-slate-100 text-[#1E3A8A] group-hover:bg-[#1E3A8A] group-hover:text-white transition-colors shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-2">
                    <span className="truncate">{item.title}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#B91C1C] shrink-0" />
                  </h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
