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
import { DESIGNATION_OPTIONS } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { CommitteeCategory, CommitteeMember } from '@/types/database';

export default function AdminCommitteePage() {
  const [items, setItems] = useState<CommitteeMember[]>([]);
  const [filterCat, setFilterCat] = useState<CommitteeCategory>('current');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('सदस्य');
  const [tenure, setTenure] = useState('२०८१–२०८३');
  const [category, setCategory] = useState<CommitteeCategory>('current');
  const [phone, setPhone] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [bio, setBio] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await adminFetch<CommitteeMember>('committee_members');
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
    setFullName('');
    setDesignation('सदस्य');
    setTenure('२०८१–२०८३');
    setCategory(filterCat);
    setPhone('');
    setPhotoUrl('');
    setBio('');
    setDisplayOrder(items.length + 1);
  };

  const handleEdit = (item: CommitteeMember) => {
    setEditingId(item.id);
    setFullName(item.full_name_np);
    setDesignation(item.designation_np);
    setTenure(item.tenure_bs);
    setCategory(item.category);
    setPhone(item.phone);
    setPhotoUrl(item.photo_url);
    setBio(item.bio_np);
    setDisplayOrder(item.display_order);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      full_name_np: fullName,
      designation_np: designation,
      tenure_bs: tenure,
      category,
      phone,
      photo_url: photoUrl,
      bio_np: bio,
      display_order: Number(displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminUpdate('committee_members', { id: editingId, ...payload });
        setSuccess('पदाधिकारी विवरण अद्यावधिक गरियो।');
      } else {
        await adminCreate('committee_members', payload);
        setSuccess('नयाँ पदाधिकारी थपियो।');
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
    if (!confirm('के तपाईं यो पदाधिकारी अभिलेख हटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('committee_members', id);
      setSuccess('पदाधिकारी मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  const visibleItems = items.filter((i) => i.category === filterCat);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          कार्यसमिति र पूर्व सदस्य व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          वर्तमान कार्यकारी समिति तथा पूर्व पदाधिकारीहरूको नामावली व्यवस्थापन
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

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setFilterCat('current')}
          className={`px-4 py-2 rounded-xl text-sm font-bold ${
            filterCat === 'current'
              ? 'bg-[#1E3A8A] text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          वर्तमान कार्यसमिति
        </button>
        <button
          type="button"
          onClick={() => setFilterCat('previous')}
          className={`px-4 py-2 rounded-xl text-sm font-bold ${
            filterCat === 'previous'
              ? 'bg-[#B91C1C] text-white'
              : 'bg-white border border-slate-200 text-slate-700'
          }`}
        >
          पूर्व पदाधिकारी / पूर्व सदस्यहरू
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-[#1E3A8A]">
            {editingId ? 'पदाधिकारी सम्पादन' : 'नयाँ पदाधिकारी थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              पूरा नाम <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                पद
              </label>
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {DESIGNATION_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                श्रेणी
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as CommitteeCategory)
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="current">वर्तमान कार्यसमिति</option>
                <option value="previous">पूर्व पदाधिकारी</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                कार्यकाल (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                placeholder="२०८१–२०८३"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                सम्पर्क नं.
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              संक्षिप्त परिचय
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              फोटो
            </label>
            <AdminFileUpload
              bucket="members"
              folder="committee"
              label="फोटो अपलोड"
              currentUrl={photoUrl}
              onUploaded={setPhotoUrl}
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-600">क्रम संख्या:</span>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-sm"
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
          ) : visibleItems.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              यस श्रेणीमा कुनै पदाधिकारी छैन।
            </div>
          ) : (
            visibleItems.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  {item.photo_url ? (
                    <img
                      src={item.photo_url}
                      alt={item.full_name_np}
                      className="w-12 h-12 rounded-full object-cover border"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-[#1E3A8A] font-bold flex items-center justify-center">
                      {item.full_name_np.slice(0, 1)}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900">
                        {item.full_name_np}
                      </h4>
                      <span className="text-xs font-bold bg-red-50 text-[#B91C1C] px-2 py-0.5 rounded-full">
                        {item.designation_np}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      कार्यकाल: {item.tenure_bs} {item.phone ? `• ${item.phone}` : ''}
                    </p>
                  </div>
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
