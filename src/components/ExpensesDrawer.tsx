import React, { useMemo, useState } from 'react';
import {
  Camera,
  ExternalLink,
  FileText,
  Plus,
  Receipt,
  Tag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { getGoogleToken, uploadReceiptToGoogleDrive } from '../lib/googleApis';
import {
  ExpenseCategory,
  ExpenseItem,
  HouseholdData,
  LhdnTag,
  PartnerRole,
} from '../types';

interface ExpensesDrawerProps {
  data: HouseholdData;
  onClose: () => void;
  onAddExpense: (ex: Omit<ExpenseItem, 'id'>) => void;
  onDeleteExpense: (id: string) => void;
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Groceries',
  'Clinic & Medical',
  'Kids & Baby',
  'Dining & Food',
  'Bills & Utilities',
  'Car & Petrol',
  'Household',
  'Other',
];

const LHDN_TAGS: LhdnTag[] = [
  'None',
  'Medical',
  'Lifestyle',
  'Childcare / Taska',
  'Breastfeeding / Baby',
  'SSPN / Education',
];

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

export const ExpensesDrawer: React.FC<ExpensesDrawerProps> = ({
  data,
  onClose,
  onAddExpense,
  onDeleteExpense,
}) => {
  const [filterCat, setFilterCat] = useState<'All' | 'LHDN' | ExpenseCategory>('All');
  const [showAdd, setShowAdd] = useState(false);
  const [previewImg, setPreviewImg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Groceries');
  const [date, setDate] = useState(todayStr());
  const [paidBy, setPaidBy] = useState<PartnerRole | 'shared'>(data.profile.activeUser);
  const [lhdnTag, setLhdnTag] = useState<LhdnTag>('None');
  const [note, setNote] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState<string | undefined>();
  const [receiptName, setReceiptName] = useState<string | undefined>();
  const [uploadingDrive, setUploadingDrive] = useState(false);

  const paidBillsTotal = useMemo(
    () => data.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0),
    [data.bills]
  );

  const expensesTotal = useMemo(
    () => data.expenses.reduce((s, e) => s + e.amount, 0),
    [data.expenses]
  );

  const lhdnTotal = useMemo(
    () =>
      data.expenses
        .filter((e) => e.lhdnTag !== 'None')
        .reduce((s, e) => s + e.amount, 0),
    [data.expenses]
  );

  const filtered = data.expenses.filter((e) => {
    if (filterCat === 'All') return true;
    if (filterCat === 'LHDN') return e.lhdnTag !== 'None';
    return e.category === filterCat;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!title.trim() || isNaN(num) || num <= 0) return;

    let driveLink: string | undefined;
    const token = getGoogleToken();
    if (receiptDataUrl && token) {
      setUploadingDrive(true);
      const subfolder =
        lhdnTag !== 'None'
          ? `LHDN - ${lhdnTag.replace(/\//g, '-')}`
          : date.slice(0, 7);
      const safeName = `${date}_${title
        .trim()
        .replace(/[^a-zA-Z0-9]+/g, '_')}_${data.profile.currency}${num.toFixed(0)}.jpg`;
      const uploaded = await uploadReceiptToGoogleDrive(
        token,
        receiptDataUrl,
        safeName,
        subfolder
      );
      if (uploaded?.webViewLink) {
        driveLink = uploaded.webViewLink;
      }
      setUploadingDrive(false);
    }

    onAddExpense({
      title: title.trim(),
      amount: num,
      category,
      date,
      paidBy,
      lhdnTag,
      note: note.trim() || undefined,
      receiptName,
      // If backed up to Google Drive, keep cloud payload lean by skipping huge inline base64
      receiptDataUrl: driveLink ? undefined : receiptDataUrl,
      driveLink,
    });
    setTitle('');
    setAmount('');
    setNote('');
    setReceiptDataUrl(undefined);
    setReceiptName(undefined);
    setShowAdd(false);
  };

  const payerName = (p: ExpenseItem['paidBy']) =>
    p === 'wife'
      ? data.profile.wifeName
      : p === 'husband'
      ? data.profile.husbandName
      : 'Shared';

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
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Expenses & Receipts</h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Groceries, clinic, LHDN reliefs & receipts
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Banner */}
        <div
          className="rounded-3xl p-4 space-y-2"
          style={{
            backgroundColor: 'var(--primary)',
            color: 'var(--primary-text)',
          }}
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold opacity-90">Total Spent (Bills + Expenses)</p>
              <p className="text-2xl font-extrabold mt-0.5">
                {data.profile.currency} {(paidBillsTotal + expensesTotal).toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => setShowAdd((s) => !s)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-extrabold bg-white transition active:scale-95"
              style={{ color: 'var(--primary)' }}
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              Add
            </button>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold opacity-90 pt-1">
            <span>Expenses: {data.profile.currency} {expensesTotal.toFixed(0)}</span>
            <span>·</span>
            <span>Paid Bills: {data.profile.currency} {paidBillsTotal.toFixed(0)}</span>
            <span>·</span>
            <span>LHDN: {data.profile.currency} {lhdnTotal.toFixed(0)}</span>
          </div>
        </div>

        {/* Add Expense Form */}
        {showAdd && (
          <form
            onSubmit={handleSave}
            className="p-4 rounded-3xl space-y-2.5"
            style={{ backgroundColor: 'var(--surface-soft)' }}
          >
            <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--primary)' }}>
              Log New Expense
            </p>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Jaya Grocer / Klinik / Petrol"
              className="w-full px-3.5 py-2.5 rounded-2xl text-sm font-medium outline-none"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Amount (${data.profile.currency})`}
                className="px-3.5 py-2.5 rounded-2xl text-sm font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select
                value={lhdnTag}
                onChange={(e) => setLhdnTag(e.target.value as LhdnTag)}
                className="px-3 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              >
                {LHDN_TAGS.map((t) => (
                  <option key={t} value={t}>
                    {t === 'None' ? 'No LHDN tag' : `LHDN: ${t}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(['wife', 'husband', 'shared'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPaidBy(p)}
                  className="py-2 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor:
                      paidBy === p ? 'var(--primary)' : 'var(--surface)',
                    color: paidBy === p ? 'var(--primary-text)' : 'var(--text)',
                  }}
                >
                  {payerName(p)}
                </button>
              ))}
            </div>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note"
              className="w-full px-3.5 py-2 rounded-2xl text-xs outline-none"
              style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
            />

            {/* Receipt Photo Upload */}
            <label
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-bold cursor-pointer border border-dashed"
              style={{
                borderColor: 'var(--primary)',
                color: 'var(--primary)',
                backgroundColor: 'var(--surface)',
              }}
            >
              <Camera className="w-4 h-4" />
              <span>{receiptName ? `Receipt attached: ${receiptName}` : 'Snap / Attach Receipt Photo'}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={uploadingDrive}
              className="w-full py-2.5 rounded-full text-sm font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              {uploadingDrive ? 'Uploading Receipt to Google Drive...' : 'Save Expense'}
            </button>
          </form>
        )}

        {/* Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'LHDN', ...EXPENSE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              className="px-3 py-1.5 rounded-full text-xs font-bold shrink-0"
              style={{
                backgroundColor:
                  filterCat === cat ? 'var(--primary)' : 'var(--surface-soft)',
                color:
                  filterCat === cat ? 'var(--primary-text)' : 'var(--text-muted)',
              }}
            >
              {cat === 'LHDN' ? '🏷️ LHDN Tax' : cat}
            </button>
          ))}
        </div>

        {/* Expenses List */}
        <div className="space-y-2.5">
          {filtered.length === 0 ? (
            <p className="text-center text-xs py-6" style={{ color: 'var(--text-muted)' }}>
              No expenses in this category yet.
            </p>
          ) : (
            filtered.map((ex) => (
              <div
                key={ex.id}
                className="p-3.5 rounded-2xl flex items-start gap-3"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  <Receipt className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold truncate">{ex.title}</p>
                    <p className="text-sm font-extrabold shrink-0" style={{ color: 'var(--primary)' }}>
                      {data.profile.currency} {ex.amount.toFixed(2)}
                    </p>
                  </div>
                  <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {ex.category} · {ex.date} · {payerName(ex.paidBy)}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                    {ex.lhdnTag !== 'None' && (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        <Tag className="w-2.5 h-2.5" />
                        LHDN: {ex.lhdnTag}
                      </span>
                    )}
                    {ex.driveLink && (
                      <a
                        href={ex.driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'rgba(16, 185, 129, 0.14)',
                          color: '#10b981',
                        }}
                      >
                        <ExternalLink className="w-2.5 h-2.5" />
                        Google Drive
                      </a>
                    )}
                    {ex.receiptDataUrl && (
                      <button
                        onClick={() => setPreviewImg(ex.receiptDataUrl!)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)',
                        }}
                      >
                        <FileText className="w-2.5 h-2.5" />
                        View Receipt
                      </button>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => onDeleteExpense(ex.id)}
                  className="p-1.5 opacity-55 hover:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Receipt Image Lightbox */}
      {previewImg && (
        <div
          className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-5"
          onClick={() => setPreviewImg(null)}
        >
          <img
            src={previewImg}
            alt="Receipt"
            className="max-w-full max-h-[82vh] rounded-2xl shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
