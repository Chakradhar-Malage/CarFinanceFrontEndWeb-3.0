
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Modal from "react-modal";
import { globalState } from "../../globalState";
import apiClient from "../../lib/api/apiClient";

if (typeof window !== "undefined") {
  Modal.setAppElement(document.body);
}

const BankAccountDetails = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bankName = searchParams.get("bankName") || "";
  const UserName = globalState.UserName;

  const [account, setAccount] = useState<any>(null);

  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [transactionType, setTransactionType] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const options = [{ title: "View Transactions", key: "transactions" }];

  const fetchAccountData = async () => {
    try {
      const response = await apiClient.get("/api/accounts");

      const data = response.data;

      const found = data.accounts.find((acc: any) => acc.name === bankName);

      if (found) {
        setAccount(found);
      }
    } catch (error: any) {
      console.error(
        "Error fetching account data:",
        error.response?.data || error,
      );
    }
  };

  useEffect(() => {
    fetchAccountData();
  }, [bankName]);

  const handleOptionPress = (optionKey: string) => {
    if (optionKey === "transactions") {
      router.push(`/TransactionsScreen?bankName=${bankName}`);
    }
  };

  const handleTransactionPress = (type: string) => {
    setTransactionType(type);
    setShowTransactionForm(true);
  };

  const handleCancelTransaction = () => {
    setShowTransactionForm(false);
    setAmount("");
    setDescription("");
    setTransactionType(null);
  };

  const handleSubmitTransaction = async () => {
    if (!amount || isNaN(parseFloat(amount))) {
      window.alert("Please enter a valid amount");
      return;
    }

    setIsSubmitting(true);

    const payload = {
      bankName,
      transactionType,
      amount: parseFloat(amount),
      description,
    };

    try {
      await apiClient.post("/api/transactions", payload);

      window.alert("Transaction processed successfully");

      setShowTransactionForm(false);
      setAmount("");
      setDescription("");
      setTransactionType(null);

      fetchAccountData();
    } catch (error: any) {
      console.error("API Error:", error.response?.data || error);

      window.alert(
        error.response?.data?.message ||
          "Unable to process transaction at this time.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCredit = transactionType === "credit";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-blue-50">
              <Image
                src="/webbuild/images/usericon.png"
                alt="User Icon"
                width={42}
                height={42}
                className="object-contain"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Welcome back,
              </p>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                {UserName}
              </h1>
              <p className="mt-0.5 text-xs text-slate-400">
                Personal Banking
              </p>
            </div>
          </div>

          <button
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            onClick={() => console.log("Logout pressed")}
          >
            <Image
              src="/webbuild/images/Logout.png"
              alt="Logout"
              width={19}
              height={19}
            />
            Logout
          </button>
        </div>

        {/* Page Heading */}
        <div className="mb-6">
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">
            Account Overview
          </p>

          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Bank Account Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your account activity and monitor your balance.
          </p>
        </div>

        {/* Bank Balance Card */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 p-6 text-white shadow-lg sm:p-9">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-24 right-36 h-56 w-56 rounded-full bg-white/5" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-2xl">
                  🏦
                </div>

                <div>
                  <p className="text-sm font-medium text-blue-100">
                    Selected Bank Account
                  </p>
                  <h3 className="text-xl font-bold sm:text-2xl">
                    {bankName}
                  </h3>
                </div>
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-blue-50">
                Account Overview
              </span>
            </div>

            <div className="mt-10 border-t border-white/15 pt-6">
              <p className="text-sm font-medium text-blue-100">
                Current Available Balance
              </p>

              <div className="mt-2 flex flex-wrap items-baseline gap-2">
                <span className="text-2xl font-medium text-blue-100">
                  ₹
                </span>

                <span className="text-4xl font-bold tracking-tight sm:text-5xl">
                  {account ? account.current_balance : "—"}
                </span>
              </div>

              <p className="mt-3 text-xs text-blue-200">
                {account
                  ? "Your latest account balance"
                  : "Loading account information..."}
              </p>
            </div>
          </div>
        </div>

        {/* Transaction Actions */}
        <div className="mb-8">
          <div className="mb-5">
            <h3 className="text-xl font-bold text-slate-900">
              Manage Transactions
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Choose an action for this bank account.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

            {/* Credit */}
            <button
              onClick={() => handleTransactionPress("credit")}
              className="group flex items-center gap-5 rounded-2xl border border-emerald-100 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg sm:p-7"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-3xl font-bold text-emerald-600 transition group-hover:bg-emerald-100">
                +
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-lg font-bold text-slate-900">
                  Credit Amount
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  Record money received into this bank account.
                </p>
                <p className="mt-3 text-sm font-semibold text-emerald-600">
                  Add Credit →
                </p>
              </div>
            </button>

            {/* Debit */}
            <button
              onClick={() => handleTransactionPress("debit")}
              className="group flex items-center gap-5 rounded-2xl border border-red-100 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-red-300 hover:shadow-lg sm:p-7"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-3xl font-bold text-red-600 transition group-hover:bg-red-100">
                −
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-lg font-bold text-slate-900">
                  Debit Amount
                </h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-500">
                  Record money spent or transferred from this account.
                </p>
                <p className="mt-3 text-sm font-semibold text-red-600">
                  Add Debit →
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* View Transactions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-2xl">
                📊
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Transaction History
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  View all transactions for this bank account.
                </p>
              </div>
            </div>

            {options.map((option) => (
              <button
                key={option.key}
                onClick={() => handleOptionPress(option.key)}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 hover:shadow-md"
              >
                {option.title}
                <span className="text-lg">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Modal */}
      <Modal
        isOpen={showTransactionForm}
        onRequestClose={handleCancelTransaction}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl outline-none sm:p-8"
        overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      >
        <div className="flex flex-col">
          {/* Modal Heading */}
          <div className="mb-6">
            <div
              className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl font-bold ${
                isCredit
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {isCredit ? "+" : "−"}
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              {isCredit ? "Credit Transaction" : "Debit Transaction"}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {isCredit
                ? "Enter the amount received into this account."
                : "Enter the amount deducted from this account."}
            </p>
          </div>

          {/* Amount */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Transaction Amount
            </label>

            <div className="flex items-center rounded-xl border border-slate-300 bg-white px-4 transition focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
              <span className="mr-3 text-lg font-semibold text-slate-400">
                ₹
              </span>

              <input
                className="w-full border-0 bg-transparent py-3 text-base text-slate-900 outline-none placeholder:text-slate-400"
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <input
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
              type="text"
              placeholder={
                isCredit
                  ? "Description of credit"
                  : "Reason for debit"
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Modal Actions */}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              onClick={handleCancelTransaction}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              onClick={handleSubmitTransaction}
              disabled={isSubmitting}
              className={`rounded-xl px-6 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isCredit
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {isSubmitting ? "Submitting..." : "Submit Transaction"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default BankAccountDetails;
