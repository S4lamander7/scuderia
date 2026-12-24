export type ThemeId = 'cat' | 'pastel' | 'gojo' | 'ferrari';

export type AppearanceMode = 'auto' | 'light' | 'dark';

export type PartnerRole = 'wife' | 'husband';

export type TabId = 'home' | 'tasks' | 'calendar' | 'restock' | 'more';

export type Recurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export type TaskCategory = 'home' | 'kids' | 'errand' | 'car' | 'other';

export interface TaskItem {
  id: string;
  title: string;
  assignee: PartnerRole | 'both';
  dueDate: string; // YYYY-MM-DD
  note?: string;
  category: TaskCategory;
  recurrence: Recurrence;
  done: boolean;
  completedAt?: string;
}

export interface BillPaymentRecord {
  month: string; // YYYY-MM
  amount: number;
  paidAt: string;
  receiptDataUrl?: string;
  driveLink?: string;
}

export interface BillItem {
  id: string;
  title: string;
  amount: number; // estimated / latest amount
  dueDay: number; // 1-31
  category: 'utilities' | 'kids' | 'home' | 'subscription' | 'car';
  isVariable?: boolean;
  paid: boolean;
  lastPaidAmount?: number;
  note?: string;
  history?: BillPaymentRecord[];
}

export type ExpenseCategory =
  | 'Groceries'
  | 'Clinic & Medical'
  | 'Kids & Baby'
  | 'Dining & Food'
  | 'Bills & Utilities'
  | 'Car & Petrol'
  | 'Household'
  | 'Other';

export type LhdnTag =
  | 'None'
  | 'Lifestyle'
  | 'Medical'
  | 'Childcare / Taska'
  | 'Breastfeeding / Baby'
  | 'SSPN / Education';

export interface ExpenseItem {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  paidBy: PartnerRole | 'shared';
  lhdnTag: LhdnTag;
  note?: string;
  receiptName?: string;
  receiptDataUrl?: string;
  driveLink?: string;
}

export type RestockCategory =
  | 'Toddler'
  | 'Baby Kitchen'
  | 'Kitchen'
  | 'Household'
  | 'Other';

export interface RestockItem {
  id: string;
  name: string;
  category: RestockCategory;
  qty: string;
  storeNote?: string;
  checked: boolean;
}

export type EventCategory = 'kids' | 'couple' | 'home' | 'car' | 'other';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location?: string;
  notes?: string;
  category: EventCategory;
  reminder: boolean;
  googleEventId?: string;
}

export interface MedLogEntry {
  id: string;
  dateTime: string;
  tempC?: string;
  medicine: string;
  dosage: string;
  notes?: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relation: 'Daughter' | 'Son' | 'Parent' | 'Helper' | 'Pet' | 'Other';
  dob: string; // YYYY-MM-DD
  allergies: string;
  clinicName: string;
  nextCheckup: string;
  medLogs: MedLogEntry[];
}

export interface PartnerMessage {
  id: string;
  from: PartnerRole;
  text: string;
  timestamp: string;
  createdAt?: number;
}

export interface MoodState {
  wife: { emoji: string; label: string };
  husband: { emoji: string; label: string };
}

export type MemoryTag =
  | 'Anniversary'
  | 'Milestones'
  | 'Travel'
  | 'Date Night'
  | 'Family';

export interface MemoryItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  tag: MemoryTag;
  caption?: string;
  imageDataUrl: string;
  addedBy: PartnerRole;
}

export type ActivityType =
  | 'chat'
  | 'event'
  | 'task'
  | 'restock'
  | 'expense'
  | 'memory';

export interface ActivityNotification {
  id: string;
  type: ActivityType;
  actor: PartnerRole;
  actorName: string;
  title: string;
  detail: string;
  createdAt: string; // ISO timestamp
}

export interface HouseholdProfile {
  appName: string;
  wifeName: string;
  husbandName: string;
  wifeAvatar?: string;
  husbandAvatar?: string;
  homeBanner?: string;
  activeUser: PartnerRole;
  togetherSince: string; // YYYY-MM-DD
  currency: string;
  monthlyBudget: number;
  kidsEnabled: boolean;
}

export type RecipeAudience = 'family' | 'toddler';

export interface RecipeItem {
  id: string;
  title: string;
  audience: RecipeAudience;
  cookTime?: string;
  ingredients: string[];
  steps?: string;
}

export type MealSlot = 'breakfast' | 'lunch' | 'snack' | 'dinner';

export interface PlannedMeal {
  recipeId?: string;
  customTitle: string;
}

export type DayMealPlan = Partial<Record<MealSlot, PlannedMeal>>;

export interface HouseholdData {
  profile: HouseholdProfile;
  theme: ThemeId;
  appearance: AppearanceMode;
  tasks: TaskItem[];
  bills: BillItem[];
  expenses: ExpenseItem[];
  restock: RestockItem[];
  events: CalendarEvent[];
  members: FamilyMember[];
  recipes: RecipeItem[];
  mealPlan: Record<string, DayMealPlan>; // key: YYYY-MM-DD
  memories: MemoryItem[];
  activities: ActivityNotification[];
  messages: PartnerMessage[];
  moods: MoodState;
}
