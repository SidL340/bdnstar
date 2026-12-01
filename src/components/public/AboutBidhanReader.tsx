'use client';

import { useState } from 'react';
import { BookOpen, Download, FileText } from 'lucide-react';
import type { BidhanSection } from '@/types/database';

interface AboutBidhanReaderProps {
  sections: BidhanSection[];
  bidhanPdfUrl: string;
}

export function AboutBidhanReader({
  sections,
  bidhanPdfUrl,
}: AboutBidhanReaderProps) {
  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id ?? '');

  const activeSection =
    sections.find((s) => s.id === selectedId) ?? sections[0] ?? null;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="bg-[#1E3A8A] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-white/15">
            <BookOpen className="w-6 h-6 text-amber-300" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              क्लबको विधान (संस्थाको नियमावली)
            </h2>
            <p className="text-xs sm:text-sm text-blue-100">
              परिच्छेद अनुसार विधान अध्ययन तथा आधिकारिक PDF डाउनलोड
            </p>
          </div>
        </div>
        {bidhanPdfUrl ? (
          <a
            href={bidhanPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="inline-flex items-center gap-2 bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow transition-colors shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>विधान PDF डाउनलोड गर्नुहोस्</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs bg-white/10 text-blue-100 px-3 py-2 rounded-lg">
            <FileText className="w-4 h-4" />
            <span>PDF छिट्टै उपलब्ध हुनेछ</span>
          </span>
        )}
      </div>

      {sections.length === 0 ? (
        <div className="p-10 text-center text-slate-500">
          हाल विधानका परिच्छेदहरू थपिएको छैन।
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Chapter List */}
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50 p-4 space-y-2">
            <p className="text-xs font-bold text-slate-500 px-2 pb-1">
              परिच्छेद सूची
            </p>
            {sections.map((sec) => {
              const isSelected = activeSection?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedId(sec.id)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all border ${
                    isSelected
                      ? 'bg-white border-[#B91C1C] shadow-sm text-[#B91C1C]'
                      : 'bg-transparent border-transparent hover:bg-white text-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold uppercase tracking-wide opacity-80">
                    {sec.chapter_no_np}
                  </div>
                  <div className="font-bold text-sm mt-0.5">{sec.title_np}</div>
                </button>
              );
            })}
          </aside>

          {/* Active Chapter Reader */}
          <div className="lg:col-span-8 p-6 sm:p-8">
            {activeSection && (
              <div className="space-y-4">
                <div className="inline-block bg-red-50 text-[#B91C1C] border border-red-200 text-xs font-bold px-3 py-1 rounded-full">
                  {activeSection.chapter_no_np}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1E3A8A]">
                  {activeSection.title_np}
                </h3>
                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed whitespace-pre-line border-t border-slate-100 pt-4 text-base">
                  {activeSection.content_np}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
