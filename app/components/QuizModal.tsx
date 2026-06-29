"use client";

import { useState, useEffect } from "react";

interface Question {
  id: number;
  question: string;
  answers: string[];
  correct: number; // index of correct answer
}

interface QuizModalProps {
  isOpen: boolean;
  onSuccess: () => void;
  onGiveUp: () => void;
}

const MATH_QUESTIONS: Question[] = [
  {
    id: 1,
    question: "What is 7 + 5?",
    answers: ["10", "11", "12", "13"],
    correct: 2,
  },
  {
    id: 2,
    question: "What is 12 - 3?",
    answers: ["9", "8", "10", "7"],
    correct: 0,
  },
  {
    id: 3,
    question: "What is 6 × 4?",
    answers: ["20", "24", "28", "22"],
    correct: 1,
  },
  {
    id: 4,
    question: "What is 15 ÷ 3?",
    answers: ["5", "4", "6", "3"],
    correct: 0,
  },
  {
    id: 5,
    question: "What is 9 + 9?",
    answers: ["17", "18", "19", "20"],
    correct: 1,
  },
  {
    id: 6,
    question: "What is 20 - 7?",
    answers: ["13", "14", "12", "15"],
    correct: 0,
  },
  {
    id: 7,
    question: "What is 8 × 3?",
    answers: ["22", "23", "24", "25"],
    correct: 2,
  },
  {
    id: 8,
    question: "What is 25 ÷ 5?",
    answers: ["4", "5", "6", "3"],
    correct: 1,
  },
  {
    id: 9,
    question: "What is 11 + 8?",
    answers: ["18", "19", "20", "21"],
    correct: 1,
  },
  {
    id: 10,
    question: "What is 30 - 12?",
    answers: ["16", "17", "18", "19"],
    correct: 2,
  },
];

export default function QuizModal({
  isOpen,
  onSuccess,
  onGiveUp,
}: QuizModalProps) {
  const [stage, setStage] = useState<"offer" | "quiz" | "results" | "giveUp">(
    "offer",
  );
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setAnswered(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
    const shuffled = [...MATH_QUESTIONS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    setSelectedQuestions(shuffled);
  };

  const handleStartQuiz = () => {
    resetQuiz();
    setStage("quiz");
  };

  const handleAnswerClick = (answerIndex: number) => {
    if (answered) return;

    const correct =
      selectedQuestions[currentQuestionIndex].correct === answerIndex;
    setSelectedAnswer(answerIndex);
    setIsCorrect(correct);
    setAnswered(true);

    if (correct) {
      setScore(score + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < selectedQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setAnswered(false);
      setSelectedAnswer(null);
      setIsCorrect(null);
    } else {
      setStage("results");
    }
  };

  const handleTryAgain = () => {
    setStage("quiz");
    resetQuiz();
  };

  const handleGiveUp = () => {
    setStage("giveUp");
  };

  useEffect(() => {
    if (stage === "giveUp") {
      const timeout = setTimeout(() => {
        onGiveUp();
      }, 1500);
      return () => clearTimeout(timeout);
    }
  }, [stage, onGiveUp]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-2xl w-full p-6">
        {stage === "offer" && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
              Free Payment Option
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              I will pay for you if you answer at least 2 of 3 simple math
              questions correctly. Do you want to try?
            </p>
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleGiveUp}
                className="flex-1 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-bold py-2 px-4 rounded transition-colors"
              >
                No
              </button>
              <button
                onClick={handleStartQuiz}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
              >
                Yes
              </button>
            </div>
          </div>
        )}

        {stage === "quiz" && selectedQuestions.length > 0 && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                Question {currentQuestionIndex + 1} of{" "}
                {selectedQuestions.length}
              </h2>
              <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                Score: {score}
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
              <p className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                {selectedQuestions[currentQuestionIndex].question}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {selectedQuestions[currentQuestionIndex].answers.map(
                (answer, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerClick(index)}
                    disabled={answered}
                    className={`p-4 rounded-lg font-semibold transition-colors ${
                      selectedAnswer === index
                        ? isCorrect
                          ? "bg-green-500 text-white"
                          : "bg-red-500 text-white"
                        : answered &&
                            selectedQuestions[currentQuestionIndex].correct ===
                              index
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-500"
                    } ${answered ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    {answer}
                  </button>
                ),
              )}
            </div>

            {answered && (
              <div>
                {isCorrect ? (
                  <p className="text-green-600 dark:text-green-400 font-semibold mb-4">
                    ✓ Correct!
                  </p>
                ) : (
                  <p className="text-red-600 dark:text-red-400 font-semibold mb-4">
                    ✗ Incorrect. The correct answer is{" "}
                    {
                      selectedQuestions[currentQuestionIndex].answers[
                        selectedQuestions[currentQuestionIndex].correct
                      ]
                    }
                  </p>
                )}
                <button
                  onClick={handleNextQuestion}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
                >
                  {currentQuestionIndex < selectedQuestions.length - 1
                    ? "Next Question"
                    : "See Results"}
                </button>
              </div>
            )}
          </div>
        )}

        {stage === "giveUp" && (
          <div className="text-center space-y-6">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-blue-600 dark:text-blue-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19a7 7 0 100-14 7 7 0 000 14z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-300">
              No Problem!
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              It was just $1. I will pay for you instead and give you the
              answer.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Closing shortly...
            </p>
          </div>
        )}
        {stage === "results" && (
          <div className="text-center space-y-6">
            {score >= 2 ? (
              <>
                <div className="flex justify-center mb-4">
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                    <svg
                      className="w-10 h-10 text-green-600 dark:text-green-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                </div>
                <h2 className="text-3xl font-bold text-green-600 dark:text-green-300">
                  Congratulations!
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  You scored {score} out of {selectedQuestions.length}
                </p>
                <button
                  onClick={onSuccess}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors"
                >
                  See Result
                </button>
              </>
            ) : (
              <>
                <div className="flex justify-center mb-4">
                  <div className="w-20 h-20 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center">
                    <svg
                      className="w-10 h-10 text-red-600 dark:text-red-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-red-600 dark:text-red-300">
                  Not Quite!
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  You scored {score} out of {selectedQuestions.length}. You need
                  at least 2 correct answers.
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Try again or cancel?
                </p>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleGiveUp}
                    className="flex-1 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-bold py-2 px-4 rounded transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleTryAgain}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
