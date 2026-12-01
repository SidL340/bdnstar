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
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { TestimonialItem } from '@/types/database';

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [personName, setPersonName] = useState('');
  const [designationOrg, setDesignationOrg] = useState('');
  const [message, setMessage] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [isApproved, setIsApproved] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<TestimonialItem>('testimonials'));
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
    setPersonName('');
    setDesignationOrg('');
    setMessage('');
    setPhotoUrl('');
    setIsApproved(true);
    setDisplayOrder(items.length + 1);
  };

  const handleEdit = (item: TestimonialItem) => {
    setEditingId(item.id);
    setPersonName(item.person_name_np);
    setDesignationOrg(item.designation_org_np);
    setMessage(item.message_np);
    setPhotoUrl(item.photo_url);
    setIsApproved(item.is_approved);
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      person_name_np: personName,
      designation_org_np: designationOrg,
      message_np: message,
      photo_url: photoUrl,
      is_approved: isApproved,
      display_order: Number(displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminUpdate('testimonials', { id: editingId, ...payload });
        setSuccess('शुभकामना सन्देश अद्यावधिक गरियो।');
      } else {
        await adminCreate('testimonials', payload);
        setSuccess('नयाँ शुभकामना सन्देश थपियो।');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSaving(false);
    }
  };

  const toggleApprove = async (item: TestimonialItem) => {
    try {
      await adminUpdate('testimonials', {
        id: item.id,
        is_approved: !item.is_approved,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'अवस्था परिवर्तन असफल।');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो सन्देश मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('testimonials', id);
      setSuccess('सन्देश मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          शुभकामना तथा विचार व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          समुदाय, सल्लाहकार र अतिथिहरूका शुभकामना सन्देश थप्नुहोस् वा स्वीकृत
          गर्नुहोस्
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
            {editingId ? 'सन्देश सम्पादन' : 'नयाँ शुभकामना थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              व्यक्तिको नाम <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              पद र संस्था <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={designationOrg}
              onChange={(e) => setDesignationOrg(e.target.value)}
              placeholder="उदाहरण: वडा अध्यक्ष, वृन्दावन–१"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              शुभकामना / विचार <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              फोटो
            </label>
            <AdminFileUpload
              bucket="general"
              folder="testimonials"
              label="फोटो अपलोड"
              currentUrl={photoUrl}
              onUploaded={setPhotoUrl}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isApproved}
                onChange={(e) => setIsApproved(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>स्वीकृत (वेबसाइटमा देखाउनुहोस्)</span>
            </label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-16 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>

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
              कुनै शुभकामना सन्देश भेटिएन।
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-slate-900">
                      {item.person_name_np}
                    </h4>
                    <button
                      type="button"
                      onClick={() => toggleApprove(item)}
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        item.is_approved
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.is_approved ? 'स्वीकृत' : 'अस्वीकृत'}
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-[#1E3A8A]">
                    {item.designation_org_np}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    &ldquo;{item.message_np}&rdquo;
                  </p>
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
