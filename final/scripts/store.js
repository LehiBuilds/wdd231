// =============================================================================
// store.js
// The "data layer" of the app. It is the ONLY file that reads or writes
// localStorage, and it holds the rules about habits (is it scheduled today?
// is it complete? what is the streak?).
//
// The Home and Habits pages call the functions below, keeping page logic
// separate from storage details.
// =============================================================================

import { HABITS } from './habits.js';
import { HABIT_LOGS } from './habitsLogs.js';
import { ALL_DAYS, addDays, getIsoWeekday, timeToMinutes, toDateKey } from './utils.js';

// The habits key keeps its old name so habits you already edited are not lost.
const HABITS_KEY = 'my-plan-habits-v1';
const LOGS_KEY = 'my-plan-logs-v1';
const DECEMBER_5_LOGS_MIGRATION_KEY = 'my-plan-logs-december-5-migrated';
const DEFAULT_DURATION_MIN = 30;

// -----------------------------------------------------------------------------
// Low-level storage helpers
// -----------------------------------------------------------------------------

// Read JSON from localStorage. Returns null when missing or broken.
function readJSON(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

// Write JSON to localStorage. Fails silently (e.g. private browsing mode).
function writeJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        console.warn(`Could not save "${key}" to localStorage.`);
        return false;
    }
}

// -----------------------------------------------------------------------------
// Habits
// -----------------------------------------------------------------------------

// Older saved habits only had { type: 'daily' } in their schedule. This fills in
// the newer fields (days, startTime, durationMin) so every habit has the same
// shape. Values come from the saved habit first, then from the seed habit with
// the same id, then from safe defaults.
function normalizeHabit(habit) {
    const seed = HABITS.find((item) => item.id === habit.id);
    const schedule = habit.schedule || { type: 'daily' };
    const seedSchedule = seed?.schedule || {};

    return {
        ...habit,
        schedule: {
            ...schedule,
            days: Array.isArray(schedule.days) && schedule.days.length
                ? schedule.days
                : [...(seedSchedule.days || ALL_DAYS)],
            dayOfMonth: schedule.dayOfMonth ?? 1,
            // '' means "no fixed start time".
            startTime: schedule.startTime ?? seedSchedule.startTime ?? habit.reminder?.time ?? '',
            durationMin: schedule.durationMin ?? seedSchedule.durationMin ?? DEFAULT_DURATION_MIN
        }
    };
}

// Load all habits (saved ones first, otherwise the starter habits).
export function loadHabits() {
    const saved = readJSON(HABITS_KEY);
    const habits = Array.isArray(saved) ? saved : structuredClone(HABITS);
    return habits.map(normalizeHabit);
}

// Add a new habit, or replace the habit that has the same id. Returns the list.
export function saveHabit(habit) {
    const habits = loadHabits();
    const index = habits.findIndex((item) => item.id === habit.id);

    if (index === -1) {
        habits.push(habit);
    } else {
        habits[index] = habit;
    }

    writeJSON(HABITS_KEY, habits);
    return habits;
}

// Remove a habit AND every log that belongs to it. Returns the new habit list.
export function deleteHabit(habitId) {
    const habits = loadHabits().filter((habit) => habit.id !== habitId);
    const logs = loadLogs().filter((log) => log.habitId !== habitId);

    writeJSON(HABITS_KEY, habits);
    writeJSON(LOGS_KEY, logs);
    return habits;
}

// Make a unique id for a new habit: "morning-run-lp3k2x".
export function createHabitId(name) {
    const slug = String(name)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'habit';
    return `${slug}-${Date.now().toString(36)}`;
}

// -----------------------------------------------------------------------------
// Logs (one log = one habit on one day)
// A MISSING log means "not logged". A log with value 0 / false means the
// person logged it as zero.
// -----------------------------------------------------------------------------

// Load all logs. The first time, the starter logs are copied into localStorage.
export function loadLogs() {
    const saved = readJSON(LOGS_KEY);
    if (Array.isArray(saved)) {
        let december5MigrationComplete = false;
        try {
            december5MigrationComplete = localStorage.getItem(DECEMBER_5_LOGS_MIGRATION_KEY) === 'true';
        } catch {
            console.warn('Could not read the December 5 logs migration status.');
        }

        if (!december5MigrationComplete) {
            const december5Logs = HABIT_LOGS.filter((log) => log.date === '2026-12-05');
            const missingLogs = december5Logs.filter((log) => !getLog(saved, log.habitId, log.date));
            const logs = missingLogs.length
                ? [...saved, ...structuredClone(missingLogs)]
                : saved;

            if (!missingLogs.length || writeJSON(LOGS_KEY, logs)) {
                try {
                    localStorage.setItem(DECEMBER_5_LOGS_MIGRATION_KEY, 'true');
                } catch {
                    console.warn('Could not save the December 5 logs migration status.');
                }
            }
            return logs;
        }
        return saved;
    }
    const seedLogs = structuredClone(HABIT_LOGS);
    writeJSON(LOGS_KEY, seedLogs);
    return seedLogs;
}

// Find the log for one habit on one day (or undefined).
export function getLog(logs, habitId, dateKey) {
    return logs.find((log) => log.habitId === habitId && log.date === dateKey);
}

// Create or update a log. Returns the new list of logs.
export function setLogValue(habitId, dateKey, value, note) {
    const logs = loadLogs();
    const existing = getLog(logs, habitId, dateKey);

    if (existing) {
        existing.value = value;
        if (note !== undefined) existing.note = String(note);
    } else {
        logs.push({ id: `log-${habitId}-${dateKey}`, habitId, date: dateKey, value, note: String(note ?? '') });
    }

    writeJSON(LOGS_KEY, logs);
    return logs;
}

// Remove a log so the day goes back to "not logged". Returns the new list.
export function clearLogValue(habitId, dateKey) {
    const logs = loadLogs().filter((log) => !(log.habitId === habitId && log.date === dateKey));
    writeJSON(LOGS_KEY, logs);
    return logs;
}

// -----------------------------------------------------------------------------
// Habit rules
// -----------------------------------------------------------------------------

// Does a measured value meet the habit's target?
//   'at-least' -> value must be >= target     'at-most' -> value must be <= target
export function isMeasurementOnTarget(habit, value) {
    const measurement = Number(value);
    const target = Number(habit.target?.value);
    return habit.target?.type === 'at-most'
        ? measurement <= target
        : measurement >= target;
}

// A habit is complete when its log exists and meets the goal.
export function isHabitComplete(habit, log) {
    if (!log) {
        return false;
    }
    if (habit.type === 'check') {
        return Boolean(log.value);
    }
    return Boolean(habit.target) && isMeasurementOnTarget(habit, log.value);
}

// Is the habit planned for this date?
//   daily   -> every day
//   weekly  -> only on the chosen weekdays
//   monthly -> only on the chosen day of the month
export function isScheduledOn(habit, date) {
    const schedule = habit.schedule || { type: 'daily' };

    if (schedule.type === 'weekly') {
        return (schedule.days || ALL_DAYS).includes(getIsoWeekday(date));
    }
    if (schedule.type === 'monthly') {
        return date.getDate() === Number(schedule.dayOfMonth || 1);
    }
    return true; // 'daily' and any older schedule type
}

// Habits planned for a date, ordered by start time (no time goes last).
export function getHabitsForDate(habits, date) {
    return habits
        .filter((habit) => isScheduledOn(habit, date))
        .sort((first, second) => {
            const firstStart = timeToMinutes(first.schedule.startTime) ?? Infinity;
            const secondStart = timeToMinutes(second.schedule.startTime) ?? Infinity;
            return firstStart - secondStart || first.name.localeCompare(second.name);
        });
}

// How much the +/- buttons change a measurable value: 5 for minutes, else 1.
export function getQuickStep(habit) {
    return habit.target?.unit === 'minutes' ? 5 : 1;
}

// Number of days in a row the habit was completed.
// Days when the habit was NOT scheduled are skipped (they neither add nor break
// the streak). Today does not break the streak while it is still unfinished.
export function getCurrentStreak(habit, logs) {
    let cursor = new Date();
    cursor.setHours(12, 0, 0, 0);

    if (!isHabitComplete(habit, getLog(logs, habit.id, toDateKey(cursor)))) {
        cursor = addDays(cursor, -1);
    }

    let streak = 0;
    for (let index = 0; index < 366; index += 1) {
        if (isScheduledOn(habit, cursor)) {
            if (!isHabitComplete(habit, getLog(logs, habit.id, toDateKey(cursor)))) {
                break;
            }
            streak += 1;
        }
        cursor = addDays(cursor, -1);
    }
    return streak;
}
