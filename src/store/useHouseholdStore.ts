import { useEffect, useState } from 'react';
import {
  AppearanceMode,
  BillItem,
  CalendarEvent,
  ExpenseItem,
  FamilyMember,
  HouseholdData,
  HouseholdProfile,
  MedLogEntry,
  MealSlot,
  PartnerRole,
  PlannedMeal,
  RecipeItem,
  RestockItem,
  TaskItem,
  ThemeId,
} from '../types';

const STORAGE_KEY = 'ournest_household_v2';

const todayStr = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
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
    wifeName: 'Sayang',
    husbandName: 'Aldrin',
    activeUser: 'husband',
    togetherSince: '2021-05-18',
    currency: 'RM',
    monthlyBudget: 3000,
    kidsEnabled: true,
  },
  theme: 'gojo',
  appearance: 'auto',
  tasks: [
    {
      id: 't1',
      title: 'Basuh & Jemur Baju',
      assignee: 'husband',
      dueDate: todayStr(),
      note: 'Baju kita & toddler clothes!',
      category: 'home',
      recurrence: 'weekly',
      done: false,
    },
    {
      id: 't2',
      title: 'Sterilize milk bottles & pack bag',
      assignee: 'wife',
      dueDate: todayStr(),
      note: 'Ready for tomorrow morning',
      category: 'kids',
      recurrence: 'daily',
      done: true,
      completedAt: todayStr(),
    },
    {
      id: 't3',
      title: 'Take out kitchen trash',
      assignee: 'husband',
      dueDate: todayStr(),
      category: 'home',
      recurrence: 'daily',
      done: true,
      completedAt: todayStr(),
    },
    {
      id: 't4',
      title: 'Check car tyre pressure & fuel',
      assignee: 'husband',
      dueDate: addDaysStr(2),
      note: 'Before weekend outing',
      category: 'car',
      recurrence: 'none',
      done: false,
    },
  ],
  bills: [
    {
      id: 'b1',
      title: 'TNB Electricity',
      amount: 210,
      dueDay: 15,
      category: 'utilities',
      isVariable: true,
      paid: true,
      lastPaidAmount: 218.5,
      note: 'Varies monthly',
      history: [{ month: todayStr().slice(0, 7), amount: 218.5, paidAt: todayStr() }],
    },
    {
      id: 'b2',
      title: 'Unifi Fibre',
      amount: 149,
      dueDay: 20,
      category: 'utilities',
      isVariable: false,
      paid: true,
      lastPaidAmount: 149,
    },
    {
      id: 'b3',
      title: 'Taska / Playschool',
      amount: 550,
      dueDay: 1,
      category: 'kids',
      isVariable: false,
      paid: false,
      note: 'Monthly fee',
    },
  ],
  expenses: [
    {
      id: 'ex1',
      title: "Lotus's Weekly Groceries",
      amount: 186.4,
      category: 'Groceries',
      date: todayStr(),
      paidBy: 'husband',
      lhdnTag: 'None',
      note: 'Eggs, milk, chicken, veggies',
    },
    {
      id: 'ex2',
      title: 'Klinik Kanak-Kanak Visit',
      amount: 95.0,
      category: 'Clinic & Medical',
      date: addDaysStr(-3),
      paidBy: 'wife',
      lhdnTag: 'Medical',
      note: 'Checkup & vitamins',
    },
    {
      id: 'ex3',
      title: 'Diapers & Baby Wipes',
      amount: 112.0,
      category: 'Kids & Baby',
      date: addDaysStr(-5),
      paidBy: 'shared',
      lhdnTag: 'None',
    },
  ],
  restock: [
    {
      id: 'r1',
      name: 'Diapers (Pants XL)',
      category: 'Toddler',
      qty: '2 packs',
      storeNote: "Lotus's / Shopee",
      checked: false,
    },
    {
      id: 'r2',
      name: 'Telur Gred A',
      category: 'Kitchen',
      qty: '1 tray',
      checked: false,
    },
    {
      id: 'r3',
      name: 'Fresh Full Cream Milk',
      category: 'Baby Kitchen',
      qty: '2 bottles',
      storeNote: 'Farm Fresh',
      checked: false,
    },
    {
      id: 'r4',
      name: 'Bawang Putih',
      category: 'Kitchen',
      qty: '4-5 pcs',
      checked: false,
    },
    {
      id: 'r5',
      name: 'Baby Wipes (Unscented)',
      category: 'Toddler',
      qty: '3 packs',
      checked: false,
    },
  ],
  events: [
    {
      id: 'e1',
      title: '2-Year-Old Growth Checkup',
      date: addDaysStr(3),
      time: '10:00',
      location: 'Klinik Kanak-Kanak',
      notes: 'Bring pink health booklet',
      category: 'kids',
      reminder: true,
    },
    {
      id: 'e2',
      title: 'Family Dinner Night',
      date: todayStr(),
      time: '19:30',
      location: 'Favorite Thai spot',
      notes: 'Celebrate mid-week!',
      category: 'couple',
      reminder: true,
    },
  ],
  members: [
    {
      id: 'mem1',
      name: 'Little Princess',
      relation: 'Daughter',
      dob: '2024-12-10',
      allergies: 'None known',
      clinicName: 'Klinik Perubatan Keluarga',
      nextCheckup: '24-month developmental check',
      medLogs: [
        {
          id: 'm1',
          dateTime: 'Last week · 08:30 PM',
          tempC: '37.2°C',
          medicine: 'Multivitamin drops',
          dosage: '1 ml',
          notes: 'All good, playful!',
        },
      ],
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
  messages: [
    {
      id: 'msg1',
      from: 'husband',
      text: 'Buh dalam todo la — nanti balik kerja I singgah Lotus!',
      timestamp: 'Just now',
    },
  ],
  moods: {
    wife: { emoji: '✨', label: 'Feeling cozy' },
    husband: { emoji: '🏎️', label: 'Ready to go' },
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

  const addTask = (task: Omit<TaskItem, 'id'>) =>
    setData((prev) => ({
      ...prev,
      tasks: [{ ...task, id: `t_${Date.now()}` }, ...prev.tasks],
    }));

  const toggleTask = (id: string) =>
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              done: !t.done,
              completedAt: !t.done ? todayStr() : undefined,
            }
          : t
      ),
    }));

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
    setData((prev) => ({
      ...prev,
      messages: [
        {
          id: `msg_${Date.now()}`,
          from,
          text,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
        ...prev.messages,
      ],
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
    deleteEvent,
    toggleEventReminder,
    sendMessage,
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
