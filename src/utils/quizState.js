// Utility functions for handling quiz state persistence across page refreshes

const QUIZ_STATE_KEY = 'quizApp_state';
const QUIZ_STATE_EXPIRY = 30 * 60 * 1000; // 30 minutes

export function saveQuizState(state) {
  try {
    const stateWithTimestamp = {
      ...state,
      timestamp: Date.now()
    };
    localStorage.setItem(QUIZ_STATE_KEY, JSON.stringify(stateWithTimestamp));
  } catch (error) {
    console.warn('Could not save quiz state:', error);
  }
}

export function loadQuizState() {
  try {
    const saved = localStorage.getItem(QUIZ_STATE_KEY);
    if (!saved) return null;
    
    const state = JSON.parse(saved);
    
    // Check if state is expired
    if (Date.now() - state.timestamp > QUIZ_STATE_EXPIRY) {
      clearQuizState();
      return null;
    }
    
    return state;
  } catch (error) {
    console.warn('Could not load quiz state:', error);
    clearQuizState();
    return null;
  }
}

export function clearQuizState() {
  try {
    localStorage.removeItem(QUIZ_STATE_KEY);
  } catch (error) {
    console.warn('Could not clear quiz state:', error);
  }
}

export function shouldRestoreQuiz() {
  const state = loadQuizState();
  return state && state.questions && state.questions.length > 0;
}
