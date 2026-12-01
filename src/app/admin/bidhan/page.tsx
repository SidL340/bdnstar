'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  adminCreate,
  adminDelete,
  adminFetch,
  adminUpdate,
} from '@/lib/admin-api';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { BidhanSection, SiteSettings } from '@/types/database';

export default function AdminBidhanPage() {
  const [sections, setSections] = useState<BidhanSection[]>([]);
  const [bidhanPdfUrl, setBidhanPdfUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingPdf, setSavingPdf] = useState(false);
  const [savingSection, setSavingSection] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [chapterNo, setChapterNo] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const [secData, settingsData] = await Promise.all([
        adminFetch<BidhanSection>('bidhan_sections'),
        adminFetch<SiteSettings>('site_settings'),
      ]);
      setSections(secData);
      if (settingsData[0]) {
        setBidhanPdfUrl(settingsData[0].bidhan_pdf_url || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'विधान डाटा लोड असफल।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSavePdfUrl = async (urlToSave?: string) => {
    setError('');
    setSuccess('');
    setSavingPdf(true);
    try {
      await adminUpdate('site_settings', {
        id: 1,
        bidhan_pdf_url: urlToSave ?? bidhanPdfUrl,
        updated_at: new Date().toISOString(),
      });
      setSuccess('आधिकारिक विधान PDF सुरक्षित गरियो।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF सुरक्षित गर्न सकिएन।');
    } finally {
      setSavingPdf(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setChapterNo('');
    setTitle('');
    setContent('');
    setDisplayOrder(sections.length + 1);
  };

  const handleEdit = (sec: BidhanSection) => {
    setEditingId(sec.id);
    setChapterNo(sec.chapter_no_np);
    setTitle(sec.title_np);
    setContent(sec.content_np);
    setDisplayOrder(sec.display_order);
  };

  const handleSaveSection = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingSection(true);
    const payload = {
      chapter_no_np: chapterNo,
      title_np: title,
      content_np: content,
      display_order: Number(displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminUpdate('bidhan_sections', { id: editingId, ...payload });
        setSuccess('विधान परिच्छेद अद्यावधिक गरियो।');
      } else {
        await adminCreate('bidhan_sections', payload);
        setSuccess('नयाँ विधान परिच्छेद थपियो।');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSavingSection(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो विधान परिच्छेद मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('bidhan_sections', id);
      setSuccess('परिच्छेद मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          क्लबको विधान व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          आधिकारिक विधान PDF अपलोड तथा परिच्छेद अनुसार नेपाली पाठ व्यवस्थापन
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

      {/* Official Bidhan PDF Uploader */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-lg font-extrabold text-[#1E3A8A]">
          आधिकारिक विधान PDF फाइल
        </h3>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <AdminFileUpload
            bucket="documents"
            folder="bidhan"
            accept=".pdf"
            label="विधान PDF अपलोड / परिवर्तन गर्नुहोस्"
            currentUrl={bidhanPdfUrl}
            onUploaded={(url) => {
              setBidhanPdfUrl(url);
              handleSavePdfUrl(url);
            }}
          />
          <button
            type="button"
            disabled={savingPdf}
            onClick={() => handleSavePdfUrl()}
            className="inline-flex items-center gap-2 bg-[#B91C1C] text-white text-sm font-bold px-4 py-2.5 rounded-xl shrink-0"
          >
            {savingPdf ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>PDF लिंक सुरक्षित गर्नुहोस्</span>
          </button>
        </div>
      </div>

      {/* Chapter-by-Chapter CRUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveSection}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-[#1E3A8A]">
            {editingId ? 'परिच्छेद सम्पादन' : 'नयाँ परिच्छेद थप्नुहोस्'}
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                परिच्छेद नं. <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={chapterNo}
                onChange={(e) => setChapterNo(e.target.value)}
                placeholder="परिच्छेद – १"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                क्रम संख्या
              </label>
              <input
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              शीर्षक <span className="text-red-600">*</span>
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
              धारा तथा नियम पाठ <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={6}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingSection}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E3A8A] text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {savingSection ? (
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
          ) : sections.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              कुनै परिच्छेद थपिएको छैन।
            </div>
          ) : (
            sections.map((sec) => (
              <div
                key={sec.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <span className="text-xs font-bold text-[#B91C1C]">
                    {sec.chapter_no_np}
                  </span>
                  <h4 className="font-bold text-slate-900">{sec.title_np}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2 whitespace-pre-line">
                    {sec.content_np}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(sec)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(sec.id)}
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
