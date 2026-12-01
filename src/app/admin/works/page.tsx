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
import { WORK_CATEGORIES } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { WorkCategory, WorkItem } from '@/types/database';

export default function AdminWorksPage() {
  const [items, setItems] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<WorkCategory>('शिक्षा');
  const [dateBs, setDateBs] = useState('');
  const [impactStats, setImpactStats] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<WorkItem>('works'));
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
    setCategory('शिक्षा');
    setDateBs('');
    setImpactStats('');
    setDescription('');
    setImageUrl('');
    setIsPublished(true);
  };

  const handleEdit = (item: WorkItem) => {
    setEditingId(item.id);
    setTitle(item.title_np);
    setCategory(item.category_np);
    setDateBs(item.date_bs);
    setImpactStats(item.impact_stats_np);
    setDescription(item.description_np);
    setImageUrl(item.image_url);
    setIsPublished(item.is_published);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      title_np: title,
      category_np: category,
      date_bs: dateBs,
      impact_stats_np: impactStats,
      description_np: description,
      image_url: imageUrl,
      is_published: isPublished,
    };

    try {
      if (editingId) {
        await adminUpdate('works', { id: editingId, ...payload });
        setSuccess('सामाजिक कार्य अद्यावधिक गरियो।');
      } else {
        await adminCreate('works', payload);
        setSuccess('नयाँ सामाजिक कार्य थपियो।');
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
    if (!confirm('के तपाईं यो कार्य अभिलेख मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('works', id);
      setSuccess('सामाजिक कार्य मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          हाम्रा सामाजिक कार्यहरू व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          शिक्षा, स्वास्थ्य, खेलकुद, सरसफाइ तथा सामाजिक सेवाका कार्य र प्रभाव
          विवरण व्यवस्थापन गर्नुहोस्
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
            {editingId ? 'कार्य सम्पादन' : 'नयाँ कार्य थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              कार्यको शीर्षक <span className="text-red-600">*</span>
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
                क्षेत्र / श्रेणी
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as WorkCategory)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {WORK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                मिति (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={dateBs}
                onChange={(e) => setDateBs(e.target.value)}
                placeholder="२०८२ फाल्गुन १५"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              प्रभाव तथ्याङ्क (उदाहरण: ३२० विद्यार्थी लाभान्वित)
            </label>
            <input
              type="text"
              value={impactStats}
              onChange={(e) => setImpactStats(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              विवरण <span className="text-red-600">*</span>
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
              तस्बिर
            </label>
            <AdminFileUpload
              bucket="general"
              folder="works"
              label="तस्बिर अपलोड"
              currentUrl={imageUrl}
              onUploaded={setImageUrl}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>प्रकाशित गर्नुहोस्</span>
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
              कुनै सामाजिक कार्य भेटिएन।
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-blue-50 text-[#1E3A8A] font-bold px-2.5 py-0.5 rounded-full">
                      {item.category_np}
                    </span>
                    <span className="text-slate-500">{item.date_bs}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{item.title_np}</h4>
                  {item.impact_stats_np && (
                    <p className="text-xs font-bold text-emerald-700">
                      {item.impact_stats_np}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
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
