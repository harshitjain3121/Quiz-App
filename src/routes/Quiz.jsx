import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import QuestionCard from "../components/QuestionCard";
import ProgressBar from "../components/ProgressBar";
import Timer from "../components/Timer";
import Button from "../components/Button";
import { fetchTrivia, loadLocal } from "../lib/triviaService";
import { saveQuizState, loadQuizState, clearQuizState, shouldRestoreQuiz } from "../utils/quizState";

export default function Quiz() {
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const amount = Number(sp.get("amount") || 10);
  const difficulty = sp.get("difficulty") || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [questions, setQuestions] = useState([]);

  const [idx, setIdx] = useState(0);
  const [selections, setSelections] = useState({});
  const [locked, setLocked] = useState(false);
  const [showCorrection, setShowCorrection] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);

  const q = questions[idx];

  // Save quiz state whenever it changes
  useEffect(() => {
    if (questions.length > 0) {
      const stateToSave = {
        questions,
        selections,
        idx,
        amount,
        difficulty
      };
      console.log('Saving quiz state:', stateToSave); // Debug log
      saveQuizState(stateToSave);
    }
  }, [questions, selections, idx, amount, difficulty]);

  // Handle initial load and saved state check
  useEffect(() => {
    // First, check if we have saved state
    if (shouldRestoreQuiz()) {
      setShowRestoreDialog(true);
      setLoading(false);
      return;
    }
    
    // If no saved state, load new questions
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      setRetryCount(0);
      try {
        const useApi = sp.get("source") === "api";
        const data = useApi
          ? await fetchTrivia({ amount, difficulty: difficulty || undefined })
          : await loadLocal();
        
        if (!cancelled) {
          // Validate data before setting
          if (!Array.isArray(data) || data.length === 0) {
            throw new Error("No questions available");
          }
          
          const validAmount = Math.max(1, Math.min(50, parseInt(amount) || 10));
          const slice = data.slice(0, Math.min(validAmount, data.length));
          
          if (slice.length === 0) {
            throw new Error("No valid questions found");
          }
          
          setQuestions(slice);
          setIdx(0);
          setSelections({});
          setLocked(false);
          setShowCorrection(false);
          setTimerKey((k) => k + 1);
          setIsProcessing(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message || "Failed to load questions");
          setIsProcessing(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [amount, difficulty, sp]);

  const progress = useMemo(
    () => ({
      current: Math.min(idx + 1, questions.length || 1),
      total: questions.length || 1,
    }),
    [idx, questions]
  );

  function onSelect(optionId) {
    if (locked || isProcessing || !q || !optionId) return;
    const qid = q.id;
    setSelections((prev) => ({ ...prev, [qid]: optionId }));
  }

  function next() {
    console.log('Next called, current state:', { 
      currentSelection: selections[q?.id], 
      isProcessing, 
      questionId: q?.id,
      allSelections: selections 
    });
    
    // Use the same proceedToNext function for consistency
    proceedToNext(selections);
  }


  function skip() {
    if (isProcessing || locked || !q) return;
    
    console.log('Skip clicked, current state:', { 
      isProcessing, 
      locked, 
      currentSelection: selections[q.id],
      questionId: q.id 
    });
    
    // Mark question as skipped and proceed immediately
    const newSelections = { ...selections, [q.id]: "" };
    setSelections(newSelections);
    
    // Call next directly with the updated selections
    proceedToNext(newSelections);
  }
  
  function proceedToNext(updatedSelections) {
    console.log('ProceedToNext called with selections:', updatedSelections);
    
    // Check if current question has a selection
    if (updatedSelections[q?.id] === undefined || isProcessing) {
      console.log('ProceedToNext blocked:', { 
        selectionUndefined: updatedSelections[q?.id] === undefined, 
        isProcessing 
      });
      return;
    }
    
    console.log('Proceeding to next question');
    setIsProcessing(true);
    setLocked(true);
    setShowCorrection(true);
    
    setTimeout(() => {
      setLocked(false);
      setShowCorrection(false);
      setIsProcessing(false);
      
      if (idx < questions.length - 1) {
        setIdx((i) => i + 1);
        setTimerKey((k) => k + 1);
      } else {
        finish();
      }
    }, 400);
  }

  function onExpire() {
    if (isProcessing || locked || !q) return;
    
    // Mark this question as skipped (empty string) if no answer was selected
    if (selections[q.id] === undefined) {
      const newSelections = { ...selections, [q.id]: "" };
      setSelections(newSelections);
      proceedToNext(newSelections);
    } else {
      // If there's already a selection, proceed normally
      proceedToNext(selections);
    }
  }

  function finish() {
    if (isProcessing || !questions.length) return;
    
    setIsProcessing(true);
    
    try {
      const results = questions.map((item) => {
        const chosen = selections[item.id];
        return {
          id: item.id,
          question: item.question,
          correctId: item.correctId,
          chosen: chosen || "",
          options: item.options,
        };
      });
      
      const score = results.filter(
        (r) => r.chosen && r.chosen === r.correctId
      ).length;

      const best = Number(localStorage.getItem("bestScore") || 0);
      const total = questions.length;
      if (score > best) {
        try {
          localStorage.setItem("bestScore", String(score));
        } catch (e) {
          console.warn("Could not save best score to localStorage:", e);
        }
      }

      // Save last quiz results to localStorage
      try {
        const lastResults = { results, score, total, timestamp: Date.now() };
        localStorage.setItem("lastQuizResults", JSON.stringify(lastResults));
      } catch (e) {
        console.warn("Could not save last quiz results to localStorage:", e);
      }

      clearQuizState(); // Clear saved state when quiz is completed
      navigate("/results", { state: { results, score, total } });
    } catch (error) {
      console.error("Error finishing quiz:", error);
      setError("Failed to complete quiz. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }

  function restoreQuiz() {
    const savedState = loadQuizState();
    if (savedState) {
      console.log('Restoring quiz state:', savedState); // Debug log
      
      // Validate saved state
      if (savedState.questions && Array.isArray(savedState.questions) && savedState.questions.length > 0) {
        // Set all states at once to prevent race conditions
        setQuestions(savedState.questions);
        setSelections(savedState.selections || {});
        setIdx(savedState.idx || 0);
        setLocked(false);
        setShowCorrection(false);
        setTimerKey((k) => k + 1);
        setShowRestoreDialog(false);
        setLoading(false);
        setError("");
        setIsProcessing(false);
        
        console.log('Quiz restored successfully to question:', savedState.idx + 1);
      } else {
        console.error('Invalid saved state, starting new quiz');
        startNewQuiz();
      }
    } else {
      console.error('No saved state found');
      startNewQuiz();
    }
  }

  function startNewQuiz() {
    clearQuizState();
    setShowRestoreDialog(false);
    window.location.reload();
  }

  if (showRestoreDialog) {
    const savedState = loadQuizState();
    const progressInfo = savedState ? 
      `Question ${savedState.idx + 1} of ${savedState.questions?.length || '?'}` : 
      'Unknown progress';
    
    return (
      <div className="card space-y-4 text-center mt-5">
        <div className="text-6xl mb-4">🔄</div>
        <div className="text-lg font-semibold text-gray-800">Resume Quiz?</div>
        <div className="text-gray-600">
          We found a quiz in progress. Would you like to continue where you left off?
        </div>
        {savedState && (
          <div className="text-sm text-gray-500 bg-gray-50 p-3 rounded-lg">
            <div>Progress: {progressInfo}</div>
            <div>Questions answered: {Object.keys(savedState.selections || {}).length}</div>
          </div>
        )}
        <div className="flex gap-3 justify-center">
          <Button onClick={restoreQuiz}>
            Resume Quiz
          </Button>
          <Button className="btn-ghost" onClick={startNewQuiz}>
            Start New Quiz
          </Button>
        </div>
      </div>
    );
  }

  if (loading) return (
    <div className="card text-center mt-5">
      <div className="loading mx-auto mb-4"></div>
      <div className="text-lg font-medium text-gray-600">Loading questions...</div>
      <div className="text-sm text-gray-500 mt-2">Please wait while we prepare your quiz</div>
    </div>
  );
  
  if (error)
    return (
      <div className="card space-y-4 text-center mt-5">
        <div className="text-6xl mb-4">⚠️</div>
        <div className="text-rose-600 font-semibold text-lg">{error}</div>
        <div className="text-gray-600">Don't worry! You can still take the quiz with our local questions.</div>
        <div className="flex gap-3 justify-center">
          <Button 
            onClick={() => {
              setRetryCount(prev => prev + 1);
              window.location.reload();
            }}
            disabled={isProcessing}
          >
            {isProcessing ? "Retrying..." : `Retry (${retryCount}/3)`}
          </Button>
          <Button onClick={() => (window.location.search = "?source=api")}>
            Try External API
          </Button>
        </div>
        {retryCount >= 3 && (
          <div className="text-sm text-gray-500 mt-2">
            Having trouble? Try refreshing the page or check your internet connection.
          </div>
        )}
      </div>
    );
    
  if (!questions.length)
    return (
      <div className="card text-center mt-5">
        <div className="text-6xl mb-4">📝</div>
        <div className="text-lg font-semibold text-gray-600">No questions available</div>
        <div className="text-gray-500 mt-2">Please try refreshing the page or using local questions</div>
      </div>
    );

  return (
    <div className="space-y-6 mt-5">
      <div className="card">
        <div className="flex items-center justify-between gap-6">
          <ProgressBar value={progress.current} max={progress.total} />
          <div className="flex flex-col items-center bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
            <div className="text-xs font-medium text-gray-600">Best Score</div>
            <div className="text-lg font-bold">
              {localStorage.getItem("bestScore") || 0}/{progress.total}
            </div>
          </div>
        </div>
      </div>

      <QuestionCard
        q={q}
        selectedId={selections[q.id]}
        locked={locked}
        showCorrection={showCorrection}
        onSelect={onSelect}
      />

      <div className="card mb-3">
        <Timer seconds={30} onExpire={onExpire} keyRef={timerKey} />
        <div className="flex justify-center gap-3 mt-4">
          <Button 
            className="btn-ghost" 
            onClick={skip}
            disabled={isProcessing || locked}
          >
            {isProcessing ? "Processing..." : "Skip"}
          </Button>
          {idx < questions.length - 1 ? (
            <Button
              onClick={next}
              disabled={selections[q?.id] === undefined || isProcessing || locked}
            >
              {isProcessing ? "Processing..." : "Next"}
            </Button>
          ) : (
            <Button
              onClick={finish}
              disabled={selections[q?.id] === undefined || isProcessing || locked}
            >
              {isProcessing ? "Finishing..." : "Finish"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
