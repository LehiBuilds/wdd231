// =============================================================================
// habits.js
// Starter (seed) habit definitions. They are only used the first time the app
// runs. After that, habits are loaded from localStorage (see store.js).
//
// Habit shape:
//   id        unique text id
//   type      'check' (done / not done) or 'measurable' (a number)
//   icon      Material Symbols name
//   area      group name (physical, spiritual, ...)
//   name      title shown in the UI
//   prompt    question shown in the habit settings
//   target    (measurable only) { value, unit, type: 'at-least' | 'at-most' }
//   schedule  { type, days, dayOfMonth, startTime, durationMin }
//               type         'daily' | 'weekly' | 'monthly'
//               days         ISO weekdays used by 'weekly' (1 = Mon ... 7 = Sun)
//               dayOfMonth   used by 'monthly'
//               startTime    "HH:MM" for ordering habits ('' = no fixed time)
//               durationMin  planned habit duration in minutes
//   reminder  { enabled, time, label? }
//   notes     free text
// =============================================================================

// Every day of the week, reused by the daily habits below.
const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];

export const HABITS = [
    // 1. PHYSICAL EXERCISE
    {
        id: 'exercise',
        type: 'measurable',
        icon: 'dumbbell',
        area: 'physical',
        name: 'Physical Exercise',
        prompt: 'How many minutes did you exercise?',
        target: { value: 30, unit: 'minutes', type: 'at-most' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '04:30', durationMin: 30 },
        reminder: { enabled: true, time: '04:30' },
        notes: 'Follow the weekly exercise schedule.'
    },

    // 2. MORNING VISION MEDITATION
    {
        id: 'morning-vision',
        type: 'measurable',
        icon: 'sunrise',
        area: 'spiritual',
        name: 'Morning Vision Meditation',
        prompt: 'How many minutes did you spend visualizing your future?',
        target: { value: 10, unit: 'minutes', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '05:00', durationMin: 10 },
        reminder: { enabled: true, time: '05:00' },
        notes: 'Create your future intentionally. Feel gratitude and confidence.'
    },

    // 3. EVENING REFLECTION MEDITATION
    {
        id: 'evening-reflection',
        type: 'measurable',
        icon: 'moon',
        area: 'emotional',
        name: 'Evening Reflection Meditation',
        prompt: 'How many minutes did you spend reflecting on your day?',
        target: { value: 5, unit: 'minutes', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '22:30', durationMin: 10 },
        reminder: { enabled: true, time: '22:30' },
        notes: 'Reflect on your progress and reconnect with your life vision. Feel gratitude for today’s effort. Sleep with a clear intention for tomorrow.'
    },

    // 4. ENGLISH SPEAKING PRACTICE
    {
        id: 'english-speaking',
        type: 'measurable',
        icon: 'mic',
        area: 'intellectual',
        name: 'English Speaking Practice',
        prompt: 'How many minutes did you practice speaking English?',
        target: { value: 30, unit: 'minutes', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '09:00', durationMin: 30 },
        reminder: { enabled: true, time: '09:00' },
        notes: 'Focus on fluency, flow, and pronunciation.'
    },

    // 5. BOOK READING (no fixed time: it appears in the "Anytime" tray on Plan)
    {
        id: 'book-reading',
        type: 'measurable',
        icon: 'book-open',
        area: 'intellectual',
        name: 'Book Reading',
        prompt: 'How many minutes did you spend reading?',
        target: { value: 30, unit: 'minutes', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '', durationMin: 30 },
        reminder: { enabled: true, time: null, label: 'After breakfast' },
        notes: 'Read to learn, understand, renew, and take action.'
    },

    // 6. DEEP WORK
    {
        id: 'deep-work',
        type: 'measurable',
        icon: 'brain',
        area: 'intellectual',
        name: 'Deep Work',
        prompt: 'How many Pomodoro sessions did you complete?',
        target: { value: 12, unit: 'pomodoros', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '07:00', durationMin: 120 },
        reminder: { enabled: true, time: '07:00' },
        notes: 'Prioritize quality of work.'
    },

    // 7. BOOK OF MORMON
    {
        id: 'book-of-mormon',
        type: 'check',
        icon: 'book-heart',
        area: 'spiritual',
        name: 'Book of Mormon Reading',
        prompt: 'Did you read the Book of Mormon today?',
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '09:30', durationMin: 20 },
        reminder: { enabled: true, time: '09:00' },
        notes: 'Study the Book of Mormon daily.'
    },

    // 8. GRATITUDE JOURNAL
    {
        id: 'gratitude',
        type: 'measurable',
        icon: 'heart',
        area: 'emotional',
        name: 'Gratitude Journal',
        prompt: 'What are you grateful for today?',
        target: { value: 5, unit: 'items', type: 'at-least' },
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '21:30', durationMin: 10 },
        reminder: { enabled: true, time: '21:30' },
        notes: 'Gratitude is the mother of all virtue.'
    },

    // 9. DALE CARNEGIE PRINCIPLES
    {
        id: 'human-relations',
        type: 'check',
        icon: 'users',
        area: 'social',
        name: 'Memorize Dale Carnegie’s 30 Principles',
        prompt: 'Did you review one Anki card today?',
        schedule: { type: 'daily', days: EVERY_DAY, startTime: '13:00', durationMin: 10 },
        reminder: { enabled: true, time: '13:00' },
        notes: 'Use Anki to memorize one principle per day.'
    }
];
