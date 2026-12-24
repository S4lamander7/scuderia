import React, { useState } from 'react';
import { Camera, Heart, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { compressImageFile } from '../lib/imageUtils';
import { HouseholdData, MemoryItem, MemoryTag } from '../types';
import { DatePickerField } from './DatePickerField';

interface MemoriesDrawerProps {
  data: HouseholdData;
  onClose: () => void;
  onAddMemory: (m: Omit<MemoryItem, 'id'>) => void;
  onDeleteMemory: (id: string) => void;
}

const TAGS: ('All' | MemoryTag)[] = [
  'All',
  'Anniversary',
  'Milestones',
  'Travel',
  'Date Night',
  'Family',
];

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

export const MemoriesDrawer: React.FC<MemoriesDrawerProps> = ({
  data,
  onClose,
  onAddMemory,
  onDeleteMemory,
}) => {
  const [filter, setFilter] = useState<'All' | MemoryTag>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [viewing, setViewing] = useState<MemoryItem | null>(null);

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(todayStr());
  const [tag, setTag] = useState<MemoryTag>('Anniversary');
  const [caption, setCaption] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string>('');
  const [compressing, setCompressing] = useState(false);

  const memories = data.memories || [];
  const filtered = memories.filter(
    (m) => filter === 'All' || m.tag === filter
  );

  const handlePhotoPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file, 960, 0.78);
      setImageDataUrl(compressed);
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageDataUrl) return;
    onAddMemory({
      title: title.trim(),
      date,
      tag,
      caption: caption.trim() || undefined,
      imageDataUrl,
      addedBy: data.profile.activeUser,
    });
    setTitle('');
    setCaption('');
    setImageDataUrl('');
    setShowAdd(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-4"
        style={{
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Memories</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Anniversaries, milestones & special moments
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowAdd((s) => !s)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-extrabold transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              Add
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full"
              style={{ backgroundColor: 'var(--surface-soft)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Add Memory Form */}
        {showAdd && (
          <form
            onSubmit={handleSave}
            className="p-4 rounded-3xl space-y-3"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--primary)' }}>
              Add Special Memory
            </p>

            <label
              className="block rounded-2xl overflow-hidden cursor-pointer border border-dashed text-center"
              style={{
                borderColor: 'var(--primary)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {imageDataUrl ? (
                <img
                  src={imageDataUrl}
                  alt="Preview"
                  className="w-full h-44 object-cover"
                />
              ) : (
                <div className="py-7 px-4 flex flex-col items-center gap-1.5" style={{ color: 'var(--primary)' }}>
                  <Camera className="w-6 h-6" />
                  <span className="text-xs font-bold">
                    {compressing ? 'Optimizing photo...' : 'Tap to choose a photo'}
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoPick}
                className="hidden"
              />
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g. 3rd Anniversary Dinner)"
              className="w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
            />

            <div className="grid grid-cols-2 gap-2">
              <DatePickerField
                value={date}
                onChange={setDate}
                className="px-3 py-2.5 rounded-2xl text-xs"
              />
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value as MemoryTag)}
                className="px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              >
                {TAGS.filter((t) => t !== 'All').map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short note or memory (optional)"
              className="w-full px-3.5 py-2 rounded-2xl text-xs outline-none"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
            />

            <button
              type="submit"
              disabled={!imageDataUrl || compressing}
              className="w-full py-2.5 rounded-full text-xs font-extrabold disabled:opacity-50"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              Save Memory
            </button>
          </form>
        )}

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {TAGS.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className="px-3 py-1.5 rounded-full text-xs font-bold shrink-0"
              style={{
                backgroundColor:
                  filter === t ? 'var(--primary)' : 'var(--surface-soft)',
                color:
                  filter === t ? 'var(--primary-text)' : 'var(--text-muted)',
              }}
            >
              {t}
            </button>
          ))}
        </div>

        {/* 2-Column Polaroid Gallery */}
        {filtered.length === 0 ? (
          <div
            className="rounded-3xl p-8 text-center space-y-2"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <ImageIcon
              className="w-8 h-8 mx-auto opacity-50"
              style={{ color: 'var(--primary)' }}
            />
            <p className="text-sm font-extrabold">Your gallery is waiting ✨</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Tap <strong>+ Add</strong> to save anniversary photos, milestones &
              favorite family moments.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map((m) => (
              <button
                key={m.id}
                onClick={() => setViewing(m)}
                className="rounded-3xl overflow-hidden text-left transition active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  border: '1px solid var(--border)',
                }}
              >
                <div className="relative h-36 w-full">
                  <img
                    src={m.imageDataUrl}
                    alt={m.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/55 text-white backdrop-blur-xs">
                    {m.tag}
                  </span>
                </div>
                <div className="p-2.5">
                  <p className="text-xs font-extrabold truncate">{m.title}</p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {m.date}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {viewing && (
        <div
          className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-xs flex items-center justify-center p-5"
          onClick={() => setViewing(null)}
        >
          <div
            className="w-full max-w-sm rounded-[28px] overflow-hidden"
            style={{ backgroundColor: 'var(--surface)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={viewing.imageDataUrl}
              alt={viewing.title}
              className="w-full max-h-[55vh] object-cover"
            />
            <div className="p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                    }}
                  >
                    {viewing.tag} · {viewing.date}
                  </span>
                  <h4 className="text-base font-extrabold mt-1">
                    {viewing.title}
                  </h4>
                </div>
                <button
                  onClick={() => {
                    onDeleteMemory(viewing.id);
                    setViewing(null);
                  }}
                  className="p-2 rounded-full"
                  style={{
                    backgroundColor: 'var(--surface-soft)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {viewing.caption && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {viewing.caption}
                </p>
              )}
              <button
                onClick={() => setViewing(null)}
                className="w-full py-2.5 rounded-full text-xs font-extrabold mt-1"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
