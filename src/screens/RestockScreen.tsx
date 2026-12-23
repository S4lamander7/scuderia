import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { HouseholdData, RestockCategory, RestockItem } from '../types';

interface RestockScreenProps {
  data: HouseholdData;
  onAdd: (item: Omit<RestockItem, 'id'>) => void;
  onUpdate: (id: string, patch: Partial<RestockItem>) => void;
  onDelete: (id: string) => void;
  onClearChecked: () => void;
}

const CATEGORIES: ('All' | RestockCategory)[] = [
  'All',
  'Toddler',
  'Baby Kitchen',
  'Kitchen',
  'Household',
  'Other',
];

const QUICK_STAPLES: { name: string; category: RestockCategory; qty: string }[] = [
  { name: 'Diapers', category: 'Toddler', qty: '1 pack' },
  { name: 'Wipes', category: 'Toddler', qty: '2 packs' },
  { name: 'Fresh Milk', category: 'Baby Kitchen', qty: '2 bottles' },
  { name: 'Eggs (Gred A)', category: 'Kitchen', qty: '1 tray' },
  { name: 'Rice', category: 'Kitchen', qty: '5 kg' },
  { name: 'Toddler Snacks', category: 'Toddler', qty: '2 packs' },
];

export const RestockScreen: React.FC<RestockScreenProps> = ({
  data,
  onAdd,
  onUpdate,
  onDelete,
  onClearChecked,
}) => {
  const [filter, setFilter] = useState<'All' | RestockCategory>('All');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<RestockCategory>('Kitchen');
  const [qty, setQty] = useState('1 pack');
  const [storeNote, setStoreNote] = useState('');

  const filtered = data.restock.filter(
    (item) => filter === 'All' || item.category === filter
  );
  const activeItems = filtered.filter((i) => !i.checked);
  const checkedItems = filtered.filter((i) => i.checked);

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setCategory(filter === 'All' ? 'Kitchen' : filter);
    setQty('1 pack');
    setStoreNote('');
    setShowModal(true);
  };

  const openEdit = (item: RestockItem) => {
    setEditingId(item.id);
    setName(item.name);
    setCategory(item.category);
    setQty(item.qty);
    setStoreNote(item.storeNote || '');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId) {
      onUpdate(editingId, {
        name: name.trim(),
        category,
        qty: qty.trim() || '1',
        storeNote: storeNote.trim() || undefined,
      });
    } else {
      onAdd({
        name: name.trim(),
        category,
        qty: qty.trim() || '1',
        storeNote: storeNote.trim() || undefined,
        checked: false,
      });
    }
    setShowModal(false);
  };

  return (
    <div className="px-5 pb-28 space-y-4 safe-top-screen">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Restock</h1>
          <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Shared shopping & toddler essentials
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-extrabold transition active:scale-95"
          style={{
            backgroundColor: 'var(--primary)',
            color: 'var(--primary-text)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          Add item
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className="px-4 py-2 rounded-full text-xs font-bold shrink-0 transition active:scale-95"
              style={{
                backgroundColor: active ? 'var(--primary)' : 'var(--surface)',
                color: active ? 'var(--primary-text)' : 'var(--text)',
                border: active ? '1px solid transparent' : '1px solid var(--border)',
              }}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Quick Add Row */}
      <div>
        <p className="text-xs font-bold mb-2" style={{ color: 'var(--text-muted)' }}>
          Quick add
        </p>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {QUICK_STAPLES.map((staple) => (
            <button
              key={staple.name}
              onClick={() =>
                onAdd({
                  name: staple.name,
                  category: staple.category,
                  qty: staple.qty,
                  checked: false,
                })
              }
              className="px-3.5 py-2 rounded-full text-xs font-bold shrink-0 transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              + {staple.name}
            </button>
          ))}
        </div>
      </div>

      {/* Active Items */}
      <div className="space-y-2.5">
        {activeItems.length === 0 ? (
          <div className="card-surface rounded-3xl p-6 text-center">
            <p className="text-sm font-bold">Shopping list is empty! 🎉</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              Tap Quick add or + Add item when something runs low.
            </p>
          </div>
        ) : (
          activeItems.map((item) => (
            <div
              key={item.id}
              className="card-surface rounded-3xl px-4 py-3.5 flex items-center gap-3"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold truncate">{item.name}</p>
                <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.category} · {item.qty}
                  {item.storeNote ? ` · ${item.storeNote}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => openEdit(item)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition active:scale-90"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition active:scale-90"
                  style={{
                    backgroundColor: 'var(--surface-soft)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onUpdate(item.id, { checked: true })}
                  className="w-7 h-7 rounded-full border-2 flex items-center justify-center transition active:scale-90"
                  style={{ borderColor: 'var(--border)' }}
                />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Checked Items */}
      {checkedItems.length > 0 && (
        <div className="pt-2 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
              In Cart ({checkedItems.length})
            </p>
            <button
              onClick={onClearChecked}
              className="text-xs font-bold"
              style={{ color: 'var(--primary)' }}
            >
              Clear checked
            </button>
          </div>
          {checkedItems.map((item) => (
            <div
              key={item.id}
              className="card-surface rounded-3xl px-4 py-3 flex items-center gap-3 opacity-60"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold line-through truncate">
                  {item.name}
                </p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {item.category} · {item.qty}
                </p>
              </div>
              <button
                onClick={() => onUpdate(item.id, { checked: false })}
                className="w-7 h-7 rounded-full flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[30px] p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {editingId ? 'Edit Item' : 'Add to Restock'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Item name (e.g. Arla Cream Cheese)"
              className="w-full px-4 py-3 rounded-2xl text-sm font-medium outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RestockCategory)}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Qty (e.g. 2 packs)"
                className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              />
            </div>

            <input
              value={storeNote}
              onChange={(e) => setStoreNote(e.target.value)}
              placeholder="Optional store or brand (e.g. Supermarket)"
              className="w-full px-4 py-2.5 rounded-2xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />

            <button
              type="submit"
              className="w-full py-3 rounded-full text-sm font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              {editingId ? 'Save Changes' : 'Add to List'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
