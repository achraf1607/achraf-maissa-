import { useRef, useState } from 'react';
import { Camera, Plus, Trash2, Upload, X } from 'lucide-react';
import { api } from '../api';
import type { AppSettings, PhotoItem } from '../types';

interface PhotoGalleryProps {
  settings: AppSettings;
  photos: PhotoItem[];
  onPhotosChange: (photos: PhotoItem[]) => void;
}

export function PhotoGallery({ settings, photos, onPhotosChange }: PhotoGalleryProps) {
  const [filter, setFilter] = useState<'all' | 'maissa' | 'achraf' | 'together'>('all');
  const [lightbox, setLightbox] = useState<PhotoItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<'maissa' | 'achraf' | 'together'>('together');
  const [takenDate, setTakenDate] = useState(new Date().toISOString().slice(0, 10));
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = filter === 'all' ? photos : photos.filter((p) => p.category === filter);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadPhoto(file);
      setUrl(res.url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim()) return;
    const created = await api.createPhoto({
      title,
      caption,
      url,
      category,
      taken_date: takenDate,
    });
    onPhotosChange([created, ...photos]);
    setTitle('');
    setCaption('');
    setUrl('');
    setShowAdd(false);
  };

  const handleDelete = async (id: number) => {
    await api.deletePhoto(id);
    onPhotosChange(photos.filter((p) => p.id !== id));
    if (lightbox?.id === id) setLightbox(null);
  };

  return (
    <section className="love-card rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-strong)' }}>
            <Camera className="w-4 h-4" />
            <span>Our Memories</span>
          </div>
          <h2 className="font-serif-romantic text-3xl sm:text-4xl font-bold mt-0.5">
            {settings.partner2_name} & {settings.partner1_name} Photo Album
          </h2>
        </div>

        <button
          onClick={() => setShowAdd((s) => !s)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold text-white cursor-pointer"
          style={{ background: 'var(--accent)' }}
        >
          <Plus className="w-4 h-4" />
          Add Photo
        </button>
      </div>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: `All (${photos.length})` },
          { id: 'maissa', label: `${settings.partner2_name} 🇨🇳` },
          { id: 'achraf', label: `${settings.partner1_name} 🇲🇦` },
          { id: 'together', label: 'Us Together 💖' },
        ].map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                active ? 'text-white shadow-sm' : ''
              }`}
              style={{
                background: active ? 'var(--accent)' : 'var(--accent-soft)',
                color: active ? '#fff' : 'var(--accent-strong)',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Add photo form */}
      {showAdd && (
        <form
          onSubmit={handleAddPhoto}
          className="rounded-2xl p-4 border space-y-3"
          style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Photo title..."
              className="love-input rounded-xl px-3 py-2 text-sm"
              required
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as PhotoItem['category'])}
              className="love-input rounded-xl px-3 py-2 text-sm"
            >
              <option value="maissa">{settings.partner2_name}'s Photo</option>
              <option value="achraf">{settings.partner1_name}'s Photo</option>
              <option value="together">Us Together</option>
            </select>
            <input
              type="date"
              value={takenDate}
              onChange={(e) => setTakenDate(e.target.value)}
              className="love-input rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste image URL or upload a photo file →"
              className="love-input flex-1 rounded-xl px-3 py-2 text-sm"
              required
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent-strong)' }}
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload File'}
            </button>
          </div>

          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Sweet caption for this memory..."
            className="love-input w-full rounded-xl px-3 py-2 text-sm"
          />

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="text-xs px-3 py-1.5 cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              className="text-xs font-semibold text-white px-4 py-1.5 rounded-xl cursor-pointer"
              style={{ background: 'var(--accent)' }}
            >
              Save Photo
            </button>
          </div>
        </form>
      )}

      {/* Photo grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((photo) => (
          <div
            key={photo.id}
            className="rounded-2xl overflow-hidden border group flex flex-col transition-transform hover:-translate-y-1"
            style={{ background: 'var(--input-bg)', borderColor: 'var(--card-border)' }}
          >
            <div
              className="relative aspect-[4/3] overflow-hidden cursor-pointer bg-pink-50"
              onClick={() => setLightbox(photo)}
            >
              <img
                src={photo.url}
                alt={photo.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span
                className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-md"
                style={{ background: 'var(--badge-bg)', color: 'var(--badge-text)' }}
              >
                {photo.category === 'maissa'
                  ? settings.partner2_name
                  : photo.category === 'achraf'
                  ? settings.partner1_name
                  : 'Together'}
              </span>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-base">{photo.title}</h3>
                  <button
                    onClick={() => handleDelete(photo.id)}
                    className="p-1 rounded-lg opacity-40 hover:opacity-100 cursor-pointer"
                    title="Delete photo"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {photo.caption}
                </p>
              </div>
              <div className="text-[11px] font-mono-code" style={{ color: 'var(--text-secondary)' }}>
                {photo.taken_date}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="love-card rounded-3xl max-w-2xl w-full overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close photo"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={lightbox.url} alt={lightbox.title} className="w-full max-h-[65vh] object-contain bg-black/10" />
            <div className="p-5 space-y-1">
              <h3 className="font-serif-romantic text-2xl font-bold">{lightbox.title}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {lightbox.caption}
              </p>
              <div className="text-xs font-mono-code pt-1" style={{ color: 'var(--text-secondary)' }}>
                {lightbox.taken_date}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
