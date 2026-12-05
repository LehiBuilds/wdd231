// =============================================================================
// habits-page.js
// Page controller for the Habits page: the weekly table, Day and Week views,
// plus the log and edit dialogs.
//
// What is new compared with the grid-only version:
//   - selectedKey: the day shown in the Day view and in the progress strip
//   - currentView: the selected view (remembered between visits)
//   - one click listener on #habitsViews handles every host, so the grid,
//     the day cards and the week rows all share the same actions
// =============================================================================

import { createHabitDialog } from './habit-dialog.js';
import {
    clearLogValue,
    getLog,
    getQuickStep,
    loadHabits,
    loadLogs,
    setLogValue
} from './store.js';
import { addDays, fromDateKey, getWeekDates, toDateKey } from './utils.js';
import {
    formatWeekLabel,
    renderDayList,
    renderDayStrip,
    renderDaySummary,
    renderHabitsGrid,
    renderWeekList
} from './render-habits.js';

// ---------- Page elements ----------
const viewsHost = document.getElementById('habitsViews');
const stripHost = document.getElementById('habitsStrip');
const summaryHost = document.getElementById('habitsSummary');
const gridHost = document.getElementById('habitsGrid');
const dayHost = document.getElementById('habitsDay');
const weekHost = document.getElementById('habitsWeekList');
const weekLabel = document.getElementById('habitsWeekLabel');
const previousButton = document.getElementById('habitsPrevWeek');
const nextButton = document.getElementById('habitsNextWeek');
const thisWeekButton = document.getElementById('habitsThisWeek');
const addButton = document.getElementById('addHabitButton');

// ---------- Measurement dialog elements ----------
const popover = document.getElementById('measurementPopover');
const measurementForm = document.getElementById('measurementForm');
const measurementInput = document.getElementById('measurementValue');
const measurementNote = document.getElementById('measurementNote');
const popoverTitle = document.getElementById('measurementTitle');
const measurementDate = document.getElementById('measurementDate');
const measurementTargetSummary = document.getElementById('measurementTargetSummary');
const measurementUnit = document.getElementById('measurementUnit');
const measurementMinus = document.getElementById('measurementMinus');
const measurementPlus = document.getElementById('measurementPlus');
const measurementMinusStep = document.getElementById('measurementMinusStep');
const measurementPlusStep = document.getElementById('measurementPlusStep');

// ---------- Page state ----------
const VIEW_KEY = 'my-plan.habitsView';

let habits = loadHabits();
let logs = loadLogs();
let weekAnchor = new Date();
weekAnchor.setHours(12, 0, 0, 0);
let activeMeasurement = null;
let selectedKey = toDateKey(new Date()); // day shown in the Day view
let currentView = loadView();            // "day" or "week"

const habitDialog = createHabitDialog({
    onChange: (updated) => {
        habits = updated.habits;
        logs = updated.logs;
        render();
    }
});

// ---------- View selection ----------
function loadView() {
    try {
        return localStorage.getItem(VIEW_KEY) === 'week' ? 'week' : 'day';
    } catch {
        return 'day'; // storage can be blocked; fall back to the Day view
    }
}

function setView(view) {
    currentView = view === 'week' ? 'week' : 'day';
    viewsHost.dataset.view = currentView;
    viewsHost.querySelectorAll('[data-action="set-view"]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.view === currentView));
    });
    try {
        localStorage.setItem(VIEW_KEY, currentView);
    } catch {
        // Not being able to remember the view is fine.
    }
}

// Keeps selectedKey inside the week being shown. If it is not in this week,
// pick today (current week) or the last day of the week (past weeks).
function ensureSelectedDate(dates) {
    const keys = dates.map(toDateKey);
    if (keys.includes(selectedKey)) return;
    const todayKey = toDateKey(new Date());
    selectedKey = keys.includes(todayKey) ? todayKey : keys[6];
}

function render() {
    const dates = getWeekDates(weekAnchor);
    ensureSelectedDate(dates);
    const today = new Date();
    const selectedDate = dates.find((date) => toDateKey(date) === selectedKey);

    weekLabel.textContent = formatWeekLabel(dates);
    stripHost.innerHTML = renderDayStrip(habits, logs, dates, selectedKey, today);
    summaryHost.innerHTML = renderDaySummary(habits, logs, selectedDate, today);
    gridHost.innerHTML = renderHabitsGrid(habits, logs, dates, today);
    dayHost.innerHTML = renderDayList(habits, logs, selectedDate, today);
    weekHost.innerHTML = renderWeekList(habits, logs, dates, today);
    nextButton.disabled = toDateKey(dates[6]) >= toDateKey(new Date());
}

// ---------- Measurement dialog ----------
function closeMeasurement() {
    if (popover.open) popover.close();
    activeMeasurement = null;
}

function openMeasurement(habitId, dateKey) {
    const habit = habits.find((item) => item.id === habitId);
    if (!habit) return;
    const log = getLog(logs, habitId, dateKey);
    activeMeasurement = { habitId, dateKey };
    popoverTitle.textContent = habit.name;
    measurementDate.dateTime = dateKey;
    measurementDate.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    }).format(fromDateKey(dateKey));

    const unit = habit.target?.unit || '';
    const targetValue = habit.target?.value;
    const step = getQuickStep(habit);
    measurementUnit.textContent = unit;
    measurementUnit.hidden = !unit;
    measurementTargetSummary.textContent = targetValue == null || targetValue === ''
        ? 'Not set'
        : `${habit.target.type === 'at-most' ? 'At most' : 'At least'} ${targetValue}${unit ? ` ${unit}` : ''}`;
    measurementMinusStep.textContent = String(step);
    measurementPlusStep.textContent = String(step);
    measurementMinus.setAttribute('aria-label', `Decrease value by ${step}`);
    measurementPlus.setAttribute('aria-label', `Increase value by ${step}`);
    measurementInput.value = log ? log.value : (habit.target?.value ?? 0);
    measurementNote.value = log?.note || '';
    popover.showModal();
    measurementInput.focus();
}

popover.addEventListener('close', () => {
    activeMeasurement = null;
});

popover.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    closeMeasurement();
});

function updateMeasurement(amount) {
    if (!activeMeasurement) return;
    const habit = habits.find((item) => item.id === activeMeasurement.habitId);
    const step = getQuickStep(habit);
    const current = Number(measurementInput.value) || 0;
    measurementInput.value = Math.max(0, current + amount * step);
}

// ---------- Toolbar ----------
addButton.addEventListener('click', () => habitDialog.open());
previousButton.addEventListener('click', () => {
    weekAnchor = addDays(weekAnchor, -7);
    render();
});
nextButton.addEventListener('click', () => {
    const candidate = addDays(weekAnchor, 7);
    if (toDateKey(candidate) <= toDateKey(new Date())) {
        weekAnchor = candidate;
        render();
    }
});
thisWeekButton.addEventListener('click', () => {
    weekAnchor = new Date();
    weekAnchor.setHours(12, 0, 0, 0);
    selectedKey = toDateKey(new Date()); // jump back to today as well
    render();
});

// ---------- Actions from the grid, day cards, week rows, strip and toggle ----------
viewsHost.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || button.disabled) return;
    const { action, habitId, date } = button.dataset;

    if (action === 'set-view') {
        setView(button.dataset.view);
        return;
    }
    if (action === 'select-day') {
        selectedKey = date;
        render();
        return;
    }
    if (action === 'edit-habit') {
        habitDialog.open(habitId);
        return;
    }
    if (action === 'toggle-check') {
        const log = getLog(logs, habitId, date);
        logs = log?.value ? clearLogValue(habitId, date) : setLogValue(habitId, date, true);
        render();
        return;
    }
    if (action === 'edit-measurement') openMeasurement(habitId, date);
});

// ---------- Measurement dialog buttons ----------
document.getElementById('measurementMinus').addEventListener('click', () => updateMeasurement(-1));
document.getElementById('measurementPlus').addEventListener('click', () => updateMeasurement(1));
document.getElementById('measurementTarget').addEventListener('click', () => {
    if (!activeMeasurement) return;
    const habit = habits.find((item) => item.id === activeMeasurement.habitId);
    measurementInput.value = habit.target?.value ?? 0;
});
measurementForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!activeMeasurement) return;
    const value = Number(measurementInput.value);
    if (!Number.isFinite(value) || value < 0) return;
    logs = setLogValue(activeMeasurement.habitId, activeMeasurement.dateKey, value, measurementNote.value.trim());
    closeMeasurement();
    render();
});
document.getElementById('measurementClear').addEventListener('click', () => {
    if (!activeMeasurement) return;
    logs = clearLogValue(activeMeasurement.habitId, activeMeasurement.dateKey);
    closeMeasurement();
    render();
});
document.getElementById('measurementCancel').addEventListener('click', closeMeasurement);
document.getElementById('measurementCancelButton').addEventListener('click', closeMeasurement);

// ---------- Start ----------
setView(currentView);
render();