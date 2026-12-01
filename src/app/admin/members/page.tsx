'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  IdCard,
  Loader2,
  Plus,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  adminCreate,
  adminDelete,
  adminFetch,
  adminUpdate,
} from '@/lib/admin-api';
import { BLOOD_GROUPS, GENDER_OPTIONS } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import { DigitalMembershipCard } from '@/components/shared/DigitalMembershipCard';
import type { Member, MemberStatus, MembershipType } from '@/types/database';

const EMPTY_FORM = {
  membership_id: '',
  full_name_np: '',
  father_name_np: '',
  dob: '',
  gender_np: 'पुरुष',
  address_np: 'वृन्दावन नगरपालिका',
  ward_no_np: 'वडा नं. १',
  phone: '',
  email: '',
  blood_group: '',
  occupation_np: '',
  citizenship_no: '',
  photo_url: '',
  membership_type_id: '',
  status: 'approved' as MemberStatus,
  joined_date_bs: '२०८३-०८-१६',
  valid_until_bs: '२०८४-०८-१५',
};

export default function AdminMembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [types, setTypes] = useState<MembershipType[]>([]);
  const [activeTab, setActiveTab] = useState<MemberStatus>('pending');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Add / Edit modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Print ID Card modal
  const [printMember, setPrintMember] = useState<Member | null>(null);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [mData, tData] = await Promise.all([
        adminFetch<Member>('members'),
        adminFetch<MembershipType>('membership_types'),
      ]);
      setMembers(mData);
      setTypes(tData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'डाटा लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const filteredMembers = members.filter((m) => m.status === activeTab);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      membership_type_id: types[0]?.id ?? '',
    });
    setFormOpen(true);
  };

  const openEditModal = (m: Member) => {
    setEditingId(m.id);
    setForm({
      membership_id: m.membership_id ?? '',
      full_name_np: m.full_name_np,
      father_name_np: m.father_name_np,
      dob: m.dob,
      gender_np: m.gender_np,
      address_np: m.address_np,
      ward_no_np: m.ward_no_np,
      phone: m.phone,
      email: m.email ?? '',
      blood_group: m.blood_group ?? '',
      occupation_np: m.occupation_np ?? '',
      citizenship_no: m.citizenship_no ?? '',
      photo_url: m.photo_url ?? '',
      membership_type_id: m.membership_type_id ?? '',
      status: m.status,
      joined_date_bs: m.joined_date_bs ?? '',
      valid_until_bs: m.valid_until_bs ?? '',
    });
    setFormOpen(true);
  };

  const handleSaveForm = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        membership_id: form.membership_id.trim() || null,
        membership_type_id: form.membership_type_id || null,
      };
      if (editingId) {
        await adminUpdate('members', { id: editingId, ...payload });
        setSuccess('सदस्य विवरण अद्यावधिक गरियो।');
      } else {
        await adminCreate('members', payload);
        setSuccess('नयाँ सदस्य थपियो।');
      }
      setFormOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSaving(false);
    }
  };

  const handleApprove = async (member: Member) => {
    setError('');
    setSuccess('');
    setBusyId(member.id);
    try {
      const res = await fetch('/api/admin/members/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: member.id }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'स्वीकृत गर्न समस्या आयो।');
        return;
      }
      setSuccess(json.message);
      await loadAll();
    } catch {
      setError('स्वीकृत गर्दा नेटवर्क समस्या देखियो।');
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (member: Member) => {
    setError('');
    setSuccess('');
    setBusyId(member.id);
    try {
      await adminUpdate('members', { id: member.id, status: 'rejected' });
      setSuccess('आवेदन अस्वीकृत गरिएको छ।');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'अस्वीकृत गर्न सकिएन।');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो सदस्यको अभिलेख स्थायी रूपमा मेटाउन चाहनुहुन्छ?'))
      return;
    setError('');
    setSuccess('');
    try {
      await adminDelete('members', id);
      setSuccess('सदस्य अभिलेख मेटाइयो।');
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            सदस्य व्यवस्थापन
          </h2>
          <p className="text-sm text-slate-600">
            नयाँ आवेदन स्वीकृति, सदस्यता नं. जारी तथा डिजिटल परिचयपत्र प्रिन्ट
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>नयाँ सदस्य थप्नुहोस्</span>
        </button>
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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            key: 'pending',
            label: `नयाँ आवेदनहरू (${members.filter((m) => m.status === 'pending').length})`,
          },
          {
            key: 'approved',
            label: `स्वीकृत सदस्यहरू (${members.filter((m) => m.status === 'approved').length})`,
          },
          {
            key: 'rejected',
            label: `अस्वीकृत (${members.filter((m) => m.status === 'rejected').length})`,
          },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as MemberStatus)}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
              activeTab === tab.key
                ? 'bg-[#1E3A8A] text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <th className="py-3.5 px-4">सदस्य</th>
                <th className="py-3.5 px-4">सदस्यता नं. / प्रकार</th>
                <th className="py-3.5 px-4">ठेगाना र सम्पर्क</th>
                <th className="py-3.5 px-4">जन्म मिति</th>
                <th className="py-3.5 px-4 text-right">कार्यहरू</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    लोड हुँदैछ...
                  </td>
                </tr>
              ) : filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-500">
                    यस श्रेणीमा कुनै सदस्य फेला परेन।
                  </td>
                </tr>
              ) : (
                filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {m.photo_url ? (
                          <img
                            src={m.photo_url}
                            alt={m.full_name_np}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-100 text-[#1E3A8A] font-bold flex items-center justify-center">
                            {m.full_name_np.slice(0, 1)}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">
                            {m.full_name_np}
                          </p>
                          <p className="text-xs text-slate-500">
                            बुबा: {m.father_name_np}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-bold text-[#B91C1C]">
                        {m.membership_id || 'जारी हुन बाँकी'}
                      </p>
                      <p className="text-xs text-slate-600">
                        {m.membership_types?.title_np || '—'}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-slate-800">
                        {m.address_np}, {m.ward_no_np}
                      </p>
                      <p className="text-xs text-slate-500">{m.phone}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700 font-mono">
                      {m.dob}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {m.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === m.id}
                              onClick={() => handleApprove(m)}
                              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                            >
                              {busyId === m.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              )}
                              <span>स्वीकृत गर्नुहोस्</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === m.id}
                              onClick={() => handleReject(m)}
                              className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>अस्वीकृत</span>
                            </button>
                          </>
                        )}

                        {m.status === 'approved' && (
                          <button
                            type="button"
                            onClick={() => setPrintMember(m)}
                            className="inline-flex items-center gap-1 bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold px-3 py-1.5 rounded-lg"
                          >
                            <IdCard className="w-3.5 h-3.5" />
                            <span>परिचयपत्र प्रिन्ट गर्नुहोस्</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(m)}
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"
                          title="सम्पादन"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(m.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-[#B91C1C] hover:bg-red-100"
                          title="मेटाउनुहोस्"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Member Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden my-8">
            <div className="bg-[#1E3A8A] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-extrabold text-lg">
                {editingId ? 'सदस्य विवरण सम्पादन' : 'नयाँ सदस्य थप्नुहोस्'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1 rounded-lg hover:bg-white/15"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={handleSaveForm}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    सदस्यता नं. (जस्तै BSYC-2083-005)
                  </label>
                  <input
                    type="text"
                    value={form.membership_id}
                    onChange={(e) =>
                      setForm({ ...form, membership_id: e.target.value })
                    }
                    placeholder="BSYC-2083-XXX"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    अवस्था
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as MemberStatus,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="approved">स्वीकृत (Approved)</option>
                    <option value="pending">प्रतीक्षारत (Pending)</option>
                    <option value="rejected">अस्वीकृत (Rejected)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पूरा नाम <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.full_name_np}
                    onChange={(e) =>
                      setForm({ ...form, full_name_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    बुबाको नाम <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.father_name_np}
                    onChange={(e) =>
                      setForm({ ...form, father_name_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    जन्म मिति (YYYY-MM-DD) <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    लिङ्ग
                  </label>
                  <select
                    value={form.gender_np}
                    onChange={(e) =>
                      setForm({ ...form, gender_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {GENDER_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ठेगाना <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address_np}
                    onChange={(e) =>
                      setForm({ ...form, address_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    वडा नं. <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.ward_no_np}
                    onChange={(e) =>
                      setForm({ ...form, ward_no_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    सम्पर्क नं. <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    सदस्यताको प्रकार
                  </label>
                  <select
                    value={form.membership_type_id}
                    onChange={(e) =>
                      setForm({ ...form, membership_type_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">छान्नुहोस्</option>
                    {types.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title_np}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    रक्त समूह
                  </label>
                  <select
                    value={form.blood_group}
                    onChange={(e) =>
                      setForm({ ...form, blood_group: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="">छान्नुहोस्</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पेशा
                  </label>
                  <input
                    type="text"
                    value={form.occupation_np}
                    onChange={(e) =>
                      setForm({ ...form, occupation_np: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    दर्ता मिति (बि.सं.)
                  </label>
                  <input
                    type="text"
                    value={form.joined_date_bs}
                    onChange={(e) =>
                      setForm({ ...form, joined_date_bs: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    सदस्यता अवधि (बि.सं.)
                  </label>
                  <input
                    type="text"
                    value={form.valid_until_bs}
                    onChange={(e) =>
                      setForm({ ...form, valid_until_bs: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  पासपोर्ट साइज फोटो
                </label>
                <AdminFileUpload
                  bucket="members"
                  folder="photos"
                  label="सदस्यको फोटो अपलोड गर्नुहोस्"
                  currentUrl={form.photo_url}
                  onUploaded={(url) => setForm({ ...form, photo_url: url })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-bold"
                >
                  रद्द गर्नुहोस्
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#1E3A8A] text-white text-sm font-bold"
                >
                  {saving ? 'सुरक्षित हुँदैछ...' : 'सुरक्षित गर्नुहोस्'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ID Card Print Modal */}
      {printMember && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between print:hidden">
              <h3 className="text-lg font-extrabold text-[#1E3A8A]">
                सदस्य परिचयपत्र — {printMember.full_name_np}
              </h3>
              <button
                type="button"
                onClick={() => setPrintMember(null)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <DigitalMembershipCard member={printMember} />
          </div>
        </div>
      )}
    </div>
  );
}
