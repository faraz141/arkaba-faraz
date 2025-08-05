"use client";

import {
  useStripe,
  useElements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { useState } from "react";

export default function CheckoutForm({ form, setMsg, isFormValid, validateForm }) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Use the passed isFormValid prop if available, otherwise fall back to basic validation
  const formIsValid = isFormValid !== undefined ? isFormValid : (
    form.fullName &&
    form.lastName &&
    form.email &&
    form.password &&
    form.billingName &&
    form.billingAddress
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitted || !stripe || !elements) return;

    // Run validation if validateForm function is provided
    if (validateForm && !validateForm()) {
      setMsg("Please fix the form errors before proceeding.");
      return;
    }

    if (!formIsValid) {
      setMsg("Please fill out all required fields.");
      return;
    }

    setSubmitted(true);
    setLoading(true);
    setMsg("");

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/payment-status`,
        payment_method_data: {
          billing_details: {
            name: form.billingName,
            email: form.email,
            address: {
              line1: form.billingAddress,
            },
          },
        },
      },
      redirect: "if_required",
    });

    if (result.error) {
      const encodedError = encodeURIComponent(result.error.message || "Payment failed.");
      window.location.href = `/payment-status?status=failure&reason=${encodedError}`;
      return;
    }

    const res = await fetch("/api/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (res.ok) {
      window.location.href = "/payment-status?status=success";
    } else {
      const encodedError = encodeURIComponent(data.error || "Registration failed.");
      window.location.href = `/payment-status?status=failure&reason=${encodedError}`;
    }

    setLoading(false);
    setSubmitted(false);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-lg mx-auto p-6  rounded-2xl  bg-white space-y-6 shadow-[0_0_20px_rgba(255,0,0,0.3)]"
    >
      <h2 className="text-2xl font-semibold text-gray-800 text-center">
        Payment Information
      </h2>

      <div className="bg-gray-50 border border-gray-200 p-4 rounded-md">
        <PaymentElement
          options={{
            wallets: {
              applePay: "auto",
              googlePay: "auto",
            },
          }}
        />
      </div>

      {!formIsValid && (
        <div className="bg-red-100 text-red-700 p-3 rounded text-sm">
          ⚠️ Please fill all required fields: Full Name, Last Name, Email, Password, Billing Name, and Billing Address.
        </div>
      )}

      {setMsg && (
        <div className="text-center text-sm text-red-600">{setMsg}</div>
      )}

      <button
        type="submit"
        disabled={loading || !stripe || !elements || !formIsValid}
        className={`w-full py-2 px-4 rounded-lg text-white font-semibold transition-all duration-200 ${
          loading || !stripe || !elements || !formIsValid
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-700"
        }`}
      >
        {loading ? "Processing..." : "Pay & Register"}
      </button>
    </form>
  );
}
