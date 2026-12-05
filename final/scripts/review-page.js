import { loadHabits, loadLogs } from './store.js';
import { renderHabitAnalysis } from './render-review.js';
import { getLast30Days } from './utils.js';

const analysisHost = document.getElementById('reviewAnalysis');
const today = new Date();

analysisHost.innerHTML = renderHabitAnalysis(loadHabits(), loadLogs(), getLast30Days(today));
