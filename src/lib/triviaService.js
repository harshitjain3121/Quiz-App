import { decodeHtml } from "../utils/decodeHtml";

const API = "https://opentdb.com/api.php?amount=10&type=multiple";

export async function fetchTrivia({ amount = 10, difficulty } = {}) {
  // Validate input parameters
  const validAmount = Math.max(1, Math.min(50, parseInt(amount) || 10));
  const validDifficulty = difficulty && ['easy', 'medium', 'hard'].includes(difficulty) ? difficulty : undefined;

  const url = new URL(API);
  url.searchParams.set("amount", validAmount);
  url.searchParams.set("type", "multiple");
  if (validDifficulty) url.searchParams.set("difficulty", validDifficulty);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // Increased timeout
  
  try {
    const res = await fetch(url.toString(), { 
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }
    
    const data = await res.json();
    
    // Handle API response codes
    if (data.response_code === 1) {
      throw new Error("No results found for your query");
    } else if (data.response_code === 2) {
      throw new Error("Invalid parameter in your query");
    } else if (data.response_code === 3) {
      throw new Error("Session token not found");
    } else if (data.response_code === 4) {
      throw new Error("Session token has returned all possible questions");
    }
    
    if (!data.results || !Array.isArray(data.results) || data.results.length === 0) {
      throw new Error("No questions available from API");
    }
    
    const normalizedData = normalizeApi(data.results);
    
    // Validate normalized data
    if (normalizedData.length === 0) {
      throw new Error("Failed to process questions from API");
    }
    
    return normalizedData;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error("Request timed out. Please check your internet connection.");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function normalizeApi(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Invalid or empty question data");
  }

  return items.map((q, idx) => {
    // Validate question structure
    if (!q || typeof q !== 'object') {
      throw new Error(`Invalid question at index ${idx}`);
    }
    
    if (!q.question || typeof q.question !== 'string') {
      throw new Error(`Missing or invalid question text at index ${idx}`);
    }
    
    if (!q.correct_answer || typeof q.correct_answer !== 'string') {
      throw new Error(`Missing or invalid correct answer at index ${idx}`);
    }
    
    if (!Array.isArray(q.incorrect_answers) || q.incorrect_answers.length < 2) {
      throw new Error(`Invalid incorrect answers at index ${idx}`);
    }

    try {
      const allAnswers = [...q.incorrect_answers, q.correct_answer];
      const options = shuffle(allAnswers).map(
        (o, i) => ({ 
          id: `${idx}-${i}`, 
          text: decodeHtml(String(o)) 
        })
      );
      
      const correctText = decodeHtml(q.correct_answer);
      const correctId = options.find((o) => o.text === correctText)?.id;
      
      if (!correctId) {
        throw new Error(`Could not find correct answer option at index ${idx}`);
      }
      
      return {
        id: String(idx),
        question: decodeHtml(q.question),
        options,
        correctId,
        difficulty: q.difficulty || 'medium',
        category: q.category || 'General',
      };
    } catch (error) {
      throw new Error(`Failed to process question at index ${idx}: ${error.message}`);
    }
  });
}

export async function loadLocal() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  
  try {
    const res = await fetch("/questions.json", { 
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });
    
    if (!res.ok) {
      throw new Error(`Failed to load local questions: HTTP ${res.status}`);
    }
    
    const data = await res.json();
    
    // Validate local data structure
    if (!Array.isArray(data)) {
      throw new Error("Local questions data is not an array");
    }
    
    if (data.length === 0) {
      throw new Error("No questions available in local data");
    }
    
    // Validate each question structure
    data.forEach((q, idx) => {
      if (!q || typeof q !== 'object') {
        throw new Error(`Invalid question structure at index ${idx}`);
      }
      if (!q.id || !q.question || !Array.isArray(q.options) || !q.correctId) {
        throw new Error(`Missing required fields in question at index ${idx}`);
      }
      if (q.options.length < 2) {
        throw new Error(`Question at index ${idx} has insufficient options`);
      }
    });
    
    return data;
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error("Local questions load timed out");
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
