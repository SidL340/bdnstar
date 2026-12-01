'use client';

import { useEffect, useState, FormEvent } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Save } from 'lucide-react';
import { adminFetch, adminUpdate } from '@/lib/admin-api';
import { DEFAULT_SITE_SETTINGS } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { SiteSettings } from '@/types/database';

export default function AdminSettingsPage() {
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    adminFetch<SiteSettings>('site_settings')
      .then((rows) => {
        if (rows[0]) {
          setForm({ ...DEFAULT_SITE_SETTINGS, ...rows[0] });
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : 'सेटिङ लोड गर्न सकिएन।')
      )
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await adminUpdate<SiteSettings>('site_settings', {
        ...form,
        id: 1,
        updated_at: new Date().toISOString(),
      });
      setSuccess('वेबसाइट सेटिङ सफलतापूर्वक सुरक्षित गरियो।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सेटिङ सुरक्षित गर्न सकिएन।');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-600 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>सेटिङ लोड हुँदैछ...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          वेबसाइट सेटिङ व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          क्लबको नाम, लोगो, ठेगाना, हिरो ब्यानर, परिचय तथा फुटर विवरण यहाँबाट
          नियन्त्रण गर्नुहोस्
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-[#B91C1C] px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              क्लबको नाम
            </label>
            <input
              type="text"
              required
              value={form.club_name_np}
              onChange={(e) => setForm({ ...form, club_name_np: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              नारा (Tagline)
            </label>
            <input
              type="text"
              value={form.tagline_np}
              onChange={(e) => setForm({ ...form, tagline_np: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              ठेगाना
            </label>
            <input
              type="text"
              value={form.address_np}
              onChange={(e) => setForm({ ...form, address_np: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              वडा नं.
            </label>
            <input
              type="text"
              value={form.ward_no_np}
              onChange={(e) => setForm({ ...form, ward_no_np: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              जिल्ला र प्रदेश
            </label>
            <input
              type="text"
              value={form.district_np}
              onChange={(e) => setForm({ ...form, district_np: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              सम्पर्क फोन
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              इमेल ठेगाना
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              फेसबुक पेज URL
            </label>
            <input
              type="url"
              value={form.facebook_page_url}
              onChange={(e) =>
                setForm({ ...form, facebook_page_url: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              क्लब लोगो
            </label>
            <AdminFileUpload
              bucket="general"
              folder="logo"
              label="लोगो अपलोड गर्नुहोस्"
              currentUrl={form.logo_url}
              onUploaded={(url) => setForm({ ...form, logo_url: url })}
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              हिरो ब्यानर तस्बिर
            </label>
            <AdminFileUpload
              bucket="general"
              folder="hero"
              label="ब्यानर फोटो अपलोड गर्नुहोस्"
              currentUrl={form.hero_image_url}
              onUploaded={(url) => setForm({ ...form, hero_image_url: url })}
            />
          </div>
        </div>

        <div className="space-y-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              हिरो शीर्षक (Hero Title)
            </label>
            <input
              type="text"
              value={form.hero_title_np}
              onChange={(e) =>
                setForm({ ...form, hero_title_np: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              हिरो उप-शीर्षक (Hero Subtitle)
            </label>
            <textarea
              rows={2}
              value={form.hero_subtitle_np}
              onChange={(e) =>
                setForm({ ...form, hero_subtitle_np: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              हाम्रो बारेमा शीर्षक
            </label>
            <input
              type="text"
              value={form.about_title_np}
              onChange={(e) =>
                setForm({ ...form, about_title_np: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              हाम्रो बारेमा विस्तृत विवरण
            </label>
            <textarea
              rows={4}
              value={form.about_text_np}
              onChange={(e) =>
                setForm({ ...form, about_text_np: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                हाम्रो लक्ष्य (Mission)
              </label>
              <textarea
                rows={3}
                value={form.mission_np}
                onChange={(e) => setForm({ ...form, mission_np: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                हाम्रो दृष्टिकोण (Vision)
              </label>
              <textarea
                rows={3}
                value={form.vision_np}
                onChange={(e) => setForm({ ...form, vision_np: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              Google Map Embed URL
            </label>
            <input
              type="text"
              value={form.map_embed_url}
              onChange={(e) =>
                setForm({ ...form, map_embed_url: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1.5">
              फुटर कपीराइट पाठ
            </label>
            <input
              type="text"
              value={form.footer_text_np}
              onChange={(e) =>
                setForm({ ...form, footer_text_np: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#1E3A8A] hover:bg-blue-900 disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl shadow-sm"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>सुरक्षित हुँदैछ...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>सेटिङ सुरक्षित गर्नुहोस्</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
