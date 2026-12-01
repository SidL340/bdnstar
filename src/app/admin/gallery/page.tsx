'use client';

import { useEffect, useState, FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Images,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  adminCreate,
  adminDelete,
  adminFetch,
  adminUpdate,
} from '@/lib/admin-api';
import { AdminFileUpload } from '@/components/admin/AdminFileUpload';
import type { GalleryAlbum, GalleryPhoto } from '@/types/database';

export default function AdminGalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Album Form
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

  // Bulk Upload Captions
  const [defaultCaption, setDefaultCaption] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await adminFetch<GalleryAlbum>('gallery_albums');
      setAlbums(data);
      if (!selectedAlbumId && data[0]) {
        setSelectedAlbumId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ग्यालरी लोड गर्न सकिएन।');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetAlbumForm = () => {
    setEditingAlbumId(null);
    setTitle('');
    setEventDate('');
    setDescription('');
    setCoverUrl('');
  };

  const handleEditAlbum = (album: GalleryAlbum) => {
    setEditingAlbumId(album.id);
    setTitle(album.title_np);
    setEventDate(album.event_date_bs);
    setDescription(album.description_np);
    setCoverUrl(album.cover_image_url);
  };

  const handleSaveAlbum = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    const payload = {
      title_np: title,
      event_date_bs: eventDate,
      description_np: description,
      cover_image_url: coverUrl,
    };

    try {
      if (editingAlbumId) {
        await adminUpdate('gallery_albums', { id: editingAlbumId, ...payload });
        setSuccess('एल्बम अद्यावधिक गरियो।');
      } else {
        const created = await adminCreate<GalleryAlbum>('gallery_albums', payload);
        setSelectedAlbumId(created.id);
        setSuccess('नयाँ एल्बम सिर्जना गरियो।');
      }
      resetAlbumForm();
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'सुरक्षित गर्न सकिएन।');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAlbum = async (id: string) => {
    if (!confirm('एल्बम र यस भित्रका सबै फोटोहरू मेटाउन चाहनुहुन्छ?')) return;
    try {
      await adminDelete('gallery_albums', id);
      if (selectedAlbumId === id) setSelectedAlbumId('');
      setSuccess('एल्बम मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'मेटाउन सकिएन।');
    }
  };

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedAlbumId) return;
    setError('');
    setSuccess('');
    setBulkUploading(true);

    try {
      const currentPhotosCount =
        albums.find((a) => a.id === selectedAlbumId)?.gallery_photos?.length ?? 0;

      const records: Array<{
        album_id: string;
        image_url: string;
        caption_np: string;
        display_order: number;
      }> = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('bucket', 'gallery');
        formData.append('folder', selectedAlbumId);

        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `${file.name} अपलोड असफल`);
        }

        records.push({
          album_id: selectedAlbumId,
          image_url: data.url,
          caption_np: defaultCaption.trim() || file.name.replace(/\.[^.]+$/, ''),
          display_order: currentPhotosCount + i + 1,
        });
      }

      await adminCreate('gallery_photos', records);
      setSuccess(`${records.length} फोटोहरू सफलतापूर्वक अपलोड गरियो।`);
      setDefaultCaption('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'फोटो अपलोड असफल भयो।');
    } finally {
      setBulkUploading(false);
    }
  };

  const handleUpdateCaption = async (photo: GalleryPhoto, caption: string) => {
    try {
      await adminUpdate('gallery_photos', { id: photo.id, caption_np: caption });
      setSuccess('फोटो क्याप्सन सुरक्षित गरियो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'क्याप्सन अद्यावधिक असफल।');
    }
  };

  const handleDeletePhoto = async (photoId: string) => {
    try {
      await adminDelete('gallery_photos', photoId);
      setSuccess('फोटो मेटाइयो।');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'फोटो मेटाउन सकिएन।');
    }
  };

  const selectedAlbum = albums.find((a) => a.id === selectedAlbumId) ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">
          फोटो ग्यालरी व्यवस्थापन
        </h2>
        <p className="text-sm text-slate-600">
          फोटो एल्बम सिर्जना गर्नुहोस् र एकैपटक धेरै फोटो तथा नेपाली क्याप्सन
          अपलोड गर्नुहोस्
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
        {/* Album Create/Edit */}
        <form
          onSubmit={handleSaveAlbum}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
        >
          <h3 className="text-lg font-extrabold text-[#1E3A8A]">
            {editingAlbumId ? 'एल्बम सम्पादन' : 'नयाँ एल्बम बनाउनुहोस्'}
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              एल्बमको शीर्षक <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              कार्यक्रम मिति (बि.सं.) <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              placeholder="२०८२ माघ २५"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              संक्षिप्त विवरण
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              कभर तस्बिर
            </label>
            <AdminFileUpload
              bucket="gallery"
              folder="covers"
              label="कभर फोटो अपलोड"
              currentUrl={coverUrl}
              onUploaded={setCoverUrl}
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#1E3A8A] text-white font-bold py-2.5 rounded-xl text-sm"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>{editingAlbumId ? 'अद्यावधिक गर्नुहोस्' : 'सिर्जना गर्नुहोस्'}</span>
            </button>
            {editingAlbumId && (
              <button
                type="button"
                onClick={resetAlbumForm}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
              >
                रद्द
              </button>
            )}
          </div>
        </form>

        {/* Albums & Bulk Photo Manager */}
        <div className="lg:col-span-8 space-y-6">
          {/* Album Selector List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-extrabold text-slate-900">
              एल्बमहरू ({albums.length})
            </h3>
            {loading ? (
              <p className="text-sm text-slate-500">लोड हुँदैछ...</p>
            ) : albums.length === 0 ? (
              <p className="text-sm text-slate-500">
                कुनै एल्बम छैन। बायाँतर्फको फारमबाट एल्बम बनाउनुहोस्।
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {albums.map((album) => {
                  const isSelected = album.id === selectedAlbumId;
                  return (
                    <div
                      key={album.id}
                      onClick={() => setSelectedAlbumId(album.id)}
                      className={`cursor-pointer rounded-xl border p-3.5 flex items-center justify-between gap-3 transition-all ${
                        isSelected
                          ? 'border-[#1E3A8A] bg-blue-50/60 ring-1 ring-[#1E3A8A]/20'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">
                          {album.title_np}
                        </h4>
                        <p className="text-xs text-slate-500">
                          {album.event_date_bs} •{' '}
                          {album.gallery_photos?.length ?? 0} फोटो
                        </p>
                      </div>
                      <div
                        className="flex items-center gap-1 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => handleEditAlbum(album)}
                          className="p-1.5 rounded-lg bg-white border border-slate-200 text-[#1E3A8A]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteAlbum(album.id)}
                          className="p-1.5 rounded-lg bg-red-50 text-[#B91C1C]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bulk Upload & Photo Grid for Selected Album */}
          {selectedAlbum && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Images className="w-5 h-5 text-[#B91C1C]" />
                  <div>
                    <h3 className="font-extrabold text-slate-900">
                      {selectedAlbum.title_np} — फोटो अपलोड
                    </h3>
                    <p className="text-xs text-slate-500">
                      एकैपटक धेरै फोटो छनौट गरी अपलोड गर्न सक्नुहुन्छ
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <input
                  type="text"
                  value={defaultCaption}
                  onChange={(e) => setDefaultCaption(e.target.value)}
                  placeholder="सबै फोटोको लागि साझा नेपाली क्याप्सन (ऐच्छिक)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <label className="inline-flex items-center justify-center gap-2 cursor-pointer bg-[#B91C1C] hover:bg-red-800 text-white font-bold text-sm px-5 py-2.5 rounded-xl shrink-0">
                  {bulkUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>अपलोड हुँदैछ...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>बहु-फोटो अपलोड गर्नुहोस्</span>
                    </>
                  )}
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    disabled={bulkUploading}
                    onChange={(e) => handleBulkUpload(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {(selectedAlbum.gallery_photos ?? []).map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.caption_np}
                      className="w-full h-36 object-cover"
                    />
                    <div className="p-2.5 space-y-2">
                      <input
                        type="text"
                        defaultValue={photo.caption_np}
                        onBlur={(e) => {
                          if (e.target.value !== photo.caption_np) {
                            handleUpdateCaption(photo, e.target.value);
                          }
                        }}
                        placeholder="नेपाली क्याप्सन..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="w-full text-xs font-bold text-[#B91C1C] bg-red-50 hover:bg-red-100 py-1.5 rounded-lg"
                      >
                        फोटो हटाउनुहोस्
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
