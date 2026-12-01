'use client';

import { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import type { GalleryAlbum } from '@/types/database';

interface GalleryLightboxProps {
  albums: GalleryAlbum[];
}

export function GalleryLightbox({ albums }: GalleryLightboxProps) {
  const [activeAlbum, setActiveAlbum] = useState<GalleryAlbum | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const photos = activeAlbum?.gallery_photos ?? [];
  const currentPhoto = photos[photoIndex];

  const openAlbum = (album: GalleryAlbum) => {
    setActiveAlbum(album);
    setPhotoIndex(0);
  };

  const closeModal = () => {
    setActiveAlbum(null);
    setPhotoIndex(0);
  };

  return (
    <>
      {albums.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
          हाल ग्यालरीमा कुनै एल्बम थपिएको छैन।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map((album) => {
            const count = album.gallery_photos?.length ?? 0;
            const cover =
              album.cover_image_url ||
              album.gallery_photos?.[0]?.image_url ||
              '/images/hero-banner.svg';
            return (
              <button
                key={album.id}
                type="button"
                onClick={() => openAlbum(album)}
                className="text-left bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-all overflow-hidden group"
              >
                <div className="h-52 relative bg-slate-100 overflow-hidden">
                  <img
                    src={cover}
                    alt={album.title_np}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-slate-900/80 text-white text-xs font-bold px-3 py-1 rounded-full">
                    <Images className="w-3.5 h-3.5" />
                    <span>{count} फोटोहरू</span>
                  </span>
                </div>
                <div className="p-5 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                    <span>{album.event_date_bs}</span>
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1E3A8A] group-hover:text-[#B91C1C] transition-colors">
                    {album.title_np}
                  </h3>
                  {album.description_np && (
                    <p className="text-sm text-slate-600 line-clamp-2">
                      {album.description_np}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      {activeAlbum && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 flex flex-col justify-between p-4 sm:p-6">
          <div className="flex items-center justify-between text-white">
            <div>
              <h3 className="font-bold text-lg">{activeAlbum.title_np}</h3>
              <p className="text-xs text-slate-400">
                {activeAlbum.event_date_bs} • {photos.length} फोटो
              </p>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="बन्द गर्नुहोस्"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center relative my-4">
            {photos.length === 0 ? (
              <p className="text-slate-300">यस एल्बममा फोटोहरू उपलब्ध छैनन्।</p>
            ) : (
              <>
                {photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIndex((prev) =>
                        prev === 0 ? photos.length - 1 : prev - 1
                      )
                    }
                    aria-label="अघिल्लो फोटो"
                    className="absolute left-2 sm:left-4 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white z-10"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                )}

                <div className="max-w-4xl max-h-[72vh] flex flex-col items-center">
                  <img
                    src={currentPhoto?.image_url}
                    alt={currentPhoto?.caption_np || activeAlbum.title_np}
                    className="max-h-[65vh] w-auto object-contain rounded-xl shadow-2xl"
                  />
                  {currentPhoto?.caption_np && (
                    <p className="text-white text-sm sm:text-base mt-3 bg-white/10 px-4 py-2 rounded-lg text-center">
                      {currentPhoto.caption_np}
                    </p>
                  )}
                </div>

                {photos.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPhotoIndex((prev) =>
                        prev === photos.length - 1 ? 0 : prev + 1
                      )
                    }
                    aria-label="अर्को फोटो"
                    className="absolute right-2 sm:right-4 p-3 rounded-full bg-white/15 hover:bg-white/25 text-white z-10"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                )}
              </>
            )}
          </div>

          {photos.length > 1 && (
            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setPhotoIndex(idx)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    idx === photoIndex
                      ? 'border-amber-400 scale-105'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.image_url}
                    alt={photo.caption_np || `फोटो ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
