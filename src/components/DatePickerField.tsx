import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (val: string) => void;
  className?: string;
  placeholder?: string;
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function formatDisplay(iso: string) {
  if (!iso) return 'Select date';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  value,
  onChange,
  className = '',
  placeholder = 'Select date',
}) => {
  const [open, setOpen] = useState(false);

  const initialParts = useMemo(() => {
    const [y, m] = (value || '').split('-').map(Number);
    const now = new Date();
    return {
      year: y || now.getFullYear(),
      month: m ? m - 1 : now.getMonth(),
    };
  }, [value]);

  const [viewYear, setViewYear] = useState(initialParts.year);
  const [viewMonth, setViewMonth] = useState(initialParts.month);

  const openModal = () => {
    setViewYear(initialParts.year);
    setViewMonth(initialParts.month);
    setOpen(true);
  };

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const arr: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= totalDays; d++) arr.push(d);
    return arr;
  }, [viewYear, viewMonth]);

  const years = useMemo(() => {
    const cur = new Date().getFullYear();
    const list: number[] = [];
    for (let y = cur + 5; y >= 1970; y--) list.push(y);
    return list;
  }, []);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const pickDay = (day: number) => {
    const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
      day
    ).padStart(2, '0')}`;
    onChange(iso);
    setOpen(false);
  };

  const pickToday = () => {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;
    onChange(iso);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={`flex items-center justify-between gap-2 text-left transition active:scale-[0.98] ${className}`}
        style={{
          backgroundColor: 'var(--surface-soft)',
          color: 'var(--text)',
        }}
      >
        <span className="truncate font-semibold">
          {value ? formatDisplay(value) : placeholder}
        </span>
        <CalendarIcon
          className="w-3.5 h-3.5 shrink-0 opacity-70"
          style={{ color: 'var(--primary)' }}
        />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-xs flex items-center justify-center p-5"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xs rounded-[28px] p-5 space-y-4"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              boxShadow: '0 20px 50px -12px rgba(0,0,0,0.35)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header with fast Month & Year selectors */}
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5">
                <select
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                  className="text-xs font-extrabold px-2 py-1.5 rounded-xl outline-none"
                  style={{
                    backgroundColor: 'var(--surface-soft)',
                    color: 'var(--text)',
                  }}
                >
                  {MONTHS.map((m, idx) => (
                    <option key={m} value={idx}>
                      {m.slice(0, 3)}
                    </option>
                  ))}
                </select>
                <select
                  value={viewYear}
                  onChange={(e) => setViewYear(Number(e.target.value))}
                  className="text-xs font-extrabold px-2 py-1.5 rounded-xl outline-none"
                  style={{
                    backgroundColor: 'var(--surface-soft)',
                    color: 'var(--text)',
                  }}
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={nextMonth}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Weekday labels */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span
                  key={i}
                  className="text-[11px] font-bold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d}
                </span>
              ))}
            </div>

            {/* Day Grid */}
            <div className="grid grid-cols-7 gap-1 text-center">
              {cells.map((day, i) => {
                if (!day) return <div key={i} />;
                const iso = `${viewYear}-${String(viewMonth + 1).padStart(
                  2,
                  '0'
                )}-${String(day).padStart(2, '0')}`;
                const selected = iso === value;
                return (
                  <button
                    key={iso}
                    type="button"
                    onClick={() => pickDay(day)}
                    className="w-9 h-9 mx-auto rounded-full text-xs font-bold flex items-center justify-center transition active:scale-90"
                    style={{
                      backgroundColor: selected
                        ? 'var(--primary)'
                        : 'transparent',
                      color: selected ? 'var(--primary-text)' : 'var(--text)',
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between pt-2 border-t"
              style={{ borderColor: 'var(--border)' }}
            >
              <button
                type="button"
                onClick={pickToday}
                className="text-xs font-extrabold px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text-muted)',
                }}
              >
                <X className="w-3.5 h-3.5" />
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
