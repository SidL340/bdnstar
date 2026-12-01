import { ExternalLink, Calendar } from 'lucide-react';
import { FacebookIcon } from '@/components/shared/FacebookIcon';
import type { FacebookPost } from '@/types/database';

interface FacebookFeedSectionProps {
  facebookPageUrl: string;
  posts: FacebookPost[];
}

export function FacebookFeedSection({
  facebookPageUrl,
  posts,
}: FacebookFeedSectionProps) {
  const encodedUrl = encodeURIComponent(facebookPageUrl || '');

  return (
    <section className="py-14 bg-slate-100/80 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1E3A8A] bg-blue-100 px-3 py-1 rounded-full mb-2">
              <FacebookIcon className="w-3.5 h-3.5" />
              <span>सामाजिक सञ्जाल</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              फेसबुक पेज अपडेटहरू
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1">
              क्लबको आधिकारिक फेसबुक पेज तथा नवीनतम गतिविधिहरू
            </p>
          </div>
          {facebookPageUrl && (
            <a
              href={facebookPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#1877F2] hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm transition-colors self-start sm:self-auto"
            >
              <FacebookIcon className="w-4 h-4" />
              <span>फेसबुक पेज हेर्नुहोस्</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Official Facebook Page Widget */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="bg-[#1877F2] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <FacebookIcon className="w-5 h-5" />
                <span>आधिकारिक फेसबुक पेज</span>
              </div>
              {facebookPageUrl && (
                <a
                  href={facebookPageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded font-semibold"
                >
                  फलो गर्नुहोस्
                </a>
              )}
            </div>
            {facebookPageUrl ? (
              <div className="p-3 bg-slate-50 flex justify-center">
                <iframe
                  title="ब्राइट स्टार युवा क्लब फेसबुक पेज"
                  src={`https://www.facebook.com/plugins/page.php?href=${encodedUrl}&tabs=timeline&width=440&height=440&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true`}
                  width="440"
                  height="440"
                  className="border-0 overflow-hidden w-full max-w-[440px] rounded-lg bg-white"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                />
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">
                फेसबुक पेज लिंक सेट गरिएको छैन।
              </div>
            )}
          </div>

          {/* Admin-Managed Facebook Post Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-4">
            {posts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500">
                हाल कुनै फेसबुक पोस्ट थपिएको छैन।
              </div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                      {post.posted_date_bs}
                    </span>
                    {post.is_featured && (
                      <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                        विशेष पोस्ट
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#1E3A8A] mb-2">
                    {post.title_np}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    {post.summary_np}
                  </p>
                  {post.embed_code ? (
                    <div
                      className="mb-4 overflow-x-auto rounded-lg border border-slate-100 bg-slate-50 p-2"
                      dangerouslySetInnerHTML={{ __html: post.embed_code }}
                    />
                  ) : null}
                  {post.post_url && (
                    <a
                      href={post.post_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1877F2] hover:text-blue-800"
                    >
                      <span>फेसबुकमा पूरा पोस्ट हेर्नुहोस्</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
