'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, KeyRound, Loader2, LogIn, ShieldCheck } from 'lucide-react';

export default function MemberLoginPage() {
  const router = useRouter();
  const [membershipId, setMembershipId] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/member/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          membership_id: membershipId,
          dob,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'लगइन असफल भयो।');
        return;
      }

      router.push('/member/dashboard');
      router.refresh();
    } catch {
      setError('नेटवर्क समस्या देखियो। कृपया पुनः प्रयास गर्नुहोस्।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50/40 to-red-50/30 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>मुख्य वेबसाइटमा फर्कनुहोस्</span>
        </Link>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-[#1E3A8A] to-[#B91C1C] text-white p-6 text-center space-y-2">
            <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8 text-amber-300" />
            </div>
            <h1 className="text-2xl font-extrabold">सदस्य पोर्टल लगइन</h1>
            <p className="text-xs sm:text-sm text-blue-100">
              ब्राइट स्टार युवा क्लब — वृन्दावन–१, रौतहट
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {error && (
              <div className="bg-red-50 border border-red-200 text-[#B91C1C] px-4 py-3 rounded-xl text-sm font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                सदस्यता नं. <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={membershipId}
                onChange={(e) => setMembershipId(e.target.value)}
                placeholder="उदाहरण: BSYC-2083-001"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1.5">
                जन्म मिति (पासवर्ड) <span className="text-red-600">*</span>
              </label>
              <input
                type="text"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                placeholder="YYYY-MM-DD (उदाहरण: 1998-05-14)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
              />
              <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-[#1E3A8A]" />
                <span>सदस्यता दर्ता गर्दा राख्नुभएको जन्म मिति (YYYY-MM-DD)</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#B91C1C] hover:bg-red-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl shadow-sm transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>प्रमाणीकरण हुँदैछ...</span>
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>पोर्टलमा प्रवेश गर्नुहोस्</span>
                </>
              )}
            </button>

            <div className="pt-3 border-t border-slate-100 text-center text-xs sm:text-sm text-slate-600">
              सदस्यता लिनुभएको छैन?{' '}
              <Link
                href="/membership"
                className="font-bold text-[#1E3A8A] hover:underline"
              >
                अनलाइन सदस्यता दर्ता गर्नुहोस्
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
