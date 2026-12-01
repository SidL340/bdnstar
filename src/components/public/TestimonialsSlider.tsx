'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import type { TestimonialItem } from '@/types/database';

interface TestimonialsSliderProps {
  testimonials: TestimonialItem[];
}

export function TestimonialsSlider({ testimonials }: TestimonialsSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (testimonials.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
        हालसम्म कुनै शुभकामना तथा विचारहरू प्रकाशित गरिएको छैन।
      </div>
    );
  }

  const current = testimonials[activeIndex] ?? testimonials[0];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="relative bg-gradient-to-br from-[#1E3A8A] to-slate-900 rounded-2xl p-6 sm:p-10 text-white shadow-lg overflow-hidden">
      <Quote className="w-16 h-16 text-white/10 absolute top-6 right-8 pointer-events-none" />

      <div className="max-w-3xl mx-auto text-center space-y-6">
        <p className="text-base sm:text-xl leading-relaxed font-medium text-slate-100">
          &ldquo;{current.message_np}&rdquo;
        </p>

        <div className="flex flex-col items-center gap-2">
          {current.photo_url ? (
            <img
              src={current.photo_url}
              alt={current.person_name_np}
              className="w-14 h-14 rounded-full object-cover border-2 border-amber-300"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xl flex items-center justify-center border-2 border-white">
              {current.person_name_np.slice(0, 1)}
            </div>
          )}
          <div>
            <h4 className="font-bold text-lg text-white">
              {current.person_name_np}
            </h4>
            <p className="text-sm text-amber-300">
              {current.designation_org_np}
            </p>
          </div>
        </div>

        {testimonials.length > 1 && (
          <div className="flex items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="अघिल्लो विचार"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              {testimonials.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`विचार ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === activeIndex
                      ? 'w-7 bg-amber-400'
                      : 'w-2.5 bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={handleNext}
              aria-label="अर्को विचार"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
