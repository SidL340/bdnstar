import { getGalleryAlbums } from '@/lib/data';
import { GalleryLightbox } from '@/components/public/GalleryLightbox';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  const albums = await getGalleryAlbums();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-block text-xs font-extrabold bg-blue-50 text-[#1E3A8A] border border-blue-200 px-3 py-1 rounded-full">
          तस्बिर संग्रह
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          फोटो ग्यालरी
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          क्लबका विविध कार्यक्रम, अभियान र सामुदायिक गतिविधिहरूका झलकहरू
        </p>
      </div>

      <GalleryLightbox albums={albums} />
    </div>
  );
}
