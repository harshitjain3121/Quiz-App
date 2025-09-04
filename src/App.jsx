import React from "react";
import { Routes, Route, Link, Navigate } from "react-router-dom";
import Home from "./routes/Home";
import Quiz from "./routes/Quiz";
import Results from "./routes/Results";
import ErrorBoundary from "./components/ErrorBoundary";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="p-6">
        <div className="container-narrow flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent hover:from-indigo-500 hover:to-purple-500 transition-all duration-300">
            🧠 QuizMaster
          </Link>
          <nav className="flex gap-4">
            <Link 
              to="/" 
              className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/20"
            >
              Home
            </Link>
            <Link 
              to="/quiz" 
              className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/20"
            >
              Quiz
            </Link>
            <Link 
              to="/results" 
              className="text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors duration-200 px-3 py-2 rounded-lg hover:bg-white/20"
            >
              Results
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="container-narrow space-y-6">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/quiz" element={<Quiz />} />
              <Route path="/results" element={<Results />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
