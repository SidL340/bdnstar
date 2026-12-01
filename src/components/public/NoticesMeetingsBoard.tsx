'use client';

import { useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  FileText,
  MapPin,
  Pin,
  Search,
  ExternalLink,
} from 'lucide-react';
import { NOTICE_TYPES } from '@/lib/nepali';
import type { MeetingItem, NoticeItem } from '@/types/database';

interface NoticesBoardProps {
  notices: NoticeItem[];
}

export function NoticesBoard({ notices }: NoticesBoardProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('सबै');

  const filtered = notices.filter((n) => {
    const matchesType =
      typeFilter === 'सबै' || n.notice_type_np === typeFilter;
    const matchesSearch =
      !search.trim() ||
      n.title_np.toLowerCase().includes(search.toLowerCase()) ||
      n.content_np.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="सूचनाको शीर्षक वा विवरण खोज्नुहोस्..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['सबै', ...NOTICE_TYPES].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setTypeFilter(type)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                typeFilter === type
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          खोजिएको विवरण अनुसार कुनै सूचना फेला परेन।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className={`bg-white rounded-2xl border p-6 shadow-sm ${
                notice.is_pinned
                  ? 'border-[#B91C1C]/40 ring-1 ring-red-100'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                      notice.notice_type_np === 'जरुरी सूचना'
                        ? 'bg-red-100 text-[#B91C1C]'
                        : notice.notice_type_np === 'प्रेस विज्ञप्ति'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-[#1E3A8A]'
                    }`}
                  >
                    {notice.notice_type_np}
                  </span>
                  {notice.is_pinned && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold bg-red-600 text-white px-2.5 py-1 rounded-full">
                      <Pin className="w-3 h-3" />
                      मुख्य सूचना
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                  प्रकाशित मिति: {notice.published_date_bs}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-extrabold text-[#1E3A8A] mb-2">
                {notice.title_np}
              </h3>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {notice.content_np}
              </p>

              {notice.attachment_url && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <a
                    href={notice.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#B91C1C] hover:text-red-800 bg-red-50 px-4 py-2 rounded-lg"
                  >
                    <FileText className="w-4 h-4" />
                    <span>संलग्न फाइल हेर्नुहोस् / डाउनलोड गर्नुहोस्</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

interface MeetingsAccordionProps {
  meetings: MeetingItem[];
}

export function MeetingsAccordion({ meetings }: MeetingsAccordionProps) {
  const [openId, setOpenId] = useState<string>(meetings[0]?.id ?? '');

  if (meetings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
        हाल कुनै बैठक तथा निर्णय विवरण प्रकाशित गरिएको छैन।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {meetings.map((meeting) => {
        const isOpen = openId === meeting.id;
        return (
          <div
            key={meeting.id}
            className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? '' : meeting.id)}
              className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold bg-blue-100 text-[#1E3A8A] px-2.5 py-0.5 rounded-full">
                    {meeting.meeting_no_np}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                    {meeting.meeting_date_bs}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-semibold">
                    <MapPin className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    {meeting.location_np}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {meeting.title_np}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-slate-100 text-slate-700 shrink-0">
                {isOpen ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </div>
            </button>

            {isOpen && (
              <div className="px-6 pb-6 pt-2 border-t border-slate-100 space-y-5 bg-slate-50/50">
                <div>
                  <h4 className="text-sm font-extrabold text-[#1E3A8A] mb-1.5">
                    बैठकका एजेन्डा (छलफलका विषयहरू):
                  </h4>
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
                    {meeting.agenda_np}
                  </p>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-[#B91C1C] mb-1.5">
                    प्रमुख निर्णयहरू:
                  </h4>
                  <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-white p-4 rounded-xl border border-slate-200">
                    {meeting.decisions_np}
                  </p>
                </div>
                {meeting.attachment_url && (
                  <a
                    href={meeting.attachment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#1E3A8A] hover:underline"
                  >
                    <FileText className="w-4 h-4" />
                    <span>बैठकको माइन्युट PDF डाउनलोड गर्नुहोस्</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
