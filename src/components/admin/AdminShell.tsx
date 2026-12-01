'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BookOpen,
  Calendar,
  ClipboardList,
  FileText,
  HeartHandshake,
  IdCard,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
  UserCheck,
  ExternalLink,
  X,
} from 'lucide-react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { FacebookIcon } from '@/components/shared/FacebookIcon';

const ADMIN_NAV = [
  { href: '/admin', label: 'ड्यासबोर्ड', icon: LayoutDashboard },
  { href: '/admin/settings', label: 'वेबसाइट सेटिङ', icon: Settings },
  {
    href: '/admin/membership-types',
    label: 'सदस्यताका प्रकार',
    icon: IdCard,
  },
  { href: '/admin/members', label: 'सदस्य व्यवस्थापन', icon: UserCheck },
  {
    href: '/admin/committee',
    label: 'कार्यसमिति र पूर्व सदस्यहरू',
    icon: Users,
  },
  { href: '/admin/events', label: 'कार्यक्रमहरू', icon: Calendar },
  { href: '/admin/works', label: 'हाम्रा कार्यहरू', icon: HeartHandshake },
  { href: '/admin/gallery', label: 'फोटो ग्यालरी', icon: Images },
  { href: '/admin/notices', label: 'सूचना तथा अपडेट', icon: FileText },
  {
    href: '/admin/meetings',
    label: 'बैठक तथा निर्णयहरू',
    icon: ClipboardList,
  },
  {
    href: '/admin/testimonials',
    label: 'शुभकामना तथा विचारहरू',
    icon: MessageSquareQuote,
  },
  { href: '/admin/bidhan', label: 'क्लबको विधान', icon: BookOpen },
  {
    href: '/admin/facebook',
    label: 'फेसबुक पेज व्यवस्थापन',
    icon: FacebookIcon,
  },
  {
    href: '/admin/queries',
    label: 'सम्पर्क जिज्ञासा र इमेल',
    icon: Mail,
  },
];

interface AdminShellProps {
  adminEmail?: string;
  children: React.ReactNode;
}

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Do not wrap the login page in the dashboard chrome
  if (pathname === '/admin/login' || pathname === '/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore if env vars missing
    }
    router.push('/admin/login');
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin' || pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0F172A] text-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 print:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <img
              src="/images/club-logo.svg"
              alt="ब्राइट स्टार युवा क्लब"
              className="w-10 h-10 rounded-full bg-white p-0.5"
            />
            <div>
              <h2 className="font-extrabold text-white text-sm leading-tight">
                ब्राइट स्टार युवा क्लब
              </h2>
              <p className="text-[11px] text-amber-300 font-semibold">
                व्यवस्थापक प्यानल (Admin)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#B91C1C] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {adminEmail && (
            <p className="text-xs text-slate-400 truncate px-1">
              प्रयोगकर्ता: {adminEmail}
            </p>
          )}
          <a
            href={process.env.NEXT_PUBLIC_SITE_URL || '/'}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>सार्वजनिक वेबसाइट हेर्नुहोस्</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full inline-flex items-center justify-center gap-2 bg-red-900/50 hover:bg-[#B91C1C] text-red-100 text-xs font-bold py-2.5 rounded-xl transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>लगआउट गर्नुहोस्</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="मेनु खोल्नुहोस्"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-base sm:text-lg font-extrabold text-[#1E3A8A]">
              ब्राइट स्टार युवा क्लब — व्यवस्थापन प्रणाली
            </h1>
          </div>
          <span className="hidden sm:inline-block text-xs font-bold bg-blue-50 text-[#1E3A8A] px-3 py-1 rounded-full">
            वृन्दावन–१, रौतहट
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
