import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Dices,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { HouseholdData, MealSlot, PlannedMeal, RecipeItem } from '../types';

interface MealPlannerDrawerProps {
  data: HouseholdData;
  onClose: () => void;
  onSetPlannedMeal: (
    dateIso: string,
    slot: MealSlot,
    meal: PlannedMeal | null
  ) => void;
  onSendToRestock: (ingredients: string[]) => number;
  onOpenRecipe: (recipeId: string) => void;
}

const SLOTS: { id: MealSlot; label: string; dot: string }[] = [
  { id: 'breakfast', label: 'Breakfast', dot: '#f97316' },
  { id: 'lunch', label: 'Lunch', dot: '#ec4899' },
  { id: 'snack', label: 'Snack', dot: '#10b981' },
  { id: 'dinner', label: 'Dinner', dot: '#3b82f6' },
];

const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;

export const MealPlannerDrawer: React.FC<MealPlannerDrawerProps> = ({
  data,
  onClose,
  onSetPlannedMeal,
  onSendToRestock,
  onOpenRecipe,
}) => {
  const [weekOffset, setWeekOffset] = useState(0);
  const [pickingSlot, setPickingSlot] = useState<{
    dateIso: string;
    slot: MealSlot;
    dayLabel: string;
  } | null>(null);
  const [customMealInput, setCustomMealInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [spinnerPick, setSpinnerPick] = useState<RecipeItem | null>(null);

  const todayIso = toIso(new Date());

  const weekDays = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - now.getDay() + weekOffset * 7); // Sunday
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const iso = toIso(d);
      const plan = data.mealPlan[iso] || {};
      const filledCount = SLOTS.filter((s) => !!plan[s.id]).length;
      return {
        iso,
        shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
        longDay: d.toLocaleDateString('en-US', { weekday: 'long' }),
        dayNum: d.getDate(),
        shortDate: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
        isToday: iso === todayIso,
        plan,
        filledCount,
      };
    });
  }, [weekOffset, data.mealPlan, todayIso]);

  const weekRangeLabel = `${weekDays[0].shortDate} – ${weekDays[6].shortDate}`;

  const weekSummary = useMemo(() => {
    let mealsPlanned = 0;
    const ingredients: string[] = [];
    for (const day of weekDays) {
      for (const s of SLOTS) {
        const m = day.plan[s.id];
        if (!m) continue;
        mealsPlanned += 1;
        if (m.recipeId) {
          const rec = data.recipes.find((r) => r.id === m.recipeId);
          if (rec) ingredients.push(...rec.ingredients);
        }
      }
    }
    const uniqueIngredients = Array.from(
      new Set(ingredients.map((i) => i.trim()).filter(Boolean))
    );
    return { mealsPlanned, uniqueIngredients };
  }, [weekDays, data.recipes]);

  const handleSendWeekToRestock = () => {
    if (weekSummary.uniqueIngredients.length === 0) {
      setToast('Pick at least one saved recipe first!');
      setTimeout(() => setToast(null), 2500);
      return;
    }
    onSendToRestock(weekSummary.uniqueIngredients);
    setToast(
      `Sent ${weekSummary.uniqueIngredients.length} weekly ingredients to Restock ✓`
    );
    setTimeout(() => setToast(null), 2800);
  };

  const handleSpinDinner = () => {
    if (data.recipes.length === 0) return;
    const idx = Math.floor(Math.random() * data.recipes.length);
    setSpinnerPick(data.recipes[idx]);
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
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xl font-extrabold">Meal Planner</h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {weekSummary.mealsPlanned} meals planned · tap bowl to pick
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleSpinDinner}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-extrabold transition active:scale-95"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              <Dices className="w-3.5 h-3.5" />
              What to eat?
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

        {/* Dinner Spinner Result */}
        {spinnerPick && (
          <div
            className="p-4 rounded-3xl space-y-2.5"
            style={{
              backgroundColor: 'var(--primary-soft)',
              border: '1px solid var(--primary)',
            }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold" style={{ color: 'var(--primary)' }}>
                🎲 Today&apos;s Pick: {spinnerPick.title}
              </p>
              <button onClick={() => setSpinnerPick(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onSetPlannedMeal(todayIso, 'dinner', {
                    recipeId: spinnerPick.id,
                    customTitle: spinnerPick.title,
                  });
                  setSpinnerPick(null);
                  setToast(`Set ${spinnerPick.title} for Today's Dinner ✓`);
                  setTimeout(() => setToast(null), 2500);
                }}
                className="flex-1 py-2 rounded-full text-xs font-extrabold"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                Set for Tonight&apos;s Dinner
              </button>
              <button
                onClick={handleSpinDinner}
                className="px-3.5 py-2 rounded-full text-xs font-bold"
                style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
              >
                Spin again
              </button>
            </div>
          </div>
        )}

        {/* Week Selector */}
        <div
          className="rounded-full px-3 py-2 flex items-center justify-between"
          style={{ backgroundColor: 'var(--surface-soft)' }}
        >
          <button
            onClick={() => setWeekOffset((w) => w - 1)}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-extrabold">{weekRangeLabel}</span>
          <button
            onClick={() => setWeekOffset((w) => w + 1)}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--primary-soft)', color: 'var(--primary)' }}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Day Pill Strip */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {weekDays.map((d) => (
            <div key={d.iso} className="flex flex-col items-center gap-1">
              <span
                className="text-[10px] font-bold"
                style={{ color: d.isToday ? 'var(--primary)' : 'var(--text-muted)' }}
              >
                {d.shortDay}
              </span>
              <div
                className="w-10 h-12 rounded-full flex flex-col items-center justify-center gap-0.5 text-xs font-extrabold"
                style={{
                  backgroundColor: d.isToday
                    ? 'var(--primary)'
                    : 'var(--surface-soft)',
                  color: d.isToday ? 'var(--primary-text)' : 'var(--text)',
                }}
              >
                <span>{d.dayNum}</span>
                {d.filledCount > 0 && (
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{
                      backgroundColor: d.isToday
                        ? 'var(--primary-text)'
                        : 'var(--primary)',
                    }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Smart Bridge: Send Weekly Ingredients to Restock */}
        <div
          className="p-3.5 rounded-3xl flex items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--surface-soft)' }}
        >
          <span className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
            {weekSummary.uniqueIngredients.length} recipe ingredients this week
          </span>
          <button
            onClick={handleSendWeekToRestock}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold shrink-0 transition active:scale-95"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.16)',
              color: '#10b981',
            }}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Send to Restock
          </button>
        </div>

        {toast && (
          <div
            className="rounded-2xl px-4 py-2.5 text-xs font-bold"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.14)',
              color: '#10b981',
            }}
          >
            {toast}
          </div>
        )}

        {/* Daily Meal Cards */}
        <div className="space-y-3">
          {weekDays.map((day) => (
            <div
              key={day.iso}
              className="rounded-[26px] p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--surface-soft)',
                border: day.isToday
                  ? '2px solid var(--primary)'
                  : '1px solid var(--border)',
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold">{day.longDay}</span>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    {day.shortDate}
                  </span>
                  {day.isToday && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)',
                      }}
                    >
                      Today
                    </span>
                  )}
                </div>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'rgba(16, 185, 129, 0.14)',
                    color: '#10b981',
                  }}
                >
                  {day.filledCount}/4
                </span>
              </div>

              <div className="space-y-2 pt-1">
                {SLOTS.map((slot) => {
                  const meal = day.plan[slot.id];
                  return (
                    <div
                      key={slot.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: slot.dot }}
                        />
                        <span
                          className="w-16 shrink-0 font-semibold"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          {slot.label}
                        </span>
                        <span
                          className={`truncate ${
                            meal ? 'font-bold' : 'opacity-50'
                          }`}
                        >
                          {meal ? meal.customTitle : 'Optional'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {meal?.recipeId && (
                          <button
                            onClick={() => onOpenRecipe(meal.recipeId!)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            <BookOpen className="w-3 h-3" />
                            View
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setCustomMealInput(meal?.customTitle || '');
                            setPickingSlot({
                              dateIso: day.iso,
                              slot: slot.id,
                              dayLabel: `${day.longDay} · ${slot.label}`,
                            });
                          }}
                          className="w-7 h-7 rounded-full flex items-center justify-center transition active:scale-90"
                          style={{
                            backgroundColor: 'var(--primary-soft)',
                            color: 'var(--primary)',
                          }}
                          title="Pick recipe"
                        >
                          <ChefHat className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pick Recipe Modal */}
      {pickingSlot && (
        <div
          className="fixed inset-0 z-60 bg-black/60 flex items-end justify-center p-4"
          onClick={() => setPickingSlot(null)}
        >
          <div
            className="w-full max-w-md max-h-[72vh] overflow-y-auto no-scrollbar rounded-[30px] p-5 space-y-3"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-extrabold">{pickingSlot.dayLabel}</h4>
              <button
                onClick={() => setPickingSlot(null)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Custom Meal */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customMealInput.trim()) return;
                onSetPlannedMeal(pickingSlot.dateIso, pickingSlot.slot, {
                  customTitle: customMealInput.trim(),
                });
                setPickingSlot(null);
              }}
              className="flex items-center gap-2"
            >
              <input
                value={customMealInput}
                onChange={(e) => setCustomMealInput(e.target.value)}
                placeholder="Type quick meal (e.g. Tapau / Eat out)"
                className="flex-1 px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text)' }}
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-2xl text-xs font-extrabold"
                style={{
                  backgroundColor: 'var(--primary)',
                  color: 'var(--primary-text)',
                }}
              >
                Set
              </button>
            </form>

            {/* Saved Recipes */}
            <p className="text-[11px] font-bold uppercase tracking-wider pt-1" style={{ color: 'var(--text-muted)' }}>
              Or pick a saved recipe
            </p>
            <div className="space-y-2">
              {data.recipes.map((rec) => (
                <button
                  key={rec.id}
                  onClick={() => {
                    onSetPlannedMeal(pickingSlot.dateIso, pickingSlot.slot, {
                      recipeId: rec.id,
                      customTitle: rec.title,
                    });
                    setPickingSlot(null);
                  }}
                  className="w-full p-3 rounded-2xl text-left flex items-center justify-between transition active:scale-98"
                  style={{ backgroundColor: 'var(--surface-soft)' }}
                >
                  <div>
                    <p className="text-xs font-extrabold">{rec.title}</p>
                    <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {rec.audience === 'toddler' ? 'Toddler' : 'Family'} · {rec.ingredients.length} ingredients
                    </p>
                  </div>
                  <span className="text-xs font-bold" style={{ color: 'var(--primary)' }}>
                    Pick
                  </span>
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                onSetPlannedMeal(pickingSlot.dateIso, pickingSlot.slot, null);
                setPickingSlot(null);
              }}
              className="w-full py-2.5 rounded-full text-xs font-bold inline-flex items-center justify-center gap-1"
              style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text-muted)' }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear this slot
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
