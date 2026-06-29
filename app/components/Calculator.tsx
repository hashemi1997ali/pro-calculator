"use client";

import { useEffect, useState } from "react";
import PaymentModal from "./PaymentModal";
import ConfirmationModal from "./ConfirmationModal";
import QuizModal from "./QuizModal";

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);
  const [operator, setOperator] = useState<"+" | "-" | "*" | "/" | null>(null);
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentResult, setPaymentResult] = useState<number | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [secondOperand, setSecondOperand] = useState<number | null>(null);
  const [nextOperator, setNextOperator] = useState<
    "+" | "-" | "*" | "/" | null
  >(null);
  const [isChainOperation, setIsChainOperation] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [quizModalKey, setQuizModalKey] = useState(0);

  const clearSuccessMessage = () => {
    setShowSuccessMessage(false);
    setPaymentResult(null);
  };

  const clear = () => {
    setDisplay("0");
    setWaitingForSecondOperand(false);
    setOperator(null);
    setFirstOperand(null);
    setShowPaymentModal(false);
    clearSuccessMessage();
    setSecondOperand(null);
    setNextOperator(null);
    setIsChainOperation(false);
    setShowConfirmationModal(false);
    setShowQuizModal(false);
  };

  const inputDigit = (digit: string) => {
    if (showPaymentModal || showConfirmationModal || showQuizModal) return;
    if (showSuccessMessage) clearSuccessMessage();

    if (display === "0" || waitingForSecondOperand) {
      setDisplay(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplay(display + digit);
    }
  };

  const inputDecimal = (dot: string) => {
    if (showPaymentModal || showConfirmationModal || showQuizModal) return;
    if (showSuccessMessage) clearSuccessMessage();

    if (waitingForSecondOperand) {
      setDisplay("0" + dot);
      setWaitingForSecondOperand(false);
      return;
    }

    if (!display.includes(dot)) {
      setDisplay(display + dot);
    }
  };

  const handleOperator = (nextOperator: "+" | "-" | "*" | "/") => {
    if (showPaymentModal || showConfirmationModal || showQuizModal) return;
    if (showSuccessMessage) clearSuccessMessage();

    const inputValue = parseFloat(display);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
      setWaitingForSecondOperand(true);
      setOperator(nextOperator);
    } else if (operator && !waitingForSecondOperand) {
      // Chain operation: calculate previous result and trigger payment
      setSecondOperand(inputValue);
      setPaymentAmount(1);
      setShowPaymentModal(true);
      setNextOperator(nextOperator);
    } else {
      // Just change the operator
      setOperator(nextOperator);
    }
  };

  const evaluate = () => {
    if (operator === null || firstOperand === null || waitingForSecondOperand)
      return;

    if (showSuccessMessage) clearSuccessMessage();
    const inputValue = parseFloat(display);
    setSecondOperand(inputValue);
    setIsChainOperation(false);

    // Show payment modal for all operations
    setPaymentAmount(1);
    setShowPaymentModal(true);
  };

  const calculateResult = (
    first: number,
    second: number,
    op: "+" | "-" | "*" | "/" | null,
  ): number => {
    let result: number;

    switch (op) {
      case "+":
        result = first + second;
        break;
      case "-":
        result = first - second;
        break;
      case "*":
        result = first * second;
        break;
      case "/":
        result = second === 0 ? 0 : first / second;
        break;
      default:
        result = second;
    }

    setDisplay(String(result));
    setWaitingForSecondOperand(true);
    setOperator(null);
    setFirstOperand(null);
    return result;
  };

  const handlePaymentComplete = () => {
    // Close modal and calculate result after successful payment
    setShowPaymentModal(false);
    setShowConfirmationModal(false);
    setShowQuizModal(false);

    if (firstOperand !== null && operator && secondOperand !== null) {
      const result = calculateResult(firstOperand, secondOperand, operator);
      setPaymentResult(result);
      setShowSuccessMessage(true);

      // If this is a chain operation, set up for the next one
      if (isChainOperation && nextOperator) {
        setFirstOperand(result);
        setOperator(nextOperator);
        setWaitingForSecondOperand(true);
        setIsChainOperation(false);
        setNextOperator(null);
      }
    }
  };

  const handlePaymentCancel = () => {
    setShowPaymentModal(false);
    setShowConfirmationModal(true);
  };

  const handleConfirmCancelPayment = () => {
    setShowConfirmationModal(false);
    setQuizModalKey((prev) => prev + 1);
    setShowQuizModal(true);
  };

  const handleQuizGiveUp = () => {
    setShowConfirmationModal(false);
    setShowQuizModal(false);
    setShowPaymentModal(false);
    handlePaymentComplete();
  };

  const handleQuizSuccess = () => {
    setShowConfirmationModal(false);
    setShowQuizModal(false);
    setShowPaymentModal(false);
    handlePaymentComplete();
  };

  useEffect(() => {
    if (!showSuccessMessage) return;

    const timer = window.setTimeout(() => {
      setShowSuccessMessage(false);
      setPaymentResult(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [showSuccessMessage]);

  return (
    <div className="max-w-sm w-full bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 space-y-4">
      <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-100">
        Pro Calculator
      </h1>

      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 min-h-[80px] flex items-end justify-end">
        <div className="text-3xl font-mono text-gray-800 dark:text-gray-100">
          {display}
        </div>
      </div>

      {showSuccessMessage && (
        <div className="bg-green-50 dark:bg-green-900 border-l-4 border-green-500 p-4 mb-4">
          <p className="text-green-700 dark:text-green-300 font-semibold">
            ✓ Payment successful! Result: {paymentResult}
          </p>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2">
        {/* Clear button */}
        <button
          onClick={clear}
          className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
        >
          AC
        </button>

        {/* Plus/minus button */}
        <button
          onClick={() => {
            if (showPaymentModal || showConfirmationModal || showQuizModal)
              return;
            if (display === "0") return;
            setDisplay((parseFloat(display) * -1).toString());
          }}
          className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
        >
          ±
        </button>

        {/* Percentage button */}
        <button
          onClick={() => {
            if (showPaymentModal || showConfirmationModal || showQuizModal)
              return;
            setDisplay((parseFloat(display) / 100).toString());
          }}
          className="bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
        >
          %
        </button>

        {/* Division button */}
        <button
          onClick={() => handleOperator("/")}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          ÷
        </button>

        {/* Number buttons */}
        {[7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => inputDigit(num.toString())}
            className="bg-gray-200 dark:bg-gray-500 hover:bg-gray-300 dark:hover:bg-gray-400 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
          >
            {num}
          </button>
        ))}

        {/* Multiplication button */}
        <button
          onClick={() => handleOperator("*")}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          ×
        </button>

        {/* More number buttons */}
        {[4, 5, 6].map((num) => (
          <button
            key={num}
            onClick={() => inputDigit(num.toString())}
            className="bg-gray-200 dark:bg-gray-500 hover:bg-gray-300 dark:hover:bg-gray-400 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
          >
            {num}
          </button>
        ))}

        {/* Subtraction button */}
        <button
          onClick={() => handleOperator("-")}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          –
        </button>

        {/* Even more number buttons */}
        {[1, 2, 3].map((num) => (
          <button
            key={num}
            onClick={() => inputDigit(num.toString())}
            className="bg-gray-200 dark:bg-gray-500 hover:bg-gray-300 dark:hover:bg-gray-400 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
          >
            {num}
          </button>
        ))}

        {/* Addition button */}
        <button
          onClick={() => handleOperator("+")}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          +
        </button>

        {/* Zero button (spans 2 columns) */}
        <button
          onClick={() => inputDigit("0")}
          className="bg-gray-200 dark:bg-gray-500 hover:bg-gray-300 dark:hover:bg-gray-400 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors col-span-2"
        >
          0
        </button>

        {/* Decimal button */}
        <button
          onClick={() => inputDecimal(".")}
          className="bg-gray-200 dark:bg-gray-500 hover:bg-gray-300 dark:hover:bg-gray-400 text-gray-800 dark:text-gray-100 font-medium py-2 px-4 rounded transition-colors"
        >
          .
        </button>

        {/* Equals button */}
        <button
          onClick={evaluate}
          className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded transition-colors"
        >
          =
        </button>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        amount={paymentAmount}
        onPaymentComplete={handlePaymentComplete}
        onCancel={handlePaymentCancel}
      />

      <ConfirmationModal
        isOpen={showConfirmationModal}
        title="Wait!"
        message="Are you sure you don't want to pay? It's just $1!"
        confirmText="Yes, I'm Sure"
        cancelText="Go Back"
        onConfirm={handleConfirmCancelPayment}
        onCancel={() => {
          setShowConfirmationModal(false);
          setShowPaymentModal(true);
        }}
      />

      <QuizModal
        key={quizModalKey}
        isOpen={showQuizModal}
        onSuccess={handleQuizSuccess}
        onGiveUp={handleQuizGiveUp}
      />
    </div>
  );
}
