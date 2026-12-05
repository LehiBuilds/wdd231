// =============================================================================
// utils.js
// Small, shared helper functions (no app state lives here).
// Every page imports from this file, so each helper is only written once.
// =============================================================================

// ISO weekday numbers are used everywhere: 1 = Monday ... 7 = Sunday.
export const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7];
export const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// -----------------------------------------------------------------------------
// Text helpers
// -----------------------------------------------------------------------------

// Escape text before placing it in HTML so stored values cannot become markup.
export function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => {
        const replacements = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        };
        return replacements[character];
    });
}

// "physical" -> "Physical". Empty values become "Other".
export function formatHabitArea(area) {
    const cleanedArea = String(area || '').trim();
    return cleanedArea
        ? cleanedArea.charAt(0).toUpperCase() + cleanedArea.slice(1)
        : 'Other';
}

// Some seed habits use short icon names; map them to Material Symbols names.
export function getMaterialSymbol(icon) {
    const aliases = {
        dumbbell: 'fitness_center',
        sunrise: 'wb_sunny',
        moon: 'dark_mode',
        'book-open': 'menu_book',
        brain: 'psychology',
        'book-heart': 'auto_stories',
        heart: 'favorite',
        users: 'groups'
    };
    return aliases[icon] || icon || 'check_circle';
}

// -----------------------------------------------------------------------------
// Date helpers
// Dates are stored as "YYYY-MM-DD" strings ("date keys") so they sort correctly
// and never suffer from time-zone surprises.
// -----------------------------------------------------------------------------

// Date -> "2026-11-23" (uses the local time zone, not UTC).
export function toDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// "2026-11-23" -> Date at noon (noon avoids daylight-saving edge cases).
export function fromDateKey(dateKey) {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day, 12, 0, 0, 0);
}

// Return a NEW date moved forward (or backward with a negative amount).
export function addDays(date, amount) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + amount);
    return copy;
}

// JavaScript uses 0 = Sunday. We convert to ISO: 1 = Monday ... 7 = Sunday.
export function getIsoWeekday(date) {
    const day = date.getDay();
    return day === 0 ? 7 : day;
}

// Monday of the week that contains the given date.
export function getMonday(date) {
    const monday = new Date(date);
    monday.setHours(12, 0, 0, 0);
    monday.setDate(monday.getDate() - (getIsoWeekday(monday) - 1));
    return monday;
}

// The seven dates (Monday to Sunday) of the week that contains the given date.
export function getWeekDates(date = new Date()) {
    const monday = getMonday(date);
    return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

// The rolling 30 local calendar dates ending on the given date.
export function getLast30Days(endDate = new Date()) {
    const end = new Date(endDate);
    end.setHours(12, 0, 0, 0);
    return Array.from({ length: 30 }, (_, index) => addDays(end, index - 29));
}

// -----------------------------------------------------------------------------
// Time-of-day helpers
// Times are stored as "HH:MM" strings (what <input type="time"> produces).
// -----------------------------------------------------------------------------

// "05:30" -> 330. Returns null when the value is empty or invalid.
export function timeToMinutes(time) {
    if (!time || !/^\d{1,2}:\d{2}$/.test(time)) {
        return null;
    }
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

// 330 -> "05:30"
export function minutesToTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60) % 24;
    const minutes = totalMinutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// "17:05" -> "5:05 PM"
export function formatTime(time) {
    const totalMinutes = timeToMinutes(time);
    if (totalMinutes === null) {
        return '';
    }
    const hours = Math.floor(totalMinutes / 60);
    const minutes = String(totalMinutes % 60).padStart(2, '0');
    const suffix = hours >= 12 && hours < 24 ? 'PM' : 'AM';
    const twelveHour = hours % 12 === 0 ? 12 : hours % 12;
    return `${twelveHour}:${minutes} ${suffix}`;
}

// ("05:00", 10) -> "5:00 AM – 5:10 AM"
export function formatTimeRange(startTime, durationMin) {
    const start = timeToMinutes(startTime);
    if (start === null) {
        return '';
    }
    const end = Math.min(start + Number(durationMin || 0), 24 * 60);
    return `${formatTime(startTime)} – ${formatTime(minutesToTime(end))}`;
}

// -----------------------------------------------------------------------------
// Habit display helpers
// -----------------------------------------------------------------------------

// Short, human description of when a habit repeats.
export function formatSchedule(schedule) {
    if (!schedule) {
        return 'Daily';
    }
    if (schedule.type === 'daily') {
        return 'Daily';
    }
    if (schedule.type === 'weekly') {
        const days = Array.isArray(schedule.days) ? schedule.days : [];
        return days.length
            ? [...days].sort().map((day) => WEEKDAY_SHORT[day - 1]).join(', ')
            : 'Weekly';
    }
    if (schedule.type === 'monthly') {
        return `Monthly on day ${schedule.dayOfMonth || 1}`;
    }
    // Fallback for any older/custom schedule type: "every-n-days" -> "every n days".
    return String(schedule.type || 'Daily').replace(/-/g, ' ');
}

// Show check values as words and measurable values with their unit.
export function formatLogValue(habit, value) {
    if (habit.type === 'check') {
        return value ? 'Completed' : 'Not completed';
    }
    return `${value} ${habit.target?.unit || ''}`.trim();
}
