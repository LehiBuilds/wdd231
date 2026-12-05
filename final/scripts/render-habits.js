// =============================================================================
// render-habits.js
// Builds the HTML for the Habits page. Event handling stays in habits-page.js.
//
// Renderers for the Habits page:
//   renderHabitsGrid  - tablet/desktop Monday-to-Sunday table
//   renderDaySummary  - "Today · 1 of 9 done" progress strip
//   renderDayStrip    - week strip that picks the day (M T W T F S S)
//   renderDayList     - phone Day view: one large card per habit for the picked day
//   renderWeekList    - phone Week view: one two-line row per habit
//
// All of them share getLogState(), so a habit looks "done", "missed" or
// "below target" in exactly the same way everywhere.
// =============================================================================

import {
    getLog,
    isHabitComplete,
    isScheduledOn
} from './store.js';
import {
    escapeHTML,
    formatHabitArea,
    getMaterialSymbol,
    toDateKey,
    WEEKDAY_SHORT
} from './utils.js';

const EMPTY_HABITS_HTML = '<div class="empty-state"><p>No habits yet.</p><p>Add a habit to start tracking your week.</p></div>';

// Date formatters are created once and reused.
const WEEKDAY_LONG = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
const SHORT_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const SHORT_DATE_WITH_DAY = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const FULL_DATE = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

// -----------------------------------------------------------------------------
// Shared helpers
// -----------------------------------------------------------------------------

function getArea(habit) {
    return (habit.area || 'other').trim().toLowerCase() || 'other';
}

// "30 minutes · at most" for measurable habits, "Daily check" for check habits.
function getHabitMeta(habit) {
    return habit.type === 'measurable'
        ? `${habit.target?.value ?? ''} ${habit.target?.unit || ''} · ${habit.target?.type === 'at-most' ? 'at most' : 'at least'}`
        : 'Daily check';
}

// Long units are shortened so they fit inside the phone log button.
function shortUnit(unit) {
    const names = { minutes: 'min', minute: 'min', hours: 'hr', hour: 'hr' };
    return names[unit] || unit || '';
}

// Works out what one habit looks like on one date.
// state: not-planned | future | done | below-target | missed | empty
function getLogState(habit, date, logs, todayKey) {
    const dateKey = toDateKey(date);
    const log = getLog(logs, habit.id, dateKey);
    const planned = isScheduledOn(habit, date);
    const isFuture = dateKey > todayKey;
    const isToday = dateKey === todayKey;

    let state = 'not-planned';
    let label = 'Not planned';
    let value = '';

    if (planned && isFuture) {
        state = 'future';
        label = 'Future date';
    } else if (planned && habit.type === 'check' && log?.value) {
        state = 'done';
        label = 'Completed';
        value = '✓';
    } else if (planned && habit.type === 'measurable' && log) {
        state = isHabitComplete(habit, log) ? 'done' : 'below-target';
        label = `${log.value} ${habit.target?.unit || ''}`.trim();
        value = escapeHTML(log.value);
    } else if (planned && dateKey < todayKey) {
        state = 'missed';
        label = 'Missed';
    } else if (planned) {
        state = 'empty';
        label = 'Not logged';
    }

    return {
        dateKey,
        isToday,
        state,
        label,
        value,
        disabled: !planned || isFuture,
        action: habit.type === 'check' ? 'toggle-check' : 'edit-measurement'
    };
}

// The little symbol inside a grid cell or a week-row circle.
function getGlyph(habit, info) {
    if (info.value !== '') return info.value;
    if (info.state === 'missed') return '–';
    if (info.state === 'not-planned') return '·';
    return habit.type === 'check' ? '✓' : '+';
}

// Shared attributes for every log button (grid, day card, week row).
function logAttributes(habit, info) {
    return `data-action="${info.action}" data-habit-id="${escapeHTML(habit.id)}"
                data-date="${info.dateKey}" aria-label="${escapeHTML(habit.name)}: ${escapeHTML(info.label)}"
                title="${escapeHTML(info.label)}" ${info.disabled ? 'disabled' : ''}`;
}

// How many habits are planned on a date, and how many of those are done.
function getDayProgress(habits, logs, date) {
    const dateKey = toDateKey(date);
    let planned = 0;
    let done = 0;
    habits.forEach((habit) => {
        if (!isScheduledOn(habit, date)) return;
        planned += 1;
        if (isHabitComplete(habit, getLog(logs, habit.id, dateKey))) done += 1;
    });
    return { planned, done };
}

// -----------------------------------------------------------------------------
// Desktop / tablet: weekly grid (same markup as before)
// -----------------------------------------------------------------------------

function renderCell(habit, date, logs, todayKey) {
    const info = getLogState(habit, date, logs, todayKey);
    return `
        <td class="habit-grid__cell habit-grid__cell--${info.state}${info.isToday ? ' is-today' : ''}">
            <button class="habit-grid__log" type="button"
                ${logAttributes(habit, info)}>
                <span>${getGlyph(habit, info)}</span>
            </button>
        </td>`;
}

function renderHabitRow(habit, dates, logs, todayKey) {
    const area = getArea(habit);
    const plannedCount = dates.filter((date) => isScheduledOn(habit, date)).length;
    const completedCount = dates.filter((date) => {
        const log = getLog(logs, habit.id, toDateKey(date));
        return isScheduledOn(habit, date) && isHabitComplete(habit, log);
    }).length;

    return `
        <tr class="habit-grid__row" data-area="${escapeHTML(area)}">
            <th scope="row" class="habit-grid__name">
                <button type="button" class="habit-grid__edit" data-action="edit-habit" data-habit-id="${escapeHTML(habit.id)}" title="${escapeHTML(habit.name)}">
                    <span class="icon" aria-hidden="true">${escapeHTML(getMaterialSymbol(habit.icon))}</span>
                    <span class="habit-grid__name-text">
                        <span class="habit-grid__area-label" data-area="${escapeHTML(area)}">${escapeHTML(formatHabitArea(area))}</span>
                        <strong>${escapeHTML(habit.name)}</strong>
                        <small class="habit-grid__name-meta">
                            <span class="habit-grid__habit-meta">${escapeHTML(getHabitMeta(habit))}</span>
                        </small>
                    </span>
                </button>
            </th>
            ${dates.map((date) => renderCell(habit, date, logs, todayKey)).join('')}
            <td class="habit-grid__total">${completedCount}/${plannedCount}</td>
        </tr>`;
}

export function renderHabitsGrid(habits, logs, dates, today = new Date()) {
    const todayKey = toDateKey(today);

    if (!habits.length) {
        return EMPTY_HABITS_HTML;
    }

    const headers = dates.map((date, index) => {
        const todayClass = toDateKey(date) === todayKey ? ' is-today' : '';
        return `<th class="habit-grid__day${todayClass}" scope="col"><span>${WEEKDAY_SHORT[index]}</span><strong>${date.getDate()}</strong></th>`;
    }).join('');

    return `
        <div class="habit-grid-scroll" role="region" aria-label="Weekly habit tracker" tabindex="0">
            <table class="habit-grid">
                <thead><tr><th class="habit-grid__corner" scope="col">Habit</th>${headers}<th scope="col" class="habit-grid__total-head">Week</th></tr></thead>
                <tbody>${habits.map((habit) => renderHabitRow(habit, dates, logs, todayKey)).join('')}</tbody>
            </table>
        </div>`;
}

// -----------------------------------------------------------------------------
// Progress strip: "Today · 1 of 9 done" (all screen sizes, for the picked day)
// -----------------------------------------------------------------------------

export function renderDaySummary(habits, logs, date, today = new Date()) {
    if (!habits.length) return '';

    const { planned, done } = getDayProgress(habits, logs, date);
    const isToday = toDateKey(date) === toDateKey(today);
    const title = isToday ? 'Today' : WEEKDAY_LONG.format(date);
    const subtitle = isToday ? SHORT_DATE_WITH_DAY.format(date) : SHORT_DATE.format(date);
    const percent = planned ? Math.round((done / planned) * 100) : 0;
    const count = planned ? `${done} of ${planned} done` : 'Nothing planned';

    return `
        <section class="hp-summary" aria-label="Progress for ${escapeHTML(title)}">
            <div class="hp-summary__text">
                <strong>${escapeHTML(title)}</strong>
                <span>${escapeHTML(subtitle)}</span>
            </div>
            <p class="hp-summary__count">${count}</p>
            <div class="hp-summary__bar" role="progressbar" aria-label="Habits done"
                aria-valuemin="0" aria-valuemax="${planned}" aria-valuenow="${done}">
                <span style="width: ${percent}%"></span>
            </div>
        </section>`;
}

// -----------------------------------------------------------------------------
// Phone: week strip that picks the day shown in the Day view
// -----------------------------------------------------------------------------

export function renderDayStrip(habits, logs, dates, selectedKey, today = new Date()) {
    const todayKey = toDateKey(today);

    const buttons = dates.map((date, index) => {
        const dateKey = toDateKey(date);
        const { planned, done } = getDayProgress(habits, logs, date);
        const isSelected = dateKey === selectedKey;
        const isFuture = dateKey > todayKey;
        // Dot under the date: all done / some done / nothing yet.
        const dot = planned && done === planned ? 'all' : done > 0 ? 'some' : 'none';

        return `
            <button class="hp-strip__day${isSelected ? ' is-selected' : ''}${dateKey === todayKey ? ' is-today' : ''}"
                type="button" data-action="select-day" data-date="${dateKey}"
                aria-pressed="${isSelected}" aria-label="${escapeHTML(FULL_DATE.format(date))}" ${isFuture ? 'disabled' : ''}>
                <span class="hp-strip__name">${WEEKDAY_SHORT[index]}</span>
                <strong class="hp-strip__num">${date.getDate()}</strong>
                <span class="hp-strip__dot hp-strip__dot--${dot}" aria-hidden="true"></span>
            </button>`;
    }).join('');

    return `<div class="hp-strip" role="group" aria-label="Choose a day">${buttons}</div>`;
}

// -----------------------------------------------------------------------------
// Phone, Day view: one large card per habit planned on the picked day
// -----------------------------------------------------------------------------

function renderDayCard(habit, date, logs, todayKey) {
    const info = getLogState(habit, date, logs, todayKey);
    const area = getArea(habit);
    const hasValue = info.state === 'done' || info.state === 'below-target';

    // Right-hand control. Check habits show a check; measurable habits show
    // "+ Log" until a value exists, then the value with a short unit.
    let control;
    if (habit.type === 'check') {
        control = '<span class="icon" aria-hidden="true">check</span>';
    } else if (hasValue) {
        const unit = shortUnit(habit.target?.unit);
        control = `<span class="hp-card__value">${info.value}</span>${unit ? `<span class="hp-card__unit">${escapeHTML(unit)}</span>` : ''}`;
    } else {
        control = '<span class="icon" aria-hidden="true">add</span><span>Log</span>';
    }

    return `
        <article class="hp-card hp-area" data-area="${escapeHTML(area)}">
            <button type="button" class="hp-card__info" data-action="edit-habit" data-habit-id="${escapeHTML(habit.id)}" title="${escapeHTML(habit.name)}">
                <span class="hp-card__icon icon" aria-hidden="true">${escapeHTML(getMaterialSymbol(habit.icon))}</span>
                <span class="hp-card__text">
                    <span class="hp-pill">${escapeHTML(formatHabitArea(area))}</span>
                    <strong>${escapeHTML(habit.name)}</strong>
                    <small>${escapeHTML(getHabitMeta(habit))}</small>
                </span>
            </button>
            <button class="hp-log hp-card__log hp-log--${info.state}${habit.type === 'check' ? ' hp-card__log--check' : ''}" type="button"
                ${logAttributes(habit, info)}>
                ${control}
            </button>
        </article>`;
}

export function renderDayList(habits, logs, date, today = new Date()) {
    if (!habits.length) return EMPTY_HABITS_HTML;

    const todayKey = toDateKey(today);
    const planned = habits.filter((habit) => isScheduledOn(habit, date));
    if (!planned.length) {
        return '<div class="empty-state"><p>Nothing planned for this day.</p></div>';
    }

    return `<div class="hp-list">${planned.map((habit) => renderDayCard(habit, date, logs, todayKey)).join('')}</div>`;
}

// -----------------------------------------------------------------------------
// Phone, Week view: name and area on top, seven small circles below
// -----------------------------------------------------------------------------

function renderWeekRow(habit, dates, logs, todayKey) {
    const area = getArea(habit);
    const plannedCount = dates.filter((date) => isScheduledOn(habit, date)).length;
    const completedCount = dates.filter((date) => {
        const log = getLog(logs, habit.id, toDateKey(date));
        return isScheduledOn(habit, date) && isHabitComplete(habit, log);
    }).length;

    const days = dates.map((date, index) => {
        const info = getLogState(habit, date, logs, todayKey);
        return `
            <div class="hp-wrow__day${info.isToday ? ' is-today' : ''}">
                <span class="hp-wrow__day-name">${WEEKDAY_SHORT[index]}</span>
                <button class="hp-log hp-wrow__log hp-log--${info.state}" type="button"
                    ${logAttributes(habit, info)}>
                    <span>${getGlyph(habit, info)}</span>
                </button>
            </div>`;
    }).join('');

    return `
        <article class="hp-wrow hp-area" data-area="${escapeHTML(area)}">
            <header class="hp-wrow__head">
                <button type="button" class="hp-wrow__info" data-action="edit-habit" data-habit-id="${escapeHTML(habit.id)}" title="${escapeHTML(habit.name)}">
                    <span class="hp-wrow__icon icon" aria-hidden="true">${escapeHTML(getMaterialSymbol(habit.icon))}</span>
                    <strong>${escapeHTML(habit.name)}</strong>
                </button>
                <span class="hp-pill">${escapeHTML(formatHabitArea(area))}</span>
                <span class="hp-wrow__total">${completedCount}/${plannedCount}</span>
            </header>
            <div class="hp-wrow__days">${days}</div>
        </article>`;
}

export function renderWeekList(habits, logs, dates, today = new Date()) {
    if (!habits.length) return EMPTY_HABITS_HTML;

    const todayKey = toDateKey(today);
    return `<div class="hp-list">${habits.map((habit) => renderWeekRow(habit, dates, logs, todayKey)).join('')}</div>`;
}

// -----------------------------------------------------------------------------
// Week label shown in the toolbar ("Nov 23 – 29, 2026")
// -----------------------------------------------------------------------------

export function formatWeekLabel(dates) {
    const first = dates[0];
    const last = dates[6];
    const sameMonth = first.getMonth() === last.getMonth();
    const month = new Intl.DateTimeFormat(undefined, { month: 'short' });
    return sameMonth
        ? `${month.format(first)} ${first.getDate()} – ${last.getDate()}, ${last.getFullYear()}`
        : `${month.format(first)} ${first.getDate()} – ${month.format(last)} ${last.getDate()}, ${last.getFullYear()}`;
}