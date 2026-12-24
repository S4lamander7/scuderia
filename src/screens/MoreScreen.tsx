import React, { useState } from 'react';
import {
  Camera,
  ChefHat,
  CircleDollarSign,
  Heart,
  MessageCircle,
  NotebookPen,
  Receipt,
  Settings,
  ShieldCheck,
  Star,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { HouseholdData } from '../types';

interface MoreScreenProps {
  data: HouseholdData;
  onOpenBills: () => void;
  onOpenExpenses: () => void;
  onOpenKids: () => void;
  onOpenChat: () => void;
  onOpenSettings: () => void;
  onOpenMealPlanner: () => void;
  onOpenRecipes: () => void;
  onOpenMemories: () => void;
}

interface ModuleTile {
  id: string;
  title: string;
  desc: string;
  iconBg: string;
  iconColor: string;
  Icon: React.FC<{ className?: string }>;
  badge?: string;
  action?: () => void;
}

export const MoreScreen: React.FC<MoreScreenProps> = ({
  data,
  onOpenBills,
  onOpenExpenses,
  onOpenKids,
  onOpenChat,
  onOpenSettings,
  onOpenMealPlanner,
  onOpenRecipes,
  onOpenMemories,
}) => {
  const [previewMsg, setPreviewMsg] = useState<string | null>(null);

  const tiles: ModuleTile[] = [
    {
      id: 'expenses',
      title: 'Expenses',
      desc: 'Groceries, clinic, LHDN & receipts',
      iconBg: 'rgba(20, 184, 166, 0.14)',
      iconColor: '#14b8a6',
      Icon: Wallet,
      badge: 'Active',
      action: onOpenExpenses,
    },
    {
      id: 'bills',
      title: 'Bills',
      desc: 'Variable monthly bills & receipts',
      iconBg: 'rgba(249, 115, 22, 0.14)',
      iconColor: '#f97316',
      Icon: Receipt,
      badge: 'Active',
      action: onOpenBills,
    },
    {
      id: 'kids',
      title: 'Family & Kids',
      desc: `${data.members.length} member(s) · health & fever log`,
      iconBg: 'rgba(236, 72, 153, 0.14)',
      iconColor: '#ec4899',
      Icon: Star,
      badge: 'Active',
      action: onOpenKids,
    },
    {
      id: 'chat',
      title: 'Chat',
      desc: 'Private couple messages & pings',
      iconBg: 'rgba(245, 158, 11, 0.15)',
      iconColor: '#f59e0b',
      Icon: MessageCircle,
      badge: 'Active',
      action: onOpenChat,
    },
    {
      id: 'settings',
      title: 'Settings & OTA',
      desc: 'Themes, Light/Dark, profile & updates',
      iconBg: 'rgba(139, 92, 246, 0.15)',
      iconColor: '#8b5cf6',
      Icon: Settings,
      badge: 'Active',
      action: onOpenSettings,
    },
    {
      id: 'meal-planner',
      title: 'Meal Planner',
      desc: 'Weekly breakfast to dinner + Restock',
      iconBg: 'rgba(16, 185, 129, 0.14)',
      iconColor: '#10b981',
      Icon: UtensilsCrossed,
      badge: 'Active',
      action: onOpenMealPlanner,
    },
    {
      id: 'recipes',
      title: 'Recipes',
      desc: `${data.recipes.length} family & toddler recipes`,
      iconBg: 'rgba(234, 88, 12, 0.14)',
      iconColor: '#ea580c',
      Icon: ChefHat,
      badge: 'Active',
      action: onOpenRecipes,
    },
    {
      id: 'savings',
      title: 'Savings',
      desc: 'Shared money goals',
      iconBg: 'rgba(34, 197, 94, 0.14)',
      iconColor: '#22c55e',
      Icon: CircleDollarSign,
      badge: 'Phase 3',
    },
    {
      id: 'renewals',
      title: 'Renewals & Care',
      desc: 'Car, road tax, aircond & docs',
      iconBg: 'rgba(59, 130, 246, 0.14)',
      iconColor: '#3b82f6',
      Icon: ShieldCheck,
      badge: 'Phase 3',
    },
    {
      id: 'wishlist',
      title: 'Wishlist',
      desc: 'Travel, food & date-night plans',
      iconBg: 'rgba(244, 63, 94, 0.14)',
      iconColor: '#f43f5e',
      Icon: Heart,
      badge: 'Phase 4',
    },
    {
      id: 'notes',
      title: 'Notes',
      desc: 'Checklists, Wi-Fi & house info',
      iconBg: 'rgba(14, 165, 233, 0.14)',
      iconColor: '#0ea5e9',
      Icon: NotebookPen,
      badge: 'Phase 4',
    },
    {
      id: 'memories',
      title: 'Memories',
      desc: `${(data.memories || []).length} saved anniversary & family photos`,
      iconBg: 'rgba(168, 85, 247, 0.14)',
      iconColor: '#a855f7',
      Icon: Camera,
      badge: 'Active',
      action: onOpenMemories,
    },
  ];

  return (
    <div className="px-5 pb-28 space-y-4 safe-top-screen">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">More</h1>
        <p className="text-xs font-medium mt-0.5" style={{ color: 'var(--text-muted)' }}>
          All household modules — tap any Active card to open!
        </p>
      </div>

      {previewMsg && (
        <div
          className="rounded-2xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--primary-soft)',
            color: 'var(--primary)',
          }}
        >
          <span>{previewMsg}</span>
          <button onClick={() => setPreviewMsg(null)} className="font-extrabold">
            OK
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5">
        {tiles.map((tile) => {
          const isActive = tile.badge === 'Active';
          return (
            <button
              key={tile.id}
              onClick={() => {
                if (tile.action) {
                  tile.action();
                } else {
                  setPreviewMsg(
                    `${tile.title} is lined up for ${tile.badge} — tell me if you want it built next!`
                  );
                }
              }}
              className="card-surface rounded-[26px] p-4 text-left flex flex-col justify-between min-h-[132px] transition active:scale-[0.97]"
            >
              <div className="flex items-start justify-between gap-1">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: tile.iconBg, color: tile.iconColor }}
                >
                  <tile.Icon className="w-5 h-5" />
                </div>
                {tile.badge && (
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: isActive
                        ? 'var(--primary-soft)'
                        : 'var(--surface-soft)',
                      color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                    }}
                  >
                    {tile.badge}
                  </span>
                )}
              </div>

              <div className="mt-3">
                <p className="text-sm font-extrabold leading-tight">{tile.title}</p>
                <p
                  className="text-[11px] mt-1 leading-snug"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {tile.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
