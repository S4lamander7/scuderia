import { useEffect, useState } from 'react';
import {
  ActivityNotification,
  ActivityType,
  AppearanceMode,
  BillItem,
  CalendarEvent,
  ExpenseItem,
  FamilyMember,
  HouseholdData,
  HouseholdProfile,
  MedLogEntry,
  MealSlot,
  MemoryItem,
  PartnerRole,
  PlannedMeal,
  RecipeItem,
  RestockItem,
  TaskItem,
  ThemeId,
} from '../types';

const STORAGE_KEY = 'scuderia_household_v3';

const todayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const advanceRecurrenceDate = (
  dueDate: string,
  recurrence: TaskItem['recurrence']
): string => {
  const today = todayStr();
  // Always roll forward from at least today so overdue daily/weekly chores don't require double-ticking!
  const baseIso = dueDate > today ? dueDate : today;
  const [y, m, d] = baseIso.split('-').map((n) => parseInt(n, 10));
  const dt = new Date(y, (m || 1) - 1, d || 1);
  if (recurrence === 'daily') {
    dt.setDate(dt.getDate() + 1);
  } else if (recurrence === 'weekly') {
    dt.setDate(dt.getDate() + 7);
  } else if (recurrence === 'monthly') {
    const origDay = dt.getDate();
    dt.setMonth(dt.getMonth() + 1, 1);
    const maxDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    dt.setDate(Math.min(origDay, maxDay));
  }
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
};

const addDaysStr = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export function calcAgeLabel(dob: string): string {
  if (!dob) return '';
  const birth = new Date(dob);
  const now = new Date();
  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());
  if (now.getDate() < birth.getDate()) months -= 1;
  if (months < 0) return 'Newborn';
  if (months < 24) return `${months} mo`;
  const yrs = Math.floor(months / 12);
  return `${yrs} yrs`;
}

export const createInitialData = (): HouseholdData => ({
  profile: {
    appName: 'Scuderia',
    wifeName: 'Partner 1',
    husbandName: 'Partner 2',
    activeUser: 'husband',
    togetherSince: '2022-01-01',
    currency: 'RM',
    monthlyBudget: 3000,
    kidsEnabled: true,
  },
  theme: 'pastel',
  appearance: 'auto',
  tasks: [
    {
      id: 't1',
      title: 'Wash & hang laundry',
      assignee: 'husband',
      dueDate: todayStr(),
      note: 'Weekly household chore',
      category: 'home',
      recurrence: 'weekly',
      done: false,
    },
    {
      id: 't2',
      title: 'Take out kitchen trash',
      assignee: 'both',
      dueDate: todayStr(),
      category: 'home',
      recurrence: 'daily',
      done: false,
    },
  ],
  bills: [
    {
      id: 'b1',
      title: 'Electricity Bill',
      amount: 180,
      dueDay: 15,
      category: 'utilities',
      isVariable: true,
      paid: false,
      note: 'Varies monthly',
    },
    {
      id: 'b2',
      title: 'Home Internet / Fibre',
      amount: 149,
      dueDay: 20,
      category: 'utilities',
      isVariable: false,
      paid: false,
    },
  ],
  expenses: [
    {
      id: 'ex1',
      title: 'Weekly Groceries',
      amount: 145.0,
      category: 'Groceries',
      date: todayStr(),
      paidBy: 'shared',
      lhdnTag: 'None',
      note: 'Fresh produce & pantry staples',
    },
  ],
  restock: [
    {
      id: 'r1',
      name: 'Fresh Milk',
      category: 'Kitchen',
      qty: '2 bottles',
      checked: false,
    },
    {
      id: 'r2',
      name: 'Eggs',
      category: 'Kitchen',
      qty: '1 tray',
      checked: false,
    },
    {
      id: 'r3',
      name: 'Diapers',
      category: 'Toddler',
      qty: '1 pack',
      checked: false,
    },
  ],
  events: [
    {
      id: 'e1',
      title: 'Family Dinner Night',
      date: todayStr(),
      time: '19:30',
      notes: 'Quality time together!',
      category: 'couple',
      reminder: true,
    },
  ],
  members: [
    {
      id: 'mem1',
      name: 'Little One',
      relation: 'Daughter',
      dob: '2024-06-01',
      allergies: 'None known',
      clinicName: 'Family Clinic',
      nextCheckup: 'Routine checkup',
      medLogs: [],
    },
  ],
  recipes: [
    {
      id: 'rec1',
      title: 'Mee Wantan Kicap',
      audience: 'family',
      cookTime: '15-20 min',
      ingredients: [
        'Mee wantan',
        'Kicap manis',
        'Kicap cair',
        'Sos tiram',
        'Bawang putih',
        'Minyak bijan',
        'Isi ayam',
        'Sawi',
      ],
      steps: 'Blanch mee wantan & sawi. Toss with kicap manis, kicap cair, oyster sauce, garlic oil & sesame oil. Top with shredded chicken.',
    },
    {
      id: 'rec2',
      title: 'Crab Rangoon Popia',
      audience: 'family',
      cookTime: '20 min',
      ingredients: [
        'Kulit popia',
        'Arla Cream Cheese',
        'Crab stick',
        'Daun bawang',
        'Bawang putih',
        'Black pepper',
      ],
      steps: 'Mix softened cream cheese, chopped crab sticks, spring onion & pepper. Wrap in popia skin and air-fry at 180°C for 10 mins.',
    },
    {
      id: 'rec3',
      title: 'Ayam Masak Merah',
      audience: 'family',
      cookTime: '35 min',
      ingredients: [
        'Ayam',
        'Bawang Holland',
        'Bawang putih',
        'Cili kisar',
        'Sos tomato',
        'Serai',
        'Kunyit',
      ],
      steps: 'Fry turmeric chicken halfway. Saute aromatics & chili paste until pecah minyak, add tomato sauce & chicken, simmer.',
    },
    {
      id: 'rec4',
      title: 'Soft Chicken & Carrot Porridge',
      audience: 'toddler',
      cookTime: '25 min',
      ingredients: [
        'Beras',
        'Isi ayam cincang',
        'Lobak merah',
        'Unsalted butter',
        'Bawang putih',
      ],
      steps: 'Simmer rice, minced chicken & grated carrot until soft and creamy. Finish with a tiny dab of unsalted butter.',
    },
    {
      id: 'rec5',
      title: 'Banana Oat Pancakes',
      audience: 'toddler',
      cookTime: '10 min',
      ingredients: [
        'Pisang masak',
        'Rolled oats',
        'Telur Gred A',
        'Fresh Full Cream Milk',
      ],
      steps: 'Mash banana, mix with egg, oats & splash of milk. Pan-fry small toddler-sized rounds on low heat.',
    },
  ],
  mealPlan: {
    [todayStr()]: {
      breakfast: { recipeId: 'rec5', customTitle: 'Banana Oat Pancakes' },
      lunch: { recipeId: 'rec1', customTitle: 'Mee Wantan Kicap' },
    },
  },
  memories: [],
  activities: [],
  messages: [
    {
      id: 'msg1',
      from: 'husband',
      text: 'Welcome to Scuderia! Add chores or groceries anytime ✨',
      timestamp: 'Just now',
    },
  ],
  moods: {
    wife: { emoji: '✨', label: 'Feeling cozy' },
    husband: { emoji: '✨', label: 'Ready to go' },
  },
});

export function useHouseholdStore() {
  const [data, setData] = useState<HouseholdData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HouseholdData;
        if (parsed && parsed.profile && parsed.tasks && parsed.members) {
          const defaults = createInitialData();
          return {
            ...defaults,
            ...parsed,
            recipes: parsed.recipes || defaults.recipes,
            mealPlan: parsed.mealPlan || defaults.mealPlan,
            memories: parsed.memories || [],
            activities: parsed.activities || [],
          };
        }
      }
    } catch {
      // ignore corrupted storage
    }
    return createInitialData();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const setTheme = (theme: ThemeId) =>
    setData((prev) => ({ ...prev, theme }));

  const setAppearance = (appearance: AppearanceMode) =>
    setData((prev) => ({ ...prev, appearance }));

  const updateProfile = (patch: Partial<HouseholdProfile>) =>
    setData((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));

  const makeActivity = (
    prev: HouseholdData,
    type: ActivityType,
    title: string,
    detail: string,
    actorOverride?: PartnerRole
  ): ActivityNotification[] => {
    const actor = actorOverride || prev.profile.activeUser;
    const actorName =
      actor === 'wife' ? prev.profile.wifeName : prev.profile.husbandName;
    const entry: ActivityNotification = {
      id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      actor,
      actorName,
      title,
      detail,
      createdAt: new Date().toISOString(),
    };
    return [entry, ...(prev.activities || [])].slice(0, 40);
  };

  const addTask = (task: Omit<TaskItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `t_${Date.now()}` }, ...prev.tasks],
      activities: makeActivity(
        prev,
        'task',
        'New chore added',
        `${task.title} (due ${task.dueDate})`
      ),
    }));

  const updateTask = (id: string, patch: Partial<TaskItem>) =>
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      activities: makeActivity(
        prev,
        'task',
        'Chore updated',
        patch.title || prev.tasks.find((t) => t.id === id)?.title || 'Task edited'
      ),
    }));

  const toggleTask = (id: string) =>
    setData((prev) => {
      const target = prev.tasks.find((t) => t.id === id);
      if (!target) return prev;
      const today = todayStr();

      // Style 1 (Todoist / Apple Reminders): Recurring chores roll forward cleanly to the next cycle on complete!
      if (target.recurrence !== 'none' && !target.done) {
        const nextDue = advanceRecurrenceDate(target.dueDate, target.recurrence);
        return {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  done: false,
                  dueDate: nextDue,
                  completedAt: today,
                }
              : t
          ),
          activities: makeActivity(
            prev,
            'task',
            'Chore completed ✓',
            `${target.title} · next ${nextDue}`
          ),
        };
      }

      const nextDone = !target.done;
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                done: nextDone,
                completedAt: nextDone ? today : undefined,
              }
            : t
        ),
        activities: nextDone
          ? makeActivity(prev, 'task', 'Chore completed ✓', target.title)
          : prev.activities || [],
      };
    });

  const deleteTask = (id: string) =>
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));

  const payBill = (
    id: string,
    paidAmount: number,
    receiptDataUrl?: string,
    driveLink?: string
  ) =>
    setData((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => {
        if (b.id !== id) return b;
        const record = {
          month: todayStr().slice(0, 7),
          amount: paidAmount,
          paidAt: todayStr(),
          receiptDataUrl,
          driveLink,
        };
        return {
          ...b,
          paid: true,
          amount: paidAmount,
          lastPaidAmount: paidAmount,
          history: [record, ...(b.history || [])],
        };
      }),
    }));

  const unpayBill = (id: string) =>
    setData((prev) => ({
      ...prev,
      bills: prev.bills.map((b) => (b.id === id ? { ...b, paid: false } : b)),
    }));

  const addBill = (bill: Omit<BillItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      bills: [{ ...bill, id: `b_${Date.now()}` }, ...prev.bills],
    }));

  const deleteBill = (id: string) =>
    setData((prev) => ({
      ...prev,
      bills: prev.bills.filter((b) => b.id !== id),
    }));

  const addExpense = (expense: Omit<ExpenseItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      expenses: [{ ...expense, id: `ex_${Date.now()}` }, ...prev.expenses],
      activities: makeActivity(
        prev,
        'expense',
        'New expense logged',
        `${expense.title} · ${prev.profile.currency} ${expense.amount.toFixed(2)}`
      ),
    }));

  const deleteExpense = (id: string) =>
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter((e) => e.id !== id),
    }));

  const addRestock = (item: Omit<RestockItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      restock: [{ ...item, id: `r_${Date.now()}` }, ...prev.restock],
      activities: makeActivity(
        prev,
        'restock',
        'Added to Restock',
        `${item.name} (${item.qty})`
      ),
    }));

  const updateRestock = (id: string, patch: Partial<RestockItem>) =>
    setData((prev) => ({
      ...prev,
      restock: prev.restock.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));

  const deleteRestock = (id: string) =>
    setData((prev) => ({
      ...prev,
      restock: prev.restock.filter((r) => r.id !== id),
    }));

  const clearCheckedRestock = () =>
    setData((prev) => ({
      ...prev,
      restock: prev.restock.filter((r) => !r.checked),
    }));

  const addEvent = (ev: Omit<CalendarEvent, 'id'>) =>
    setData((prev) => ({
      ...prev,
      events: [{ ...ev, id: `e_${Date.now()}` }, ...prev.events],
      activities: makeActivity(
        prev,
        'event',
        'New calendar event',
        `${ev.title} · ${ev.date} ${ev.time}`
      ),
    }));

  const updateEvent = (id: string, patch: Partial<CalendarEvent>) =>
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      activities: makeActivity(
        prev,
        'event',
        'Event updated',
        patch.title || prev.events.find((e) => e.id === id)?.title || 'Event edited'
      ),
    }));

  const deleteEvent = (id: string) =>
    setData((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));

  const toggleEventReminder = (id: string) =>
    setData((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.id === id ? { ...e, reminder: !e.reminder } : e
      ),
    }));

  const sendMessage = (from: PartnerRole, text: string) =>
    setData((prev) => {
      const now = Date.now();
      return {
        ...prev,
        messages: [
          {
            id: `msg_${now}`,
            from,
            text,
            createdAt: now,
            timestamp: new Date(now).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
          ...prev.messages,
        ],
        activities: makeActivity(prev, 'chat', 'New message', text, from),
      };
    });

  const addMemory = (memory: Omit<MemoryItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      memories: [{ ...memory, id: `memp_${Date.now()}` }, ...(prev.memories || [])],
      activities: makeActivity(
        prev,
        'memory',
        'New memory added',
        `${memory.title} (${memory.tag})`
      ),
    }));

  const deleteMemory = (id: string) =>
    setData((prev) => ({
      ...prev,
      memories: (prev.memories || []).filter((m) => m.id !== id),
    }));

  const setMood = (role: PartnerRole, emoji: string, label: string) =>
    setData((prev) => ({
      ...prev,
      moods: { ...prev.moods, [role]: { emoji, label } },
    }));

  const addMember = (member: Omit<FamilyMember, 'id' | 'medLogs'>) =>
    setData((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        { ...member, id: `mem_${Date.now()}`, medLogs: [] },
      ],
    }));

  const updateMember = (id: string, patch: Partial<FamilyMember>) =>
    setData((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));

  const deleteMember = (id: string) =>
    setData((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));

  const addMedLog = (memberId: string, entry: Omit<MedLogEntry, 'id'>) =>
    setData((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? { ...m, medLogs: [{ ...entry, id: `m_${Date.now()}` }, ...m.medLogs] }
          : m
      ),
    }));

  const applyRemoteSharedData = (shared: Partial<HouseholdData>) => {
    setData((prev) => ({
      ...prev,
      ...shared,
      // Always preserve each phone's own theme, appearance & activeUser!
      theme: prev.theme,
      appearance: prev.appearance,
      profile: {
        ...prev.profile,
        ...(shared.profile || {}),
        activeUser: prev.profile.activeUser,
      },
    }));
  };

  const mergeGoogleEvents = (incoming: Omit<CalendarEvent, 'id'>[]) => {
    setData((prev) => {
      const existingGoogleIds = new Set(
        prev.events.map((e) => e.googleEventId).filter(Boolean)
      );
      const existingKeys = new Set(
        prev.events.map((e) => `${e.title.toLowerCase()}|${e.date}`)
      );
      const fresh: CalendarEvent[] = [];
      for (const ev of incoming) {
        if (ev.googleEventId && existingGoogleIds.has(ev.googleEventId)) continue;
        if (existingKeys.has(`${ev.title.toLowerCase()}|${ev.date}`)) continue;
        fresh.push({ ...ev, id: `eg_${Date.now()}_${fresh.length}` });
      }
      if (fresh.length === 0) return prev;
      return { ...prev, events: [...fresh, ...prev.events] };
    });
  };

  const addRecipe = (recipe: Omit<RecipeItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      recipes: [{ ...recipe, id: `rec_${Date.now()}` }, ...prev.recipes],
    }));

  const deleteRecipe = (id: string) =>
    setData((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== id),
    }));

  const setPlannedMeal = (
    dateIso: string,
    slot: MealSlot,
    meal: PlannedMeal | null
  ) =>
    setData((prev) => {
      const day = { ...(prev.mealPlan[dateIso] || {}) };
      if (!meal) {
        delete day[slot];
      } else {
        day[slot] = meal;
      }
      return {
        ...prev,
        mealPlan: { ...prev.mealPlan, [dateIso]: day },
      };
    });

  const addIngredientsToRestock = (
    ingredients: string[],
    category: RestockItem['category'] = 'Kitchen'
  ): number => {
    let addedCount = 0;
    setData((prev) => {
      const existingNames = new Set(
        prev.restock.filter((r) => !r.checked).map((r) => r.name.toLowerCase())
      );
      const newItems: RestockItem[] = [];
      for (const raw of ingredients) {
        const clean = raw.trim();
        if (!clean || existingNames.has(clean.toLowerCase())) continue;
        existingNames.add(clean.toLowerCase());
        newItems.push({
          id: `r_${Date.now()}_${newItems.length}`,
          name: clean,
          category,
          qty: '1',
          checked: false,
        });
      }
      addedCount = newItems.length;
      if (newItems.length === 0) return prev;
      return { ...prev, restock: [...newItems, ...prev.restock] };
    });
    return addedCount;
  };

  const resetDemoData = () => {
    setData(createInitialData());
  };

  return {
    data,
    setTheme,
    setAppearance,
    updateProfile,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    payBill,
    unpayBill,
    addBill,
    deleteBill,
    addExpense,
    deleteExpense,
    addRestock,
    updateRestock,
    deleteRestock,
    clearCheckedRestock,
    addEvent,
    updateEvent,
    deleteEvent,
    toggleEventReminder,
    sendMessage,
    addMemory,
    deleteMemory,
    setMood,
    addMember,
    updateMember,
    deleteMember,
    addMedLog,
    addRecipe,
    deleteRecipe,
    setPlannedMeal,
    addIngredientsToRestock,
    applyRemoteSharedData,
    mergeGoogleEvents,
    resetDemoData,
  };
}
