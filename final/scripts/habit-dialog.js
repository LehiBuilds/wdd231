// =============================================================================
// habit-dialog.js
// Shared add / edit / delete dialog for habits.
//
// The Habits page creates this controller and tells it what to do after a
// habit changes. This keeps the form and its storage rules in one place.
// =============================================================================

import {
    createHabitId,
    deleteHabit,
    loadHabits,
    loadLogs,
    saveHabit
} from './store.js';
import { ALL_DAYS } from './utils.js';

// Create and connect the habit dialog on the current page.
// `onChange` lets the page refresh its own view after a habit is saved/deleted.
export function createHabitDialog({ onChange = () => {} } = {}) {
    const dialog = document.getElementById('habitDialog');
    const form = document.getElementById('habitForm');
    const title = document.getElementById('habitDialogTitle');
    const deleteButton = document.getElementById('deleteHabitButton');
    const targetFields = document.getElementById('targetFields');
    const weeklyFields = document.getElementById('weeklyFields');
    const monthlyFields = document.getElementById('monthlyFields');
    const dayPickerError = document.getElementById('dayPickerError');
    const reminderTimeField = document.getElementById('reminderTimeField');

    // Fail early with a useful message if a page forgot to include the markup.
    if (!dialog || !form || !title || !deleteButton) {
        throw new Error('The habit dialog markup is missing from this page.');
    }

    // Show / hide fields that depend on the selected habit settings.
    function syncFormFields() {
        const isMeasurable = form.elements.type.value === 'measurable';
        const repeat = form.elements.schedule.value;
        const hasReminder = form.elements.reminderEnabled.checked;

        targetFields.hidden = !isMeasurable;
        targetFields.querySelectorAll('input').forEach((input) => {
            input.required = isMeasurable;
        });

        weeklyFields.hidden = repeat !== 'weekly';
        monthlyFields.hidden = repeat !== 'monthly';
        dayPickerError.hidden = true;

        reminderTimeField.hidden = !hasReminder;
        form.elements.reminderTime.required = hasReminder;
    }

    // Starting values for a brand-new habit.
    function createEmptyHabit() {
        return {
            id: '',
            name: '',
            area: '',
            icon: '',
            type: 'check',
            prompt: '',
            schedule: {
                type: 'daily',
                days: [...ALL_DAYS],
                dayOfMonth: 1,
                startTime: '',
                durationMin: 30
            },
            reminder: { enabled: false, time: '' },
            notes: ''
        };
    }

    // Fill the form from an existing habit, or reset it for a new one.
    function open(habitId = '') {
        const habits = loadHabits();
        const existing = habits.find((habit) => habit.id === habitId);
        const habit = existing || createEmptyHabit();
        const fields = form.elements;

        title.textContent = existing ? `Edit ${habit.name}` : 'Add habit';
        deleteButton.hidden = !existing;

        fields.id.value = habit.id;
        fields.name.value = habit.name;
        fields.area.value = habit.area || '';
        fields.icon.value = habit.icon || '';
        fields.type.value = habit.type;
        fields.prompt.value = habit.prompt || '';
        fields.notes.value = habit.notes || '';

        // Schedule settings.
        fields.schedule.value = habit.schedule.type;
        form.querySelectorAll('input[name="days"]').forEach((checkbox) => {
            checkbox.checked = habit.schedule.days.includes(Number(checkbox.value));
        });
        fields.dayOfMonth.value = habit.schedule.dayOfMonth || 1;
        fields.startTime.value = habit.schedule.startTime || '';
        fields.durationMin.value = habit.schedule.durationMin || 30;

        // Measurement target settings.
        fields.targetValue.value = habit.target?.value ?? '';
        fields.targetUnit.value = habit.target?.unit || '';
        fields.targetType.value = habit.target?.type || 'at-least';

        // Reminder settings.
        fields.reminderEnabled.checked = Boolean(habit.reminder?.enabled);
        fields.reminderTime.value = habit.reminder?.time || '';

        syncFormFields();
        dialog.showModal();
        document.body.classList.add('modal-open');
    }

    // Read the form and build a complete habit object.
    // Return null when a weekly schedule has no selected days.
    function readHabitFromForm() {
        const formData = new FormData(form);
        const name = String(formData.get('name') || '').trim();
        const existingId = String(formData.get('id') || '');
        const existing = loadHabits().find((habit) => habit.id === existingId);
        const type = String(formData.get('type'));
        const repeat = String(formData.get('schedule'));
        const checkedDays = formData.getAll('days').map(Number);

        if (repeat === 'weekly' && checkedDays.length === 0) {
            dayPickerError.hidden = false;
            return null;
        }

        // Start with the saved habit so optional fields not shown in the form
        // (for example reminder.label) are preserved when editing.
        const habit = {
            ...existing,
            id: existingId || createHabitId(name),
            name,
            area: String(formData.get('area') || '').trim() || 'other',
            icon: String(formData.get('icon') || '').trim(),
            type,
            prompt: String(formData.get('prompt') || '').trim(),
            notes: String(formData.get('notes') || '').trim(),
            schedule: {
                type: repeat,
                days: repeat === 'weekly' ? checkedDays : [...ALL_DAYS],
                dayOfMonth: Number(formData.get('dayOfMonth')) || 1,
                startTime: String(formData.get('startTime') || ''),
                durationMin: Math.max(5, Number(formData.get('durationMin')) || 30)
            },
            reminder: {
                ...existing?.reminder,
                enabled: formData.has('reminderEnabled'),
                time: String(formData.get('reminderTime') || '')
            }
        };

        if (type === 'measurable') {
            habit.target = {
                value: Number(formData.get('targetValue')),
                unit: String(formData.get('targetUnit') || '').trim(),
                type: String(formData.get('targetType'))
            };
        } else {
            delete habit.target;
        }

        return habit;
    }

    // Save a new habit or update the existing one.
    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const habit = readHabitFromForm();
        if (!habit) {
            return;
        }

        saveHabit(habit);
        dialog.close();
        onChange({ habits: loadHabits(), logs: loadLogs() });
    });

    // Delete the selected habit and all logs attached to it.
    deleteButton.addEventListener('click', () => {
        const habitId = form.elements.id.value;
        const habit = loadHabits().find((item) => item.id === habitId);

        if (!habit) {
            return;
        }

        const confirmed = window.confirm(
            `Delete "${habit.name}" and all of its logs? This cannot be undone.`
        );
        if (!confirmed) {
            return;
        }

        deleteHabit(habitId);
        dialog.close();
        onChange({ habits: loadHabits(), logs: loadLogs() });
    });

    // Keep dependent fields in sync with the selected options.
    form.elements.type.addEventListener('change', syncFormFields);
    form.elements.schedule.addEventListener('change', syncFormFields);
    form.elements.reminderEnabled.addEventListener('change', syncFormFields);

    // Selecting a weekday clears the validation message.
    weeklyFields.addEventListener('change', () => {
        dayPickerError.hidden = true;
    });

    // Close buttons are shared by the header and footer.
    dialog.querySelectorAll('[data-close-dialog]').forEach((button) => {
        button.addEventListener('click', () => dialog.close());
    });

    // Clicking the backdrop closes the dialog.
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });

    // The body class prevents background scrolling while the dialog is open.
    dialog.addEventListener('close', () => {
        document.body.classList.remove('modal-open');
    });

    return {
        open,
        close: () => dialog.close(),
        isOpen: () => dialog.open
    };
}
