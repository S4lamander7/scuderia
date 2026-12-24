import React from 'react';
import { Calendar, CheckSquare, Home, LayoutGrid, ShoppingCart } from 'lucide-react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  swipeOffset?: number;
  onSelect: (tab: TabId) => void;
  restockCount: number;
}

const ITEMS: { id: TabId; label: string; Icon: React.FC<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'tasks', label: 'Tasks', Icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', Icon: Calendar },
  { id: 'restock', label: 'Restock', Icon: ShoppingCart },
  { id: 'more', label: 'More', Icon: LayoutGrid },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  swipeOffset = 0,
  onSelect,
  restockCount,
}) => {
  const activeIdx = Math.max(
    0,
    ITEMS.findIndex((i) => i.id === activeTab)
  );
  const clampedPos = Math.max(
    0,
    Math.min(ITEMS.length - 1, activeIdx + swipeOffset)
  );

  return (
    <div className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none safe-bottom-nav">
      <nav
        className="pointer-events-auto relative w-full max-w-md rounded-[28px] p-2 flex items-center justify-between backdrop-blur-md"
        style={{
          backgroundColor: 'var(--nav-bg)',
          border: '1px solid var(--border)',
          boxShadow: '0 14px 36px -8px rgba(0,0,0,0.18)',
        }}
      >
        {/* Sliding pill indicator that follows your finger swipe like Apex ∞! */}
        <div
          className="absolute top-2 bottom-2 left-2 rounded-[22px] pointer-events-none"
          style={{
            width: `calc((100% - 16px) / ${ITEMS.length})`,
            backgroundColor: 'var(--primary-soft)',
            transform: `translateX(${clampedPos * 100}%)`,
            transition:
              swipeOffset === 0
                ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
                : 'none',
          }}
        />

        {ITEMS.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onSelect(id)}
              className="relative z-10 flex-1 flex flex-col items-center justify-center py-2 px-1 rounded-[22px] transition-colors duration-200 active:scale-95"
              style={{
                color: active ? 'var(--primary)' : 'var(--text-muted)',
              }}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {id === 'restock' && restockCount > 0 && (
                  <span
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--primary)',
                      color: 'var(--primary-text)',
                    }}
                  >
                    {restockCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold mt-0.5 leading-tight">
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
