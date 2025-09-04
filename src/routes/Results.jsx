import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [lastResults, setLastResults] = useState(null);

  useEffect(() => {
    // If no state provided, try to load last results from localStorage
    if (!state) {
      try {
        const saved = localStorage.getItem("lastQuizResults");
        if (saved) {
          const parsed = JSON.parse(saved);
          setLastResults(parsed);
        }
      } catch (e) {
        console.warn("Could not load last quiz results from localStorage:", e);
      }
    }
  }, [state]);

  // Use state if available, otherwise use lastResults
  const resultsData = state || lastResults;
  
  if (!resultsData) {
    return (
      <div className="card text-center mt-5">
        <div className="text-6xl mb-4">📊</div>
        <div className="text-lg font-semibold text-gray-600 mb-4">No Quiz Results Found</div>
        <div className="text-gray-500 mb-6">
          You haven't completed any quizzes yet. Start a quiz to see your results here!
        </div>
        <div className="flex gap-4 justify-center">
          <button className="btn btn-primary" onClick={() => navigate("/")}>
            🏠 Go to Home
          </button>
          <button className="btn btn-ghost" onClick={() => navigate("/quiz")}>
            🚀 Start Quiz
          </button>
        </div>
      </div>
    );
  }

  const { results, score, total } = resultsData;

  const percentage = Math.round((score / total) * 100);
  const getScoreEmoji = () => {
    if (percentage >= 90) return "🎉";
    if (percentage >= 70) return "😊";
    if (percentage >= 50) return "😐";
    return "😔";
  };

  const getScoreMessage = () => {
    if (percentage >= 90) return "Outstanding! You're a quiz master!";
    if (percentage >= 70) return "Great job! You did well!";
    if (percentage >= 50) return "Not bad! Keep practicing!";
    return "Don't give up! Try again!";
  };

  return (
    <div className="space-y-6 mt-5">
      {!state && lastResults && (
        <div className="card bg-blue-50 border-blue-200">
          <div className="text-center">
            <div className="text-blue-600 font-medium mb-1">📋 Previous Quiz Results</div>
            <div className="text-sm text-blue-500">
              Showing your last completed quiz
            </div>
          </div>
        </div>
      )}
      
      <div className="card text-center">
        <div className="text-8xl mb-4">{getScoreEmoji()}</div>
        <div className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
          {score}/{total}
        </div>
        <div className="text-2xl font-semibold text-gray-700 mb-2">
          {percentage}%
        </div>
        <div className="text-lg text-gray-600 mb-6">{getScoreMessage()}</div>
        
        <div className="flex gap-4 justify-center flex-wrap">
          <button className="btn btn-primary" onClick={() => navigate("/quiz")}>
            🔄 Restart Quiz
          </button>
          <button className="btn btn-ghost" onClick={() => navigate("/")}>
            🏠 Back to Home
          </button>
        </div>
      </div>

      <div className="space-y-4 mb-4">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          📋 Review Your Answers
        </h2>
        {results.map((item, index) => {
          const correct = item.options.find((o) => o.id === item.correctId);
          const chosen = item.options.find((o) => o.id === item.chosen);
          const isRight = item.chosen && item.chosen === item.correctId;
          return (
            <div className={`card ${isRight ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`} key={item.id}>
              <div className="flex items-start gap-3">
                <div className={`text-2xl ${isRight ? 'text-green-600' : 'text-red-600'}`}>
                  {isRight ? '✅' : '❌'}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-lg text-gray-800 mb-3">
                    Question {index + 1}: {item.question}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600">Correct Answer:</span>
                      <span className="font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full text-sm">
                        {correct?.text}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600">Your Answer:</span>
                      <span className={`font-semibold px-3 py-1 rounded-full text-sm ${
                        isRight 
                          ? 'text-green-700 bg-green-100' 
                          : 'text-red-700 bg-red-100'
                      }`}>
                        {chosen?.text || "No answer"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
