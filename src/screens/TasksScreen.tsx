import React, { useEffect, useMemo, useState } from 'react';
import {
  Baby,
  Camera,
  Car,
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  Pencil,
  Plus,
  Receipt,
  Repeat,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { getGoogleToken, uploadReceiptToGoogleDrive } from '../lib/googleApis';
import { DatePickerField } from '../components/DatePickerField';
import {
  BillItem,
  HouseholdData,
  PartnerRole,
  Recurrence,
  TaskCategory,
  TaskItem,
} from '../types';

interface TasksScreenProps {
  data: HouseholdData;
  initialMode?: 'tasks' | 'bills';
  onAddTask: (task: Omit<TaskItem, 'id'>) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddBill: (bill: Omit<BillItem, 'id'>) => void;
  onPayBill: (
    id: string,
    amount: number,
    receiptDataUrl?: string,
    driveLink?: string
  ) => void;
  onUnpayBill: (id: string) => void;
  onDeleteBill: (id: string) => void;
}

const formatDateStr = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const TasksScreen: React.FC<TasksScreenProps> = ({
  data,
  initialMode = 'tasks',
  onAddTask,
  onUpdateTask,
  onToggleTask,
  onDeleteTask,
  onAddBill,
  onPayBill,
  onUnpayBill,
  onDeleteBill,
}) => {
  const [mode, setMode] = useState<'tasks' | 'bills'>(initialMode);
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);
  const todayIso = formatDateStr(new Date());
  const [selectedDate, setSelectedDate] = useState(todayIso);
  const [taskToast, setTaskToast] = useState<string | null>(null);
  const [openSections, setOpenSections] = useState({
    overdue: true,
    today: true,
    upcoming: true,
    done: true,
  });

  // New / Edit Task modal state
  const [showNewTask, setShowNewTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState<PartnerRole | 'both'>('husband');
  const [dueDate, setDueDate] = useState(formatDateStr(new Date()));
  const [note, setNote] = useState('');
  const [category, setCategory] = useState<TaskCategory>('home');
  const [recurrence, setRecurrence] = useState<Recurrence>('none');

  // New Bill modal state
  const [showNewBill, setShowNewBill] = useState(false);
  const [billTitle, setBillTitle] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDay, setBillDueDay] = useState('15');
  const [billVariable, setBillVariable] = useState(true);
  const [billCategory, setBillCategory] = useState<BillItem['category']>('utilities');

  // Confirm Pay Bill modal (supports variable monthly amount + receipt!)
  const [payingBill, setPayingBill] = useState<BillItem | null>(null);
  const [payAmountInput, setPayAmountInput] = useState('');
  const [payReceiptUrl, setPayReceiptUrl] = useState<string | undefined>();

  const dateStrip = useMemo(() => {
    const base = new Date();
    const list = [];
    for (let offset = -2; offset <= 4; offset++) {
      const d = new Date(base);
      d.setDate(base.getDate() + offset);
      const iso = formatDateStr(d);
      const hasTask = data.tasks.some((t) => !t.done && t.dueDate === iso);
      list.push({
        iso,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        hasTask,
      });
    }
    return list;
  }, [data.tasks]);

  const overdueTasks = data.tasks
    .filter((t) => !t.done && t.dueDate < todayIso && t.dueDate !== selectedDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const selectedDayTasks = data.tasks.filter(
    (t) => !t.done && t.dueDate === selectedDate
  );

  // Strictly future tasks (never mix overdue past tasks into Coming up!)
  const upcomingTasks = data.tasks
    .filter((t) => !t.done && t.dueDate > todayIso && t.dueDate !== selectedDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // Show completed one-off tasks + recurring chores completed today!
  const doneTasks = data.tasks.filter(
    (t) => t.done || (t.recurrence !== 'none' && t.completedAt === todayIso)
  );

  const selectedDoneCount =
    selectedDate === todayIso
      ? data.tasks.filter((t) => t.completedAt === todayIso).length
      : data.tasks.filter((t) => t.dueDate === selectedDate && t.done).length;
  const selectedTotalCount = selectedDayTasks.length + selectedDoneCount;
  const progressPct =
    selectedTotalCount === 0
      ? 0
      : Math.round((selectedDoneCount / selectedTotalCount) * 100);

  const formatFriendlyDate = (iso: string) => {
    if (iso === todayIso) return 'Today';
    const d1 = new Date(`${todayIso}T00:00:00`);
    const d2 = new Date(`${iso}T00:00:00`);
    const diff = Math.round((d2.getTime() - d1.getTime()) / 86400000);
    if (diff === -1) return 'Yesterday';
    if (diff < -1) return `${Math.abs(diff)}d ago`;
    if (diff === 1) return 'Tomorrow';
    if (diff > 1 && diff <= 7) return `In ${diff}d`;
    return d2.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  const handleToggleWithToast = (task: TaskItem) => {
    if (task.recurrence !== 'none' && !task.done) {
      const nextLabel =
        task.recurrence === 'daily'
          ? 'Tomorrow'
          : task.recurrence === 'weekly'
            ? 'next week'
            : 'next month';
      setTaskToast(`✓ ${task.title} done! Next due: ${nextLabel}`);
      setTimeout(() => setTaskToast(null), 2200);
    }
    onToggleTask(task.id);
  };

  const assigneeName = (a: TaskItem['assignee']) => {
    if (a === 'wife') return data.profile.wifeName;
    if (a === 'husband') return data.profile.husbandName;
    return 'Both';
  };

  const renderCategoryIcon = (cat: TaskCategory) => {
    switch (cat) {
      case 'kids':
        return <Baby className="w-4 h-4" />;
      case 'car':
        return <Car className="w-4 h-4" />;
      case 'errand':
        return <ShoppingBag className="w-4 h-4" />;
      case 'other':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <Home className="w-4 h-4" />;
    }
  };

  const openNewTaskModal = () => {
    setEditingTaskId(null);
    setTitle('');
    setAssignee('husband');
    setDueDate(selectedDate);
    setNote('');
    setCategory('home');
    setRecurrence('none');
    setShowNewTask(true);
  };

  const openEditTaskModal = (task: TaskItem) => {
    setEditingTaskId(task.id);
    setTitle(task.title);
    setAssignee(task.assignee);
    setDueDate(task.dueDate);
    setNote(task.note || '');
    setCategory(task.category);
    setRecurrence(task.recurrence);
    setShowNewTask(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    if (editingTaskId) {
      onUpdateTask(editingTaskId, {
        title: title.trim(),
        assignee,
        dueDate,
        note: note.trim() || undefined,
        category,
        recurrence,
      });
      setEditingTaskId(null);
      setShowNewTask(false);
      return;
    }
    onAddTask({
      title: title.trim(),
      assignee,
      dueDate,
      note: note.trim() || undefined,
      category,
      recurrence,
      done: false,
    });
    setTitle('');
    setNote('');
    setShowNewTask(false);
  };

  const handleSaveBill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!billTitle.trim() || !billAmount) return;
    onAddBill({
      title: billTitle.trim(),
      amount: parseFloat(billAmount) || 0,
      dueDay: Math.min(31, Math.max(1, parseInt(billDueDay, 10) || 1)),
      category: billCategory,
      isVariable: billVariable,
      paid: false,
    });
    setBillTitle('');
    setBillAmount('');
    setShowNewBill(false);
  };

  const handleBillButtonClick = (bill: BillItem) => {
    if (bill.paid) {
      onUnpayBill(bill.id);
    } else {
      setPayingBill(bill);
      setPayAmountInput(String(bill.amount));
      setPayReceiptUrl(undefined);
    }
  };

  const handleConfirmPayBill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingBill) return;
    const amt = parseFloat(payAmountInput);
    const finalAmt = isNaN(amt) ? payingBill.amount : amt;

    let driveLink: string | undefined;
    const token = getGoogleToken();
    if (payReceiptUrl && token) {
      const month = new Date().toISOString().slice(0, 7);
      const safeName = `${month}_BILL_${payingBill.title.replace(/[^a-zA-Z0-9]+/g, '_')}_${data.profile.currency}${finalAmt.toFixed(0)}.jpg`;
      const uploaded = await uploadReceiptToGoogleDrive(
        token,
        payReceiptUrl,
        safeName,
        `Bills - ${month}`
      );
      if (uploaded?.webViewLink) driveLink = uploaded.webViewLink;
    }

    onPayBill(
      payingBill.id,
      finalAmt,
      driveLink ? undefined : payReceiptUrl,
      driveLink
    );
    setPayingBill(null);
  };

  const totalBillsAmt = data.bills.reduce((s, b) => s + b.amount, 0);
  const paidBillsAmt = data.bills
    .filter((b) => b.paid)
    .reduce((s, b) => s + b.amount, 0);

  const renderTaskCard = (task: TaskItem, options?: { isOverdue?: boolean; isDoneView?: boolean }) => {
    const isRecurringDoneToday =
      options?.isDoneView && task.recurrence !== 'none' && task.completedAt === todayIso;
    const isStruck = task.done || isRecurringDoneToday;

    return (
      <div
        key={`${task.id}_${options?.isDoneView ? 'done' : 'active'}`}
        className="card-surface rounded-3xl p-4 flex items-center gap-3.5 transition"
      >
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: options?.isOverdue
              ? 'rgba(239, 68, 68, 0.12)'
              : 'var(--primary-soft)',
            color: options?.isOverdue ? '#ef4444' : 'var(--primary)',
          }}
        >
          {renderCategoryIcon(task.category)}
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={`text-sm font-bold leading-snug ${
              isStruck ? 'line-through opacity-55' : ''
            }`}
          >
            {task.title}
          </p>
          <div
            className="flex items-center gap-1.5 text-xs mt-0.5 flex-wrap"
            style={{ color: 'var(--text-muted)' }}
          >
            <span className="font-semibold">{assigneeName(task.assignee)}</span>
            <span>·</span>
            <span
              className={options?.isOverdue ? 'font-bold' : ''}
              style={{ color: options?.isOverdue ? '#ef4444' : undefined }}
            >
              {isRecurringDoneToday
                ? `Done today · next ${formatFriendlyDate(task.dueDate)}`
                : formatFriendlyDate(task.dueDate)}
            </span>
            {task.recurrence !== 'none' && (
              <span
                className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: 'var(--primary-soft)',
                  color: 'var(--primary)',
                }}
              >
                <Repeat className="w-2.5 h-2.5" />
                {task.recurrence}
              </span>
            )}
          </div>
          {task.note && (
            <p className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
              {task.note}
            </p>
          )}
          {options?.isOverdue && (
            <button
              onClick={() => onUpdateTask(task.id, { dueDate: todayIso })}
              className="mt-2 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold transition active:scale-95"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              Move to Today
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          {!isRecurringDoneToday && (
            <>
              <button
                onClick={() => openEditTaskModal(task)}
                className="p-2 rounded-full transition"
                style={{ color: 'var(--primary)' }}
                aria-label="Edit task"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDeleteTask(task.id)}
                className="p-2 rounded-full opacity-55 hover:opacity-100 transition"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            onClick={() => {
              if (isRecurringDoneToday) return;
              handleToggleWithToast(task);
            }}
            className="w-7 h-7 rounded-full flex items-center justify-center border-2 transition active:scale-90"
            style={{
              borderColor: isStruck ? 'var(--primary)' : 'var(--border)',
              backgroundColor: isStruck ? 'var(--primary)' : 'transparent',
              color: 'var(--primary-text)',
            }}
          >
            {isStruck && <Check className="w-4 h-4 stroke-[3]" />}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="px-5 pb-28 space-y-5 safe-top-screen">
      {/* Header + Tasks/Bills Toggle */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold tracking-tight">
          {mode === 'tasks' ? 'Tasks' : 'Bills'}
        </h1>
        <div
          className="p-1 rounded-full flex items-center text-xs font-bold"
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
          }}
        >
          <button
            onClick={() => setMode('tasks')}
            className="px-4 py-1.5 rounded-full transition"
            style={{
              backgroundColor: mode === 'tasks' ? 'var(--text)' : 'transparent',
              color: mode === 'tasks' ? 'var(--bg)' : 'var(--text-muted)',
            }}
          >
            Tasks
          </button>
          <button
            onClick={() => setMode('bills')}
            className="px-4 py-1.5 rounded-full transition"
            style={{
              backgroundColor: mode === 'bills' ? 'var(--text)' : 'transparent',
              color: mode === 'bills' ? 'var(--bg)' : 'var(--text-muted)',
            }}
          >
            Bills
          </button>
        </div>
      </div>

      {mode === 'tasks' ? (
        <>
          {/* Date Strip */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {dateStrip.map((d) => {
              const active = selectedDate === d.iso;
              return (
                <button
                  key={d.iso}
                  onClick={() => setSelectedDate(d.iso)}
                  className="flex flex-col items-center shrink-0 w-[56px] transition active:scale-95"
                >
                  <span
                    className="text-xs font-semibold mb-1.5"
                    style={{
                      color: active ? 'var(--text)' : 'var(--text-muted)',
                    }}
                  >
                    {d.dayName}
                  </span>
                  <div
                    className="w-12 h-16 rounded-full flex flex-col items-center justify-center gap-1 font-extrabold text-base"
                    style={{
                      backgroundColor: active
                        ? 'var(--primary)'
                        : 'var(--surface-soft)',
                      color: active ? 'var(--primary-text)' : 'var(--text)',
                    }}
                  >
                    <span>{d.dayNum}</span>
                    {d.hasTask && (
                      <span
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: active
                            ? 'var(--primary-text)'
                            : 'var(--primary)',
                        }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Progress Banner */}
          <div
            className="rounded-[28px] p-5"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-text)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div className="flex items-center justify-between text-sm font-bold">
              <span>Day&apos;s progress</span>
              <span>
                {selectedDoneCount}/{selectedTotalCount}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/25 mt-3 overflow-hidden">
              <div
                className="h-full rounded-full bg-white transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-4 gap-2">
              <p className="text-xs font-medium opacity-90">
                {selectedTotalCount === 0
                  ? 'No tasks due this day yet'
                  : `${progressPct}% completed`}
              </p>
              <button
                onClick={openNewTaskModal}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-white transition active:scale-95"
                style={{ color: 'var(--primary)' }}
              >
                <Plus className="w-4 h-4 stroke-[2.8]" />
                New task
              </button>
            </div>
          </div>

          {taskToast && (
            <div
              className="rounded-2xl px-4 py-2.5 text-xs font-extrabold text-center"
              style={{
                backgroundColor: 'var(--primary-soft)',
                color: 'var(--primary)',
              }}
            >
              {taskToast}
            </div>
          )}

          {/* Overdue Section (only shows when past-due tasks exist) */}
          {overdueTasks.length > 0 && (
            <section className="space-y-2.5">
              <button
                onClick={() =>
                  setOpenSections((s) => ({ ...s, overdue: !s.overdue }))
                }
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-extrabold" style={{ color: '#ef4444' }}>
                    Overdue
                  </h2>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.12)',
                      color: '#ef4444',
                    }}
                  >
                    {overdueTasks.length}
                  </span>
                </div>
                {openSections.overdue ? (
                  <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                ) : (
                  <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
                )}
              </button>
              {openSections.overdue && (
                <div className="space-y-2.5">
                  {overdueTasks.map((t) => renderTaskCard(t, { isOverdue: true }))}
                </div>
              )}
            </section>
          )}

          {/* Selected Day / Today Section */}
          <section className="space-y-2.5">
            <button
              onClick={() =>
                setOpenSections((s) => ({ ...s, today: !s.today }))
              }
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold">
                  {selectedDate === todayIso ? 'Today' : 'Selected Day'}
                </h2>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {selectedDayTasks.length}
                </span>
              </div>
              {openSections.today ? (
                <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              )}
            </button>
            {openSections.today &&
              (selectedDayTasks.length === 0 ? (
                <p className="text-sm pl-1" style={{ color: 'var(--text-muted)' }}>
                  All clear here ✨
                </p>
              ) : (
                <div className="space-y-2.5">
                  {selectedDayTasks.map((t) => renderTaskCard(t))}
                </div>
              ))}
          </section>

          {/* Coming Up Section (strictly future dates) */}
          <section className="space-y-2.5">
            <button
              onClick={() =>
                setOpenSections((s) => ({ ...s, upcoming: !s.upcoming }))
              }
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold">Coming up</h2>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {upcomingTasks.length}
                </span>
              </div>
              {openSections.upcoming ? (
                <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              )}
            </button>
            {openSections.upcoming &&
              (upcomingTasks.length === 0 ? (
                <p className="text-sm pl-1" style={{ color: 'var(--text-muted)' }}>
                  Nothing else scheduled
                </p>
              ) : (
                <div className="space-y-2.5">
                  {upcomingTasks.map((t) => renderTaskCard(t))}
                </div>
              ))}
          </section>

          {/* Done Section */}
          <section className="space-y-2.5">
            <button
              onClick={() =>
                setOpenSections((s) => ({ ...s, done: !s.done }))
              }
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold">Done</h2>
                <span
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)',
                  }}
                >
                  {doneTasks.length}
                </span>
              </div>
              {openSections.done ? (
                <ChevronUp className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              ) : (
                <ChevronDown className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              )}
            </button>
            {openSections.done &&
              (doneTasks.length === 0 ? (
                <p className="text-sm pl-1" style={{ color: 'var(--text-muted)' }}>
                  No completed tasks yet
                </p>
              ) : (
                <div className="space-y-2.5">
                  {doneTasks.map((t) => renderTaskCard(t, { isDoneView: true }))}
                </div>
              ))}
          </section>
        </>
      ) : (
        /* Bills View (with Variable Monthly Amount support!) */
        <div className="space-y-4">
          <div
            className="rounded-[28px] p-5 flex items-center justify-between"
            style={{
              backgroundColor: 'var(--primary)',
              color: 'var(--primary-text)',
              boxShadow: 'var(--shadow)',
            }}
          >
            <div>
              <p className="text-xs font-semibold opacity-90">Monthly Bills Paid</p>
              <p className="text-2xl font-extrabold mt-0.5">
                {data.profile.currency} {paidBillsAmt.toFixed(2)}{' '}
                <span className="text-sm font-medium opacity-80">
                  / {totalBillsAmt.toFixed(0)}
                </span>
              </p>
            </div>
            <button
              onClick={() => setShowNewBill(true)}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-extrabold bg-white transition active:scale-95"
              style={{ color: 'var(--primary)' }}
            >
              <Plus className="w-4 h-4 stroke-[2.8]" />
              Add bill
            </button>
          </div>

          <div className="space-y-2.5">
            {data.bills.map((bill) => (
              <div
                key={bill.id}
                className="card-surface rounded-3xl p-4 flex items-center gap-3.5"
              >
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: bill.paid
                      ? 'rgba(16, 185, 129, 0.14)'
                      : 'var(--primary-soft)',
                    color: bill.paid ? '#10b981' : 'var(--primary)',
                  }}
                >
                  <Receipt className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold truncate">{bill.title}</p>
                    {bill.isVariable && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                        }}
                      >
                        Variable
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {data.profile.currency} {bill.amount.toFixed(2)} · Due day {bill.dueDay}
                  </p>
                </div>
                <button
                  onClick={() => onDeleteBill(bill.id)}
                  className="p-2 opacity-50 hover:opacity-100"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleBillButtonClick(bill)}
                  className="px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95 shrink-0"
                  style={{
                    backgroundColor: bill.paid
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'var(--primary-soft)',
                    color: bill.paid ? '#10b981' : 'var(--primary)',
                  }}
                >
                  {bill.paid ? 'Paid ✓' : 'Pay bill'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pay Bill Modal (Confirm Exact Amount + Optional Receipt) */}
      {payingBill && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setPayingBill(null)}
        >
          <form
            onSubmit={handleConfirmPayBill}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[30px] p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold">Pay {payingBill.title}</h3>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Confirm exact amount for this month
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingBill(null)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>
                Exact Amount Paid ({data.profile.currency})
              </label>
              <input
                required
                type="number"
                step="0.01"
                value={payAmountInput}
                onChange={(e) => setPayAmountInput(e.target.value)}
                className="w-full mt-1 px-4 py-3 rounded-2xl text-base font-extrabold outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              />
            </div>
            <label
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl text-xs font-bold cursor-pointer border border-dashed"
              style={{
                borderColor: 'var(--primary)',
                color: 'var(--primary)',
                backgroundColor: 'var(--surface-soft)',
              }}
            >
              <Camera className="w-4 h-4" />
              <span>{payReceiptUrl ? 'Receipt attached ✓' : 'Attach Bill Receipt (optional)'}</span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === 'string') setPayReceiptUrl(reader.result);
                  };
                  reader.readAsDataURL(f);
                }}
                className="hidden"
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-full text-sm font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              Confirm Paid ✓
            </button>
          </form>
        </div>
      )}

      {/* New Task Modal */}
      {showNewTask && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setShowNewTask(false)}
        >
          <form
            onSubmit={handleSaveTask}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[30px] p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">
                {editingTaskId ? 'Edit Task' : 'New Task'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewTask(false)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Basuh & jemur baju"
              className="w-full px-4 py-3 rounded-2xl text-sm font-medium outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />

            <div className="grid grid-cols-3 gap-2">
              {(['wife', 'husband', 'both'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAssignee(a)}
                  className="py-2 rounded-xl text-xs font-bold transition"
                  style={{
                    backgroundColor:
                      assignee === a ? 'var(--primary)' : 'var(--surface-soft)',
                    color:
                      assignee === a ? 'var(--primary-text)' : 'var(--text)',
                  }}
                >
                  {assigneeName(a)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <DatePickerField
                value={dueDate}
                onChange={setDueDate}
                className="px-3.5 py-2.5 rounded-2xl text-xs"
              />
              <select
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as Recurrence)}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              >
                <option value="none">One-time</option>
                <option value="daily">Daily repeat</option>
                <option value="weekly">Weekly repeat</option>
                <option value="monthly">Monthly repeat</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {(['home', 'kids', 'errand', 'car', 'other'] as TaskCategory[]).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className="px-3 py-1.5 rounded-full text-xs font-bold capitalize"
                    style={{
                      backgroundColor:
                        category === c ? 'var(--primary-soft)' : 'var(--surface-soft)',
                      color:
                        category === c ? 'var(--primary)' : 'var(--text-muted)',
                    }}
                  >
                    {c}
                  </button>
                )
              )}
            </div>

            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional note (e.g. Baju kita!)"
              className="w-full px-4 py-2.5 rounded-2xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />

            <button
              type="submit"
              className="w-full py-3 rounded-full text-sm font-extrabold transition active:scale-98"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              {editingTaskId ? 'Save Changes' : 'Add Task'}
            </button>
          </form>
        </div>
      )}

      {/* New Bill Modal */}
      {showNewBill && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end justify-center p-4"
          onClick={() => setShowNewBill(false)}
        >
          <form
            onSubmit={handleSaveBill}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-[30px] p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Add Monthly Bill</h3>
              <button
                type="button"
                onClick={() => setShowNewBill(false)}
                className="p-2 rounded-full"
                style={{ backgroundColor: 'var(--surface-soft)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              value={billTitle}
              onChange={(e) => setBillTitle(e.target.value)}
              placeholder="e.g. TNB / Air Selangor / Coway"
              className="w-full px-4 py-3 rounded-2xl text-sm outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                required
                type="number"
                step="0.01"
                value={billAmount}
                onChange={(e) => setBillAmount(e.target.value)}
                placeholder={`Est. Amount (${data.profile.currency})`}
                className="px-4 py-3 rounded-2xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              />
              <input
                type="number"
                min={1}
                max={31}
                value={billDueDay}
                onChange={(e) => setBillDueDay(e.target.value)}
                placeholder="Due day (1-31)"
                className="px-4 py-3 rounded-2xl text-sm outline-none"
                style={{
                  backgroundColor: 'var(--surface-soft)',
                  color: 'var(--text)',
                }}
              />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold px-1">
              <input
                type="checkbox"
                checked={billVariable}
                onChange={(e) => setBillVariable(e.target.checked)}
              />
              Amount varies every month (ask exact amount when paying)
            </label>
            <select
              value={billCategory}
              onChange={(e) =>
                setBillCategory(e.target.value as BillItem['category'])
              }
              className="w-full px-4 py-2.5 rounded-2xl text-xs font-semibold outline-none"
              style={{
                backgroundColor: 'var(--surface-soft)',
                color: 'var(--text)',
              }}
            >
              <option value="utilities">Utilities</option>
              <option value="kids">Kids / Taska</option>
              <option value="home">Home / Rent</option>
              <option value="car">Car</option>
              <option value="subscription">Subscription</option>
            </select>
            <button
              type="submit"
              className="w-full py-3 rounded-full text-sm font-extrabold"
              style={{
                backgroundColor: 'var(--primary)',
                color: 'var(--primary-text)',
              }}
            >
              Save Bill
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
