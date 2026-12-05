import { getLog, getHabitsForDate, isHabitComplete, loadHabits, loadLogs } from './store.js';
import { escapeHTML, formatHabitArea, getMaterialSymbol, toDateKey } from './utils.js';
import { renderDaySummary } from './render-habits.js';
import { loadInspirationQuote } from './inspiration.js';
import { loadWeather } from './weather.js';

const homeDate = document.getElementById('homeDate');
const homeGreeting = document.getElementById('homeGreeting');
const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const weatherContent = document.getElementById('weatherContent');
const summaryHost = document.getElementById('todaySummary');
const habitsHost = document.getElementById('todayHabits');

function renderGreeting(date = new Date()) {
    homeDate.textContent = new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
    }).format(date);

    const hour = date.getHours();
    homeGreeting.textContent = hour < 12
        ? 'Good morning, Lehi!'
        : hour < 18
            ? 'Good afternoon, Lehi!'
            : 'Good evening, Lehi!';
}

function renderHabit(habit, log) {
    const complete = isHabitComplete(habit, log);
    const targetValue = habit.target?.value;
    const hasTarget = targetValue !== undefined && targetValue !== null && targetValue !== '';
    const status = habit.type === 'check'
        ? log ? (complete ? 'Complete' : 'Not done') : 'Not logged'
        : complete ? 'Complete' : log ? 'Logged' : 'Not logged';
    const area = formatHabitArea(habit.area);
    const areaKey = String(habit.area || 'other').trim().toLowerCase() || 'other';
    const unit = habit.target?.unit || '';
    let progress;

    if (habit.type === 'check') {
        progress = `<span class="home-habit__value">${log ? (complete ? 'Done' : 'Not done') : 'Not logged'}</span>`;
    } else {
        if (hasTarget) {
            const actual = log ? escapeHTML(log.value) : '—';
            progress = `<span class="home-habit__value"><strong>${actual}</strong> / ${escapeHTML(targetValue)}${unit ? ` ${escapeHTML(unit)}` : ''}</span>`;
        } else {
            const actual = log
                ? `${escapeHTML(log.value)}${unit ? ` ${escapeHTML(unit)}` : ''}`
                : 'Not logged';
            progress = `<span class="home-habit__value">${actual} <span aria-hidden="true">&middot;</span> No goal set</span>`;
        }
    }

    return `
        <article class="home-habit hp-area${complete ? ' is-complete' : ''}" data-area="${escapeHTML(areaKey)}">
            <span class="home-habit__icon icon" aria-hidden="true">${escapeHTML(getMaterialSymbol(habit.icon))}</span>
            <div class="home-habit__details">
                <span class="home-habit__area hp-pill">${escapeHTML(area)}</span>
                <h2>${escapeHTML(habit.name)}</h2>
                ${progress}
            </div>
            <span class="home-habit__status">${escapeHTML(status)}</span>
        </article>`;
}

function renderTodayHabits(date = new Date()) {
    const habits = getHabitsForDate(loadHabits(), date);
    const logs = loadLogs();
    const dateKey = toDateKey(date);

    if (!habits.length) {
        summaryHost.innerHTML = '';
        habitsHost.innerHTML = `
            <div class="empty-state">
                <p>Nothing planned for today.</p>
                <p>Add or schedule habits in the tracker to see them here.</p>
            </div>`;
        return;
    }

    summaryHost.innerHTML = renderDaySummary(habits, logs, date, date);
    habitsHost.innerHTML = habits
        .map((habit) => renderHabit(habit, getLog(logs, habit.id, dateKey)))
        .join('');
}

renderGreeting();
renderTodayHabits();
loadWeather(weatherContent);
loadInspirationQuote(quoteText, quoteAuthor);
