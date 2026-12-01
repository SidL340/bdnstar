import Link from 'next/link';
import { Megaphone } from 'lucide-react';
import type { NoticeItem } from '@/types/database';

interface NoticeTickerProps {
  notices: NoticeItem[];
}

export function NoticeTicker({ notices }: NoticeTickerProps) {
  const pinnedOrLatest = notices.filter((n) => n.is_pinned);
  const tickerList = pinnedOrLatest.length > 0 ? pinnedOrLatest : notices.slice(0, 3);

  if (tickerList.length === 0) return null;

  return (
    <div className="bg-red-700 text-white border-b border-red-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center h-10 overflow-hidden gap-3">
        <Link
          href="/notices"
          className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-xs font-extrabold px-2.5 py-1 rounded shrink-0"
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span>जरुरी सूचना</span>
        </Link>
        <div className="flex-1 overflow-hidden relative">
          <div className="animate-ticker text-sm font-medium">
            {tickerList.map((n, index) => (
              <Link
                key={n.id}
                href="/notices"
                className="hover:underline inline-block mr-12"
              >
                <span className="text-amber-200 font-bold mr-1.5">
                  [{n.published_date_bs}]
                </span>
                {n.title_np}
                {index < tickerList.length - 1 ? '   •   ' : ''}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
