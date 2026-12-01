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
import type { MembershipType } from '@/types/database';

export default function AdminMembershipTypesPage() {
  const [items, setItems] = useState<MembershipType[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [fee, setFee] = useState('');
  const [duration, setDuration] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await adminFetch<MembershipType>('membership_types');
      setItems(data);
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
    setFee('');
    setDuration('');
    setBenefitsText('');
    setIsActive(true);
    setDisplayOrder(items.length + 1);
  };

  const handleEdit = (item: MembershipType) => {
    setEditingId(item.id);
    setTitle(item.title_np);
    setFee(item.fee_amount_np);
    setDuration(item.duration_np);
    setBenefitsText(
      Array.isArray(item.benefits_np) ? item.benefits_np.join('\n') : ''
    );
    setIsActive(item.is_active);
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);

    const benefitsArray = benefitsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      title_np: title,
      fee_amount_np: fee,
      duration_np: duration,
      benefits_np: benefitsArray,
      is_active: isActive,
      display_order: Number(displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminUpdate('membership_types', { id: editingId, ...payload });
        setSuccess('सदस्यता प्रकार अद्यावधिक गरियो।');
      } else {
        await adminCreate('membership_types', payload);
        setSuccess('नयाँ सदस्यता प्रकार थपियो।');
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
    if (!confirm('के तपाईं यो सदस्यता प्रकार हटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('membership_types', id);
      setSuccess('सदस्यता प्रकार मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          सदस्यताका प्रकार व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          साधारण, आजीवन, संस्थापक वा मानार्थ सदस्यता शुल्क, अवधि र सुविधाहरू
          व्यवस्थापन गर्नुहोस्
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
            {editingId ? 'सदस्यता प्रकार सम्पादन' : 'नयाँ सदस्यता प्रकार थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              प्रकारको नाम <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="उदाहरण: साधारण सदस्य"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                शुल्क रकम <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                placeholder="रु. ५००"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                अवधि <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="१ वर्ष / आजीवन"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">
              सुविधाहरू (हरेक लाइनमा एक सुविधा)
            </label>
            <textarea
              rows={4}
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              placeholder="डिजिटल परिचयपत्र&#10;साधारण सभामा मताधिकार"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>सक्रिय (वेबसाइटमा देखाउनुहोस्)</span>
            </label>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600">क्रम:</span>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-16 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold py-2.5 rounded-xl text-sm"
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
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-700"
              >
                रद्द
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              लोड हुँदैछ...
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
              कुनै सदस्यता प्रकार भेटिएन।
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-[#1E3A8A] text-lg">
                      {item.title_np}
                    </h4>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        item.is_active
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.is_active ? 'सक्रिय' : 'निष्क्रिय'}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#B91C1C]">
                    {item.fee_amount_np} • {item.duration_np}
                  </p>
                  <ul className="text-xs text-slate-600 list-disc pl-4 space-y-0.5">
                    {(Array.isArray(item.benefits_np)
                      ? item.benefits_np
                      : []
                    ).map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                    title="सम्पादन"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-2 rounded-lg bg-red-50 text-[#B91C1C] hover:bg-red-100"
                    title="मेटाउनुहोस्"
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
