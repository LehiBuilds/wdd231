import {
    getLog,
    isHabitComplete,
    isScheduledOn
} from './store.js';
import {
    escapeHTML,
    formatHabitArea,
    getMaterialSymbol,
    toDateKey
} from './utils.js';

const EMPTY_HABITS_HTML = '<div class="empty-state"><p>No habits to review yet.</p><p>Add a habit to start building your progress history.</p></div>';
const ANALYSIS_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const ANALYSIS_DATE_WITH_YEAR = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

function getRangeProgress(habits, logs, dates) {
    return habits.reduce((total, habit) => {
        dates.forEach((date) => {
            if (!isScheduledOn(habit, date)) return;
            total.planned += 1;
            if (isHabitComplete(habit, getLog(logs, habit.id, toDateKey(date)))) {
                total.done += 1;
            }
        });
        return total;
    }, { planned: 0, done: 0 });
}

function renderAnalysisProgress(progress, label) {
    const percent = progress.planned ? Math.round((progress.done / progress.planned) * 100) : 0;
    const percentLabel = progress.planned ? `${percent}%` : '—';
    const countLabel = progress.planned
        ? `${progress.done} of ${progress.planned} scheduled`
        : 'No scheduled days';

    return `
        <div class="hp-analysis__progress">
            <div class="hp-analysis__stats">
                <span>${escapeHTML(countLabel)}</span>
                <strong>${percentLabel}</strong>
            </div>
            <div class="hp-analysis__bar" role="progressbar" aria-label="${escapeHTML(label)}"
                aria-valuemin="0" aria-valuemax="${progress.planned}" aria-valuenow="${progress.done}">
                <span style="width: ${percent}%"></span>
            </div>
        </div>`;
}

function renderAnalysisRow(habit, logs, dates) {
    const progress = getRangeProgress([habit], logs, dates);
    const area = (habit.area || 'other').trim().toLowerCase() || 'other';
    return `
        <article class="hp-analysis__row hp-area" data-area="${escapeHTML(area)}">
            <div class="hp-analysis__habit">
                <span class="hp-analysis__icon icon" aria-hidden="true">${escapeHTML(getMaterialSymbol(habit.icon))}</span>
                <span class="hp-analysis__name">
                    <span class="hp-pill">${escapeHTML(formatHabitArea(area))}</span>
                    <strong>${escapeHTML(habit.name)}</strong>
                </span>
            </div>
            ${renderAnalysisProgress(progress, `${habit.name} completion`)}
        </article>`;
}

export function renderHabitAnalysis(habits, logs, dates) {
    if (!habits.length) return EMPTY_HABITS_HTML;

    const overall = getRangeProgress(habits, logs, dates);
    const start = dates[0];
    const end = dates[dates.length - 1];
    const rangeLabel = start.getFullYear() === end.getFullYear()
        ? `${ANALYSIS_DATE.format(start)} – ${ANALYSIS_DATE_WITH_YEAR.format(end)}`
        : `${ANALYSIS_DATE_WITH_YEAR.format(start)} – ${ANALYSIS_DATE_WITH_YEAR.format(end)}`;

    return `
        <section class="hp-analysis" aria-labelledby="reviewAnalysisHeading">
            <header class="hp-analysis__header">
                <div>
                    <h2 id="reviewAnalysisHeading">Last 30 days</h2>
                    <p>${escapeHTML(rangeLabel)} · scheduled days only</p>
                </div>
            </header>
            <div class="hp-analysis__overall">
                <strong>Overall progress</strong>
                ${renderAnalysisProgress(overall, 'Overall habit completion')}
            </div>
            <div class="hp-analysis__list">
                ${habits.map((habit) => renderAnalysisRow(habit, logs, dates)).join('')}
            </div>
        </section>`;
}
