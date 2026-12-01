import { Mail, MapPin, Phone } from 'lucide-react';
import { FacebookIcon } from '@/components/shared/FacebookIcon';
import { getSiteSettings } from '@/lib/data';
import { ContactForm } from '@/components/public/ContactForm';

export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-block text-xs font-extrabold bg-red-50 text-[#B91C1C] border border-red-200 px-3 py-1 rounded-full">
          सम्पर्क तथा समन्वय
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          सम्पर्क गर्नुहोस्
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          कुनै जिज्ञासा, सुझाव, सहकार्य वा सदस्यता सम्बन्धी जानकारीका लागि
          सम्पर्क गर्नुहोस्
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Details & Map */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-xl font-extrabold text-[#1E3A8A]">
              कार्यालय ठेगाना र विवरण
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-red-50 text-[#B91C1C] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">ठेगाना</p>
                  <p className="text-slate-600">{settings.address_np}</p>
                  <p className="text-xs text-slate-500">{settings.district_np}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-blue-50 text-[#1E3A8A] shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">फोन नम्बर</p>
                  <p className="text-slate-600">{settings.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">इमेल</p>
                  <p className="text-slate-600 break-all">{settings.email}</p>
                </div>
              </div>

              {settings.facebook_page_url && (
                <div className="flex items-start gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-100 text-[#1877F2] shrink-0">
                    <FacebookIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">फेसबुक पेज</p>
                    <a
                      href={settings.facebook_page_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1877F2] hover:underline font-semibold"
                    >
                      आधिकारिक फेसबुक पेज खोल्नुहोस् →
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {settings.map_embed_url && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              <iframe
                title="क्लबको स्थान नक्सा"
                src={settings.map_embed_url}
                width="100%"
                height="280"
                className="border-0 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
