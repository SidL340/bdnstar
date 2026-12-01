import Link from 'next/link';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { FacebookIcon } from '@/components/shared/FacebookIcon';
import type { SiteSettings } from '@/types/database';

interface PublicFooterProps {
  settings: SiteSettings;
}

export function PublicFooter({ settings }: PublicFooterProps) {
  return (
    <footer className="bg-[#0F172A] text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Club Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={settings.logo_url || '/images/club-logo.svg'}
                alt={settings.club_name_np}
                className="w-11 h-11 rounded-full bg-white p-0.5"
              />
              <div>
                <h3 className="text-lg font-bold text-white">
                  {settings.club_name_np}
                </h3>
                <p className="text-xs text-amber-300">{settings.address_np}</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              {settings.tagline_np}
            </p>
            {settings.facebook_page_url && (
              <a
                href={settings.facebook_page_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white bg-[#1E3A8A] hover:bg-blue-800 px-3.5 py-2 rounded-lg transition-colors"
              >
                <FacebookIcon className="w-4 h-4" />
                <span>फेसबुकमा जोडिनुहोस्</span>
              </a>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 border-b border-slate-700 pb-2">
              मुख्य लिंकहरू
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  हाम्रो बारेमा र विधान
                </Link>
              </li>
              <li>
                <Link href="/committee" className="hover:text-white transition-colors">
                  कार्यसमिति र पूर्व सदस्यहरू
                </Link>
              </li>
              <li>
                <Link href="/events" className="hover:text-white transition-colors">
                  कार्यक्रमहरू
                </Link>
              </li>
              <li>
                <Link href="/works" className="hover:text-white transition-colors">
                  हाम्रा सामाजिक कार्यहरू
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-white transition-colors">
                  फोटो ग्यालरी
                </Link>
              </li>
            </ul>
          </div>

          {/* Member & Notices */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 border-b border-slate-700 pb-2">
              सूचना तथा सदस्य सेवा
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/notices" className="hover:text-white transition-colors">
                  ताजा सूचना तथा विज्ञप्ति
                </Link>
              </li>
              <li>
                <Link href="/meetings" className="hover:text-white transition-colors">
                  बैठक तथा निर्णयहरू
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-white transition-colors">
                  अनलाइन सदस्यता दर्ता
                </Link>
              </li>
              <li>
                <Link
                  href="/member/login"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-medium"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>सदस्य पोर्टल लगइन</span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  सम्पर्क तथा सुझाव
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-white font-bold text-base mb-4 border-b border-slate-700 pb-2">
              सम्पर्क ठेगाना
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#B91C1C] shrink-0 mt-1" />
                <span>
                  {settings.address_np}
                  <br />
                  <span className="text-slate-400 text-xs">
                    {settings.district_np}
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#B91C1C] shrink-0" />
                <span className="break-all">{settings.email}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800 bg-slate-950/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>{settings.footer_text_np}</p>
          <p>वृन्दावन नगरपालिका वडा नं. १, रौतहट, नेपाल</p>
        </div>
      </div>
    </footer>
  );
}
