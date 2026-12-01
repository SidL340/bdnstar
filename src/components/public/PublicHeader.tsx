'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ChevronDown,
  LogIn,
  MapPin,
  Menu,
  Phone,
  Mail,
  X,
} from 'lucide-react';
import type { SiteSettings } from '@/types/database';

interface PublicHeaderProps {
  settings: SiteSettings;
}

const NAV_ITEMS = [
  { href: '/', label: 'गृहपृष्ठ' },
  { href: '/about', label: 'हाम्रो बारेमा र विधान' },
  { href: '/committee', label: 'कार्यसमिति' },
  {
    href: '/events',
    label: 'कार्यक्रम र कार्यहरू',
    children: [
      { href: '/events', label: 'कार्यक्रमहरू' },
      { href: '/works', label: 'हाम्रा सामाजिक कार्यहरू' },
    ],
  },
  { href: '/gallery', label: 'ग्यालरी' },
  {
    href: '/notices',
    label: 'सूचना र बैठक',
    children: [
      { href: '/notices', label: 'सूचना तथा अपडेट' },
      { href: '/meetings', label: 'बैठक तथा निर्णयहरू' },
    ],
  },
  { href: '/membership', label: 'सदस्यता दर्ता' },
  { href: '/contact', label: 'सम्पर्क' },
];

export function PublicHeader({ settings }: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm border-b border-slate-200">
      {/* Top Info Bar */}
      <div className="bg-[#1E3A8A] text-white text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-100">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{settings.address_np}</span>
            </span>
            {settings.phone && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-100">
                <Phone className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{settings.phone}</span>
              </span>
            )}
            {settings.email && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-100">
                <Mail className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>{settings.email}</span>
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {settings.facebook_page_url && (
              <a
                href={settings.facebook_page_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-200 hover:text-white transition-colors font-medium"
              >
                आधिकारिक फेसबुक पेज
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src={settings.logo_url || '/images/club-logo.svg'}
              alt={settings.club_name_np}
              className="w-12 h-12 rounded-full object-cover border-2 border-[#B91C1C]/20 shadow-sm group-hover:scale-105 transition-transform"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg sm:text-xl font-extrabold text-[#1E3A8A] tracking-tight leading-tight">
                  {settings.club_name_np}
                </span>
                <span className="hidden sm:inline-block text-[11px] font-semibold bg-red-50 text-[#B91C1C] border border-red-200 px-2 py-0.5 rounded-full">
                  वृन्दावन–१, रौतहट
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block line-clamp-1">
                {settings.tagline_np}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {NAV_ITEMS.map((item) =>
              item.children ? (
                <div key={item.href} className="relative group">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      item.children.some((c) => isActive(c.href))
                        ? 'text-[#B91C1C] bg-red-50'
                        : 'text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </Link>
                  <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all absolute left-0 top-full pt-1 w-56 z-50">
                    <div className="bg-white rounded-xl shadow-lg border border-slate-200 py-1.5">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={`block px-4 py-2.5 text-sm font-medium transition-colors ${
                            isActive(child.href)
                              ? 'text-[#B91C1C] bg-red-50'
                              : 'text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-50'
                          }`}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive(item.href)
                      ? 'text-[#B91C1C] bg-red-50'
                      : 'text-slate-700 hover:text-[#1E3A8A] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/member/login"
              className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>सदस्य लगइन</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="मेनु खोल्नुहोस्"
              className="xl:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1.5">
          {NAV_ITEMS.map((item) => (
            <div key={item.href} className="space-y-1">
              <Link
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3.5 py-2.5 rounded-lg text-sm font-semibold ${
                  isActive(item.href)
                    ? 'bg-red-50 text-[#B91C1C]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </Link>
              {item.children && (
                <div className="pl-5 space-y-1">
                  {item.children.map((child) => (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block px-3 py-2 rounded-lg text-sm ${
                        isActive(child.href)
                          ? 'text-[#B91C1C] font-semibold bg-red-50/70'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      • {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </header>
  );
}
