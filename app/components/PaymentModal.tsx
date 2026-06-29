"use client";

import { useState } from "react";

interface PaymentModalProps {
  isOpen: boolean;
  amount: number;
  onPaymentComplete: (cardDetails: CardDetails) => void;
  onCancel: () => void;
}

interface CardDetails {
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  cvv: string;
}

export default function PaymentModal({
  isOpen,
  amount,
  onPaymentComplete,
  onCancel,
}: PaymentModalProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardholderName, setCardholderName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!cardNumber.trim()) {
      newErrors.cardNumber = "Card number is required";
    } else if (cardNumber.trim().length < 13) {
      newErrors.cardNumber = "Card number must be at least 13 digits";
    }

    if (!cardholderName.trim()) {
      newErrors.cardholderName = "Cardholder name is required";
    }

    if (!expiryDate.trim()) {
      newErrors.expiryDate = "Expiry date is required";
    } else if (!/^\d{2}\/\d{2}$/.test(expiryDate.trim())) {
      newErrors.expiryDate = "Format should be MM/YY";
    }

    if (!cvv.trim()) {
      newErrors.cvv = "CVV is required";
    } else if (cvv.trim().length < 3) {
      newErrors.cvv = "CVV must be at least 3 digits";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async () => {
    if (!validateForm()) return;

    setIsProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setPaymentSuccess(true);
      setIsProcessing(false);

      // Show success message for 2 seconds then complete
      setTimeout(() => {
        onPaymentComplete({
          cardNumber,
          cardholderName,
          expiryDate,
          cvv,
        });
        resetForm();
      }, 2000);
    }, 1500);
  };

  const resetForm = () => {
    setCardNumber("");
    setCardholderName("");
    setExpiryDate("");
    setCvv("");
    setErrors({});
    setPaymentSuccess(false);
  };

  const handleCancel = () => {
    resetForm();
    onCancel();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl max-w-md w-full p-6">
        {paymentSuccess ? (
          <div className="text-center space-y-4">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-600 dark:text-green-300"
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
            <h2 className="text-2xl font-bold text-green-600 dark:text-green-300">
              Payment Successful!
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              Your payment of ${amount.toFixed(2)} has been processed.
            </p>
          </div>
        ) : isProcessing ? (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-8 h-8 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-600 dark:text-gray-300">
              Processing payment...
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
              Enter Card Details
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Amount:{" "}
              <span className="font-semibold text-lg">
                ${amount.toFixed(2)}
              </span>
            </p>

            {/* Card Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Card Number
              </label>
              <input
                type="text"
                placeholder="1234 5678 9012 3456"
                value={cardNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\s/g, "");
                  setCardNumber(value);
                  if (errors.cardNumber)
                    setErrors({ ...errors, cardNumber: "" });
                }}
                maxLength={19}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
              {errors.cardNumber && (
                <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>
              )}
            </div>

            {/* Cardholder Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Cardholder Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={cardholderName}
                onChange={(e) => {
                  setCardholderName(e.target.value);
                  if (errors.cardholderName)
                    setErrors({ ...errors, cardholderName: "" });
                }}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              />
              {errors.cardholderName && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.cardholderName}
                </p>
              )}
            </div>

            {/* Expiry Date and CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Expiry Date
                </label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  value={expiryDate}
                  onChange={(e) => {
                    let value = e.target.value.replace(/\D/g, "");
                    if (value.length >= 2) {
                      value = value.slice(0, 2) + "/" + value.slice(2, 4);
                    }
                    setExpiryDate(value);
                    if (errors.expiryDate)
                      setErrors({ ...errors, expiryDate: "" });
                  }}
                  maxLength={5}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
                {errors.expiryDate && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.expiryDate}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  CVV
                </label>
                <input
                  type="text"
                  placeholder="123"
                  value={cvv}
                  onChange={(e) => {
                    setCardNumber(cardNumber);
                    const value = e.target.value.replace(/\D/g, "");
                    setCvv(value);
                    if (errors.cvv) setErrors({ ...errors, cvv: "" });
                  }}
                  maxLength={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                />
                {errors.cvv && (
                  <p className="text-red-500 text-sm mt-1">{errors.cvv}</p>
                )}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleCancel}
                className="flex-1 bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-100 font-bold py-2 px-4 rounded transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePayment}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded transition-colors"
              >
                Pay ${amount.toFixed(2)}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
