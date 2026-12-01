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
import type { FacebookPost, SiteSettings } from '@/types/database';

export default function AdminFacebookPage() {
  const [posts, setPosts] = useState<FacebookPost[]>([]);
  const [facebookPageUrl, setFacebookPageUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingPageUrl, setSavingPageUrl] = useState(false);
  const [savingPost, setSavingPost] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [postUrl, setPostUrl] = useState('');
  const [embedCode, setEmbedCode] = useState('');
  const [summary, setSummary] = useState('');
  const [postedDate, setPostedDate] = useState('२०८३-०८-१६');
  const [isFeatured, setIsFeatured] = useState(false);
  const [displayOrder, setDisplayOrder] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const [postData, settingsData] = await Promise.all([
        adminFetch<FacebookPost>('facebook_posts'),
        adminFetch<SiteSettings>('site_settings'),
      ]);
      setPosts(postData);
      if (settingsData[0]) {
        setFacebookPageUrl(settingsData[0].facebook_page_url || '');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'डाटा लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSavePageUrl = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingPageUrl(true);
    try {
      await adminUpdate('site_settings', {
        id: 1,
        facebook_page_url: facebookPageUrl.trim(),
        updated_at: new Date().toISOString(),
      });
      setSuccess('आधिकारिक फेसबुक पेज URL सुरक्षित गरियो।');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'URL सुरक्षित असफल।');
    } finally {
      setSavingPageUrl(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setPostUrl('');
    setEmbedCode('');
    setSummary('');
    setPostedDate('२०८३-०८-१६');
    setIsFeatured(false);
    setDisplayOrder(posts.length + 1);
  };

  const handleEdit = (post: FacebookPost) => {
    setEditingId(post.id);
    setTitle(post.title_np);
    setPostUrl(post.post_url);
    setEmbedCode(post.embed_code);
    setSummary(post.summary_np);
    setPostedDate(post.posted_date_bs);
    setIsFeatured(post.is_featured);
    setDisplayOrder(post.display_order);
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingPost(true);
    const payload = {
      title_np: title,
      post_url: postUrl,
      embed_code: embedCode,
      summary_np: summary,
      posted_date_bs: postedDate,
      is_featured: isFeatured,
      display_order: Number(displayOrder) || 0,
    };

    try {
      if (editingId) {
        await adminUpdate('facebook_posts', { id: editingId, ...payload });
        setSuccess('फेसबुक पोस्ट अद्यावधिक गरियो।');
      } else {
        await adminCreate('facebook_posts', payload);
        setSuccess('नयाँ फेसबुक पोस्ट थपियो।');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSavingPost(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो फेसबुक पोस्ट हटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('facebook_posts', id);
      setSuccess('फेसबुक पोस्ट मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          फेसबुक पेज तथा पोस्ट व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          वेबसाइटमा देखिने आधिकारिक फेसबुक पेज विजेट तथा व्यक्तिगत फेसबुक पोस्ट
          कार्डहरू यहाँबाट नियन्त्रण गर्नुहोस्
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

      {/* Official Facebook Page URL */}
      <form
        onSubmit={handleSavePageUrl}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row gap-4 items-stretch sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-sm font-bold text-slate-700 mb-1.5">
            क्लबको आधिकारिक फेसबुक पेज URL
          </label>
          <input
            type="url"
            required
            value={facebookPageUrl}
            onChange={(e) => setFacebookPageUrl(e.target.value)}
            placeholder="https://www.facebook.com/brightstaryouthclub"
            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={savingPageUrl}
          className="inline-flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm shrink-0"
        >
          {savingPageUrl ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>पेज URL सुरक्षित गर्नुहोस्</span>
        </button>
      </form>

      {/* Posts CRUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSavePost}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-[#1E3A8A]">
            {editingId ? 'फेसबुक पोस्ट सम्पादन' : 'नयाँ फेसबुक पोस्ट थप्नुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              पोस्टको शीर्षक (नेपालीमा) <span className="text-red-600">*</span>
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
              फेसबुक पोस्ट URL <span className="text-red-600">*</span>
            </label>
            <input
              type="url"
              required
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              placeholder="https://www.facebook.com/..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              नेपाली सारांश <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Embed कोड (ऐच्छिक HTML iframe)
            </label>
            <textarea
              rows={2}
              value={embedCode}
              onChange={(e) => setEmbedCode(e.target.value)}
              placeholder="<iframe ...></iframe>"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                पोस्ट मिति (बि.सं.) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={postedDate}
                onChange={(e) => setPostedDate(e.target.value)}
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

          <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="rounded border-slate-300"
            />
            <span>विशेष पोस्ट (प्राथमिकता दिनुहोस्)</span>
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={savingPost}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E3A8A] text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {savingPost ? (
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
          ) : posts.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              कुनै फेसबुक पोस्ट थपिएको छैन।
            </div>
          ) : (
            posts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">{post.posted_date_bs}</span>
                    {post.is_featured && (
                      <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                        विशेष
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900">{post.title_np}</h4>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {post.summary_np}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(post)}
                    className="p-2 rounded-lg bg-blue-50 text-[#1E3A8A] hover:bg-blue-100"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post.id)}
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
