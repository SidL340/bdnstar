'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  adminCreate,
  adminDelete,
  adminFetch,
  adminUpdate,
} from '@/lib/admin-api';
import { slugifyNepali } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { EventItem, EventStatus } from '@/types/database';

export default function AdminEventsPage() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('वृन्दावन–१, रौतहट');
  const [status, setStatus] = useState<EventStatus>('upcoming');
  const [isFeatured, setIsFeatured] = useState(false);
  const [coverUrl, setCoverUrl] = useState('');
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<EventItem>('events'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'डाटा लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setEventDate('');
    setLocation('वृन्दावन–१, रौतहट');
    setStatus('upcoming');
    setIsFeatured(false);
    setCoverUrl('');
    setDescription('');
  };

  const handleEdit = (ev: EventItem) => {
    setEditingId(ev.id);
    setTitle(ev.title_np);
    setSlug(ev.slug);
    setEventDate(ev.event_date_bs);
    setLocation(ev.location_np);
    setStatus(ev.status);
    setIsFeatured(ev.is_featured);
    setCoverUrl(ev.cover_image_url);
    setDescription(ev.description_np);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      title_np: title,
      slug: slug.trim() || slugifyNepali(title),
      event_date_bs: eventDate,
      location_np: location,
      status,
      is_featured: isFeatured,
      cover_image_url: coverUrl,
      description_np: description,
    };

    try {
      if (editingId) {
        await adminUpdate('events', { id: editingId, ...payload });
        setSuccess('कार्यक्रम अद्यावधिक गरियो।');
      } else {
        await adminCreate('events', payload);
        setSuccess('नयाँ कार्यक्रम थपियो।');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो कार्यक्रम मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('events', id);
      setSuccess('कार्यक्रम मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          कार्यक्रम व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          आगामी तथा सम्पन्न कार्यक्रमहरू थप्नुहोस्, सम्पादन वा फिचर गर्नुहोस्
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-[#1E3A8A]">
            {editingId ? 'कार्यक्रम सम्पादन' : 'नयाँ कार्यक्रम थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              कार्यक्रमको शीर्षक <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                मिति (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                placeholder="२०८३ असोज १५"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                अवस्था
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="upcoming">आगामी</option>
                <option value="completed">सम्पन्न</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              स्थान <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              URL स्लग (अंग्रेजीमा, खाली छोडे स्वचालित बन्छ)
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="brindaban-cup-2083"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              विस्तृत विवरण <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              कभर तस्बिर
            </label>
            <AdminFileUpload
              bucket="general"
              folder="events"
              label="कभर फोटो अपलोड"
              currentUrl={coverUrl}
              onUploaded={setCoverUrl}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>गृहपृष्ठमा प्राथमिकता (Featured)</span>
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E3A8A] text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{editingId ? 'अद्यावधिक गर्नुहोस्' : 'थप्नुहोस्'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
              >
                रद्द
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              लोड हुँदैछ...
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              कुनै कार्यक्रम भेटिएन।
            </div>
          ) : (
            items.map((ev) => (
              <div
                key={ev.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        ev.status === 'upcoming'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {ev.status === 'upcoming' ? 'आगामी' : 'सम्पन्न'}
                    </span>
                    {ev.is_featured && (
                      <span className="text-xs font-bold bg-red-50 text-[#B91C1C] px-2 py-0.5 rounded-full">
                        प्रमुख
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      {ev.event_date_bs}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900">{ev.title_np}</h4>
                  <p className="text-xs text-slate-500">{ev.location_np}</p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(ev)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ev.id)}
                    className="p-2 rounded-lg bg-red-50 text-[#B91C1C] hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
