'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Pin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  adminCreate,
  adminDelete,
  adminFetch,
  adminUpdate,
} from '@/lib/admin-api';
import { NOTICE_TYPES } from '@/lib/nepali';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { NoticeItem, NoticeType } from '@/types/database';

export default function AdminNoticesPage() {
  const [items, setItems] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [noticeType, setNoticeType] = useState<NoticeType>('सूचना');
  const [publishedDate, setPublishedDate] = useState('२०८३-०८-१६');
  const [content, setContent] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      setItems(await adminFetch<NoticeItem>('notices'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सूचना लोड गर्न सकिएन।');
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
    setNoticeType('सूचना');
    setPublishedDate('२०८३-०८-१६');
    setContent('');
    setAttachmentUrl('');
    setIsPinned(false);
    setIsPublished(true);
  };

  const handleEdit = (item: NoticeItem) => {
    setEditingId(item.id);
    setTitle(item.title_np);
    setNoticeType(item.notice_type_np);
    setPublishedDate(item.published_date_bs);
    setContent(item.content_np);
    setAttachmentUrl(item.attachment_url);
    setIsPinned(item.is_pinned);
    setIsPublished(item.is_published);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      title_np: title,
      notice_type_np: noticeType,
      published_date_bs: publishedDate,
      content_np: content,
      attachment_url: attachmentUrl,
      is_pinned: isPinned,
      is_published: isPublished,
    };

    try {
      if (editingId) {
        await adminUpdate('notices', { id: editingId, ...payload });
        setSuccess('सूचना अद्यावधिक गरियो।');
      } else {
        await adminCreate('notices', payload);
        setSuccess('नयाँ सूचना प्रकाशित गरियो।');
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
    if (!confirm('के तपाईं यो सूचना मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('notices', id);
      setSuccess('सूचना मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          सूचना तथा अपडेट व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          सूचना, जरुरी सूचना, प्रेस विज्ञप्ति र संलग्न PDF/तस्बिर व्यवस्थापन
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
            {editingId ? 'सूचना सम्पादन' : 'नयाँ सूचना थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              सूचनाको शीर्षक <span className="text-red-600">*</span>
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
                सूचनाको प्रकार
              </label>
              <select
                value={noticeType}
                onChange={(e) => setNoticeType(e.target.value as NoticeType)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {NOTICE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                प्रकाशित मिति (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              सूचनाको विवरण <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              संलग्न फाइल (PDF वा तस्बिर)
            </label>
            <AdminFileUpload
              bucket="documents"
              folder="notices"
              accept=".pdf,image/*"
              label="फाइल अपलोड गर्नुहोस्"
              currentUrl={attachmentUrl}
              onUploaded={setAttachmentUrl}
            />
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>मुख्य सूचना (शीर्षमा पिन गर्नुहोस्)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>प्रकाशित</span>
            </label>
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
              <span>{editingId ? 'अद्यावधिक गर्नुहोस्' : 'प्रकाशित गर्नुहोस्'}</span>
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
              कुनै सूचना भेटिएन।
            </div>
          ) : (
            items.map((n) => (
              <div
                key={n.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="bg-red-50 text-[#B91C1C] font-bold px-2.5 py-0.5 rounded-full">
                      {n.notice_type_np}
                    </span>
                    {n.is_pinned && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                        <Pin className="w-3 h-3" />
                        मुख्य सूचना
                      </span>
                    )}
                    <span className="text-slate-500">{n.published_date_bs}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">{n.title_np}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {n.content_np}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(n)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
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
