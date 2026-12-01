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
import type { MeetingItem } from '@/types/database';

export default function AdminMeetingsPage() {
  const [items, setItems] = useState<MeetingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [meetingNo, setMeetingNo] = useState('');
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [location, setLocation] = useState('क्लब कार्यालय, वृन्दावन–१');
  const [agenda, setAgenda] = useState('');
  const [decisions, setDecisions] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<MeetingItem>('meetings'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'बैठक विवरण लोड असफल।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setMeetingNo('');
    setTitle('');
    setMeetingDate('');
    setLocation('क्लब कार्यालय, वृन्दावन–१');
    setAgenda('');
    setDecisions('');
    setAttachmentUrl('');
    setIsPublished(true);
  };

  const handleEdit = (m: MeetingItem) => {
    setEditingId(m.id);
    setMeetingNo(m.meeting_no_np);
    setTitle(m.title_np);
    setMeetingDate(m.meeting_date_bs);
    setLocation(m.location_np);
    setAgenda(m.agenda_np);
    setDecisions(m.decisions_np);
    setAttachmentUrl(m.attachment_url);
    setIsPublished(m.is_published);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      meeting_no_np: meetingNo,
      title_np: title,
      meeting_date_bs: meetingDate,
      location_np: location,
      agenda_np: agenda,
      decisions_np: decisions,
      attachment_url: attachmentUrl,
      is_published: isPublished,
    };

    try {
      if (editingId) {
        await adminUpdate('meetings', { id: editingId, ...payload });
        setSuccess('बैठक तथा निर्णय अद्यावधिक गरियो।');
      } else {
        await adminCreate('meetings', payload);
        setSuccess('नयाँ बैठक अभिलेख थपियो।');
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
    if (!confirm('के तपाईं यो बैठक अभिलेख मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('meetings', id);
      setSuccess('बैठक अभिलेख मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          बैठक तथा निर्णय व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          क्लबका बैठक, एजेन्डा, प्रमुख निर्णय तथा माइन्युट PDF व्यवस्थापन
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
            {editingId ? 'बैठक विवरण सम्पादन' : 'नयाँ बैठक अभिलेख थप्नुहोस्'}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                बैठक नं. <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={meetingNo}
                onChange={(e) => setMeetingNo(e.target.value)}
                placeholder="बैठक नं. ०२/२०८३"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                बैठक मिति (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
                placeholder="२०८३-०१-१५"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              बैठकको शीर्षक <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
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
              छलफलका एजेन्डा <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              प्रमुख निर्णयहरू <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={4}
              required
              value={decisions}
              onChange={(e) => setDecisions(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              माइन्युट PDF (ऐच्छिक)
            </label>
            <AdminFileUpload
              bucket="documents"
              folder="meetings"
              accept=".pdf"
              label="माइन्युट PDF अपलोड"
              currentUrl={attachmentUrl}
              onUploaded={setAttachmentUrl}
            />
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>वेबसाइटमा प्रकाशित गर्नुहोस्</span>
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
              कुनै बैठक अभिलेख भेटिएन।
            </div>
          ) : (
            items.map((m) => (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="bg-blue-50 text-[#1E3A8A] font-bold px-2.5 py-0.5 rounded-full">
                      {m.meeting_no_np}
                    </span>
                    <span className="text-slate-500">{m.meeting_date_bs}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{m.title_np}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {m.decisions_np}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(m)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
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
