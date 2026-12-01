'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MailOpen,
  Send,
  Trash2,
} from 'lucide-react';
import { adminDelete, adminFetch, adminUpdate } from '@/lib/admin-api';
import type { ContactQuery } from '@/types/database';

export default function AdminQueriesPage() {
  const [queries, setQueries] = useState<ContactQuery[]>([]);
  const [selected, setSelected] = useState<ContactQuery | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await adminFetch<ContactQuery>('contact_queries');
      setQueries(data);
      if (selected) {
        const refreshed = data.find((q) => q.id === selected.id) ?? null;
        setSelected(refreshed);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'जिज्ञासा लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectQuery = async (q: ContactQuery) => {
    setSelected(q);
    setReplyText(q.admin_reply_np || '');
    setError('');
    setSuccess('');
    if (!q.is_read) {
      try {
        await adminUpdate('contact_queries', { id: q.id, is_read: true });
        await loadData();
      } catch {
        // Non-blocking
      }
    }
  };

  const toggleRead = async (q: ContactQuery) => {
    try {
      await adminUpdate('contact_queries', { id: q.id, is_read: !q.is_read });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'अवस्था अद्यावधिक असफल।');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('के तपाईं यो जिज्ञासा मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('contact_queries', id);
      if (selected?.id === id) setSelected(null);
      setSuccess('जिज्ञासा मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  const handleSendReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setSuccess('');
    setSending(true);
    try {
      const res = await fetch('/api/admin/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          queryId: selected.id,
          recipientEmail: selected.email,
          subject: `जवाफ: ${selected.subject_np}`,
          replyMessage: replyText,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'इमेल पठाउन सकिएन।');
        return;
      }
      setSuccess(json.message);
      await loadData();
    } catch {
      setError('इमेल पठाउँदा नेटवर्क समस्या देखियो।');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          सम्पर्क जिज्ञासा र इमेल जवाफ
        </h2>
        <p className="text-sm text-slate-600">
          आगन्तुकहरूका सन्देश पढ्नुहोस् र सिधै इमेलमार्फत जवाफ पठाउनुहोस्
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
        {/* Queries List */}
        <div className="lg:col-span-5 space-y-3">
          {loading ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              लोड हुँदैछ...
            </div>
          ) : queries.length === 0 ? (
            <div className="bg-white rounded-2xl border p-8 text-center text-slate-500">
              हालसम्म कुनै सम्पर्क जिज्ञासा प्राप्त भएको छैन।
            </div>
          ) : (
            queries.map((q) => {
              const isSelected = selected?.id === q.id;
              return (
                <div
                  key={q.id}
                  onClick={() => selectQuery(q)}
                  className={`cursor-pointer rounded-2xl border p-4 shadow-sm transition-all ${
                    isSelected
                      ? 'border-[#1E3A8A] bg-blue-50/50 ring-1 ring-[#1E3A8A]/20'
                      : !q.is_read
                        ? 'border-red-200 bg-white'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-slate-900 text-sm">
                      {q.sender_name_np}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        q.is_read
                          ? 'bg-slate-100 text-slate-600'
                          : 'bg-red-100 text-[#B91C1C]'
                      }`}
                    >
                      {q.is_read ? 'पढिएको' : 'नयाँ'}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#1E3A8A]">
                    {q.subject_np}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {q.message_np}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Query Detail & Email Reply */}
        <div className="lg:col-span-7">
          {!selected ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
              विस्तृत विवरण हेर्न र जवाफ पठाउन बायाँ सूचीबाट एउटा जिज्ञासा छान्नुहोस्।
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {selected.subject_np}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    प्रेषक: <strong>{selected.sender_name_np}</strong> • फोन:{' '}
                    {selected.phone}{' '}
                    {selected.email ? `• इमेल: ${selected.email}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRead(selected)}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg"
                  >
                    {selected.is_read ? (
                      <>
                        <Mail className="w-3.5 h-3.5" />
                        <span>नपढिएको बनाउनुहोस्</span>
                      </>
                    ) : (
                      <>
                        <MailOpen className="w-3.5 h-3.5" />
                        <span>पढिएको बनाउनुहोस्</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    className="p-2 rounded-lg bg-red-50 text-[#B91C1C] hover:bg-red-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
                {selected.message_np}
              </div>

              <form onSubmit={handleSendReply} className="space-y-4 pt-2">
                <div>
                  <label className="block text-sm font-bold text-[#1E3A8A] mb-1.5">
                    आधिकारिक जवाफ (इमेलमार्फत पठाउनुहोस्)
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="यहाँ औपचारिक नेपाली भाषामा जवाफ लेख्नुहोस्..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
                  />
                  {!selected.email && (
                    <p className="text-xs text-amber-700 mt-1">
                      नोट: प्रेषकले इमेल ठेगाना नदिएकाले जवाफ डाटाबेसमा मात्र
                      सुरक्षित हुनेछ।
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>पठाइँदैछ...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>
                        {selected.email
                          ? 'इमेल पठाउनुहोस् र सुरक्षित गर्नुहोस्'
                          : 'जवाफ सुरक्षित गर्नुहोस्'}
                      </span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
