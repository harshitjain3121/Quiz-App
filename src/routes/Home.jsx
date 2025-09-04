import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";

export default function Home() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState(10);
  const [difficulty, setDifficulty] = useState("");

  const startQuiz = () => {
    const params = new URLSearchParams();
    if (amount !== 10) params.set("amount", amount.toString());
    if (difficulty) params.set("difficulty", difficulty);

    navigate(`/quiz?${params.toString()}`);
  };

  return (
    <div className="space-y-8">
      <div className="card max-w-md mx-auto mt-5">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
        <div className="text-8xl mb-6">🧠</div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Welcome to QuizMaster
        </h1>

        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Test your knowledge with our interactive quiz! Choose your preferences
          and start your journey to becoming a quiz master.
        </p>
          <Button onClick={startQuiz} className="w-full text-lg py-3">
              🚀 Start Quiz
            </Button>
        </h2>
        <div className="text-center text-sm text-gray-500">
          <p>
            💡 Tip: You can resume your quiz if you accidentally close the
            browser!
          </p>
        </div>
      </div>
    </div>
  );
}
