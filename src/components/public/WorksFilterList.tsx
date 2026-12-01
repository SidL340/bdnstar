'use client';

import { useState } from 'react';
import { Calendar, Award } from 'lucide-react';
import { WORK_CATEGORIES } from '@/lib/nepali';
import type { WorkItem } from '@/types/database';

interface WorksFilterListProps {
  works: WorkItem[];
}

export function WorksFilterList({ works }: WorksFilterListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('सबै');

  const filtered =
    selectedCategory === 'सबै'
      ? works
      : works.filter((w) => w.category_np === selectedCategory);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 justify-center">
        {['सबै', ...WORK_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-[#B91C1C] text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          यस श्रेणीमा हाल कुनै सामाजिक कार्य प्रकाशित गरिएको छैन।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((work) => (
            <div
              key={work.id}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
            >
              {work.image_url ? (
                <img
                  src={work.image_url}
                  alt={work.title_np}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="h-36 bg-gradient-to-r from-[#1E3A8A] to-blue-700 p-5 flex items-end">
                  <span className="bg-amber-400 text-slate-950 text-xs font-extrabold px-3 py-1 rounded-full">
                    {work.category_np}
                  </span>
                </div>
              )}
              <div className="p-5 flex-1 flex flex-col space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="bg-blue-50 text-[#1E3A8A] font-bold px-2.5 py-0.5 rounded-full">
                    {work.category_np}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                    {work.date_bs}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {work.title_np}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed flex-1">
                  {work.description_np}
                </p>
                {work.impact_stats_np && (
                  <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-emerald-700">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>प्रभाव: {work.impact_stats_np}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
