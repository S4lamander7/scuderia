import React, { useMemo, useState } from 'react';
import {
  Baby,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { HouseholdData, RecipeAudience, RecipeItem } from '../types';

interface RecipesDrawerProps {
  data: HouseholdData;
  initialRecipeId?: string | null;
  onClose: () => void;
  onAddRecipe: (recipe: Omit<RecipeItem, 'id'>) => void;
  onDeleteRecipe: (id: string) => void;
  onSendIngredientsToRestock: (ingredients: string[], category: 'Kitchen' | 'Baby Kitchen') => number;
}

export const RecipesDrawer: React.FC<RecipesDrawerProps> = ({
  data,
  initialRecipeId = null,
  onClose,
  onAddRecipe,
  onDeleteRecipe,
  onSendIngredientsToRestock,
}) => {
  const [audience, setAudience] = useState<RecipeAudience>('family');
  const [query, setQuery] = useState('');
  const [viewingId, setViewingId] = useState<string | null>(initialRecipeId);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add Recipe state
  const [title, setTitle] = useState('');
  const [newAudience, setNewAudience] = useState<RecipeAudience>('family');
  const [cookTime, setCookTime] = useState('20 min');
  const [ingredientsText, setIngredientsText] = useState('');
  const [steps, setSteps] = useState('');

  const familyCount = data.recipes.filter((r) => r.audience === 'family').length;
  const toddlerCount = data.recipes.filter((r) => r.audience === 'toddler').length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.recipes.filter((r) => {
      if (r.audience !== audience) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [data.recipes, audience, query]);

  const viewingRecipe = viewingId
    ? data.recipes.find((r) => r.id === viewingId) || null
    : null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ingredients = ingredientsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);
    onAddRecipe({
      title: title.trim(),
      audience: newAudience,
      cookTime: cookTime.trim() || undefined,
      ingredients: ingredients.length > 0 ? ingredients : ['Main ingredients'],
      steps: steps.trim() || undefined,
    });
    setTitle('');
    setIngredientsText('');
    setSteps('');
    setAudience(newAudience);
    setShowAdd(false);
  };

  const handleSendToRestock = (recipe: RecipeItem) => {
    const cat = recipe.audience === 'toddler' ? 'Baby Kitchen' : 'Kitchen';
    onSendIngredientsToRestock(recipe.ingredients, cat);
    setToast(`Sent ${recipe.ingredients.length} ingredients to Restock ✓`);
    setTimeout(() => setToast(null), 2600);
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
        {viewingRecipe ? (
          /* Recipe Detail View */
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setViewingId(null)}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
                All Recipes
              </button>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    onDeleteRecipe(viewingRecipe.id);
                    setViewingId(null);
                  }}
                  className="p-2 rounded-full"
                  style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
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

            <div>
              <span
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                {viewingRecipe.audience === 'toddler' ? 'Toddler / Baby Meal' : 'Family Meal'}
              </span>
              <h3 className="text-xl font-extrabold mt-2">{viewingRecipe.title}</h3>
              {viewingRecipe.cookTime && (
                <p className="text-xs mt-1 inline-flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                  <Clock className="w-3.5 h-3.5" />
                  {viewingRecipe.cookTime} · {viewingRecipe.ingredients.length} ingredients
                </p>
              )}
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

            <div className="p-4 rounded-3xl space-y-2.5" style={{ backgroundColor: 'var(--surface-soft)' }}>
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold uppercase tracking-wider">Ingredients</p>
                <button
                  onClick={() => handleSendToRestock(viewingRecipe)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                  }}
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Send to Restock
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {viewingRecipe.ingredients.map((ing, i) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 rounded-full text-xs font-semibold"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            {viewingRecipe.steps && (
              <div className="p-4 rounded-3xl space-y-1.5" style={{ backgroundColor: 'var(--surface-soft)' }}>
                <p className="text-xs font-extrabold uppercase tracking-wider">Notes & Steps</p>
                <p className="text-sm leading-relaxed whitespace-pre-line">
                  {viewingRecipe.steps}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* Recipe List View */
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xl font-extrabold">Recipes</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Family meals & toddler favorites
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setNewAudience(audience);
                    setShowAdd((s) => !s);
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-extrabold transition active:scale-95"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  Add recipe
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

            {/* Search */}
            <div className="relative">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search family meals or ingredients..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full text-xs font-medium outline-none"
                style={{ backgroundColor: 'var(--surface-soft)', color: 'var(--text)' }}
              />
            </div>

            {/* Family vs Toddler Segmented Bar */}
            <div
              className="p-1 rounded-full grid grid-cols-2 gap-1"
              style={{ backgroundColor: 'var(--surface-soft)' }}
            >
              <button
                onClick={() => setAudience('family')}
                className="py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition"
                style={{
                  backgroundColor:
                    audience === 'family' ? 'var(--primary)' : 'transparent',
                  color:
                    audience === 'family' ? 'var(--primary-text)' : 'var(--text-muted)',
                }}
              >
                <ChefHat className="w-3.5 h-3.5" />
                <span>Family Meal</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/25">
                  {familyCount}
                </span>
              </button>
              <button
                onClick={() => setAudience('toddler')}
                className="py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition"
                style={{
                  backgroundColor:
                    audience === 'toddler' ? 'var(--primary)' : 'transparent',
                  color:
                    audience === 'toddler' ? 'var(--primary-text)' : 'var(--text-muted)',
                }}
              >
                <Baby className="w-3.5 h-3.5" />
                <span>Toddler Meal</span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-white/25">
                  {toddlerCount}
                </span>
              </button>
            </div>

            {/* Add Recipe Form */}
            {showAdd && (
              <form
                onSubmit={handleCreate}
                className="p-4 rounded-3xl space-y-2.5"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <p className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--primary)' }}>
                  New Recipe
                </p>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Recipe title (e.g. Nasi Goreng Kampung)"
                  className="w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newAudience}
                    onChange={(e) => setNewAudience(e.target.value as RecipeAudience)}
                    className="px-3 py-2 rounded-2xl text-xs font-semibold outline-none"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                  >
                    <option value="family">Family Meal</option>
                    <option value="toddler">Toddler / Baby Meal</option>
                  </select>
                  <input
                    value={cookTime}
                    onChange={(e) => setCookTime(e.target.value)}
                    placeholder="Cook time (e.g. 20 min)"
                    className="px-3 py-2 rounded-2xl text-xs font-semibold outline-none"
                    style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="Ingredients (comma or new line separated)"
                  className="w-full px-3.5 py-2 rounded-2xl text-xs outline-none"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                />
                <textarea
                  rows={2}
                  value={steps}
                  onChange={(e) => setSteps(e.target.value)}
                  placeholder="Quick steps or notes (optional)"
                  className="w-full px-3.5 py-2 rounded-2xl text-xs outline-none"
                  style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-full text-xs font-extrabold"
                  style={{
                    backgroundColor: 'var(--primary)',
                    color: 'var(--primary-text)',
                  }}
                >
                  Save Recipe
                </button>
              </form>
            )}

            {/* Recipe Cards */}
            <div className="space-y-2.5">
              {filtered.length === 0 ? (
                <p className="text-center text-xs py-6" style={{ color: 'var(--text-muted)' }}>
                  No recipes match yet — tap + Add recipe!
                </p>
              ) : (
                filtered.map((rec) => (
                  <button
                    key={rec.id}
                    onClick={() => setViewingId(rec.id)}
                    className="w-full p-4 rounded-3xl flex items-center gap-3 text-left transition active:scale-[0.98]"
                    style={{ backgroundColor: 'var(--surface-soft)' }}
                  >
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      {rec.audience === 'toddler' ? (
                        <Baby className="w-5 h-5" />
                      ) : (
                        <ChefHat className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-extrabold truncate">{rec.title}</p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {rec.cookTime ? `${rec.cookTime} · ` : ''}
                        {rec.ingredients.length} ingredients
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--text-muted)' }} />
                  </button>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
