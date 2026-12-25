/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import apiClient from "@/lib/api/apiClient";

import {
  Search,
  User,
  MapPin,
  CalendarDays,
  Wallet,
  Plus,
  Minus,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  FileText,
} from "lucide-react";

const CustomerLedger = () => {
  const [ledgerData, setLedgerData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [transactionType, setTransactionType] = useState("credit");
  const [modifyAmounts, setModifyAmounts] = useState<string[]>([]);
  const [selectedCustomerIndex, setSelectedCustomerIndex] = useState<
    number | null
  >(null);

  const [searchQuery, setSearchQuery] = useState("");

  // ================= FETCH DATA =================

  const fetchLedgerData = async () => {
    try {
      setLoading(true);

      const response = await apiClient.get("/getLedgerData");
      const result = response.data;

      setLedgerData(result);
      setModifyAmounts(new Array(result.length).fill(""));
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load ledger");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedgerData();
  }, []);

  // ================= FILTER =================

  const filteredLedgerData = ledgerData.filter((item) =>
    item.customer_name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // ================= SAVE =================

  const handleModifyPayment = async () => {
    if (selectedCustomerIndex === null) return;

    const selectedItem = filteredLedgerData[selectedCustomerIndex];

    if (!selectedItem) {
      alert("Invalid selection");
      return;
    }

    const modifyAmount = Number(modifyAmounts[selectedCustomerIndex]);

    if (isNaN(modifyAmount) || modifyAmount <= 0) {
      alert("Enter valid amount");
      return;
    }

    const requestBody = {
      id: selectedItem.id,
      modifyAmount,
      transactionType,
    };

    try {
      const response = await apiClient.post(
        "/saveCustomerLedger",
        requestBody,
      );

      const data = response.data;

      alert(data.message);

      // Re-fetch from DB
      await fetchLedgerData();

      // Reset UI
      setSelectedCustomerIndex(null);

      setModifyAmounts((prev) => {
        const temp = [...prev];
        temp[selectedCustomerIndex] = "";
        return temp;
      });
    } catch (err: any) {
      console.error(err);

      alert(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Server error",
      );
    }
  };

  // ================= RENDER CARD =================

  const renderLedgerItem = (item: any, index: number) => {
    const balance = Number(item.balance) || 0;
    const isNegative = balance < 0;

    return (
      <div
        key={index}
        className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg sm:p-6"
      >
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">

          <div className="flex min-w-0 items-center gap-3">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
              <User size={25} />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Customer Ledger
              </p>

              <h3 className="mt-1 break-words text-base font-bold text-gray-800">
                {item.customer_name}
              </h3>
            </div>

          </div>

          <span
            className={`shrink-0 rounded-lg px-3 py-1 text-xs font-semibold ${
              isNegative
                ? "bg-red-50 text-red-700"
                : "bg-green-50 text-green-700"
            }`}
          >
            {isNegative ? "Outstanding" : "Credit"}
          </span>

        </div>

        {/* Divider */}
        <div className="my-5 border-t border-gray-100" />

        {/* Customer Details */}
        <div className="space-y-3">

          <div className="flex items-start gap-3 text-sm text-gray-600">
            <MapPin
              size={17}
              className="mt-0.5 shrink-0 text-purple-500"
            />

            <span className="break-words">
              {item.address || "N/A"}
            </span>
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <CalendarDays
              size={17}
              className="shrink-0 text-purple-500"
            />

            <span>
              {new Date(item.transaction_date).toLocaleString()}
            </span>
          </div>

        </div>

        {/* Balance Section */}
        <div
          className={`mt-5 rounded-xl border p-4 ${
            isNegative
              ? "border-red-100 bg-red-50"
              : "border-green-100 bg-green-50"
          }`}
        >
          <div className="flex items-center justify-between gap-3">

            <div className="flex items-center gap-2">
              <Wallet
                size={19}
                className={isNegative ? "text-red-600" : "text-green-600"}
              />

              <span className="text-sm font-medium text-gray-600">
                Current Balance
              </span>
            </div>

            <div className="text-right">
              <p
                className={`text-xl font-bold ${
                  isNegative ? "text-red-600" : "text-green-600"
                }`}
              >
                Rs. {Math.abs(balance).toFixed(2)}
              </p>

              <p
                className={`text-xs font-medium ${
                  isNegative ? "text-red-500" : "text-green-600"
                }`}
              >
                {isNegative ? "Amount Owed" : "Available Credit"}
              </p>
            </div>

          </div>
        </div>

        {/* Transaction Section */}
        <div className="mt-6 border-t border-gray-100 pt-5">

          <div className="mb-4 flex items-center gap-2">
            <FileText size={18} className="text-purple-600" />

            <h4 className="text-sm font-bold text-gray-800">
              Modify Transaction
            </h4>
          </div>

          {/* Amount Input */}
          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-gray-600">
              Enter Amount
            </label>

            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                Rs.
              </span>

              <input
                type="number"
                placeholder="Enter amount"
                value={modifyAmounts[index] || ""}
                onChange={(e) => {
                  const temp = [...modifyAmounts];
                  temp[index] = e.target.value;
                  setModifyAmounts(temp);
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
              />
            </div>
          </div>

          {/* Transaction Type Buttons */}
          <div className="mb-4 grid grid-cols-2 gap-3">

            <button
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                selectedCustomerIndex === index &&
                transactionType === "credit"
                  ? "bg-purple-700 text-white shadow-md"
                  : "border border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
              }`}
              onClick={() => {
                setTransactionType("credit");
                setSelectedCustomerIndex(index);
              }}
            >
              <Plus size={18} />
              Add Credit
            </button>

            <button
              className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                selectedCustomerIndex === index &&
                transactionType === "debit"
                  ? "bg-red-600 text-white shadow-md"
                  : "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
              }`}
              onClick={() => {
                setTransactionType("debit");
                setSelectedCustomerIndex(index);
              }}
            >
              <Minus size={18} />
              Add Debit
            </button>

          </div>

          {/* Confirm Transaction */}
          <button
            onClick={handleModifyPayment}
            disabled={selectedCustomerIndex !== index}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 size={18} />
            Confirm Transaction
          </button>

        </div>
      </div>
    );
  };

  // ================= LOADING STATE =================

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
        <div className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center rounded-2xl bg-white shadow-sm">

          <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />

          <p className="mt-4 text-sm text-gray-500">
            Loading ledger data...
          </p>

        </div>
      </div>
    );
  }

  // ================= ERROR STATE =================

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
        <div className="mx-auto flex min-h-[50vh] max-w-6xl flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertCircle size={32} className="text-red-600" />
          </div>

          <h3 className="mt-5 text-lg font-bold text-gray-800">
            Unable to Load Ledger
          </h3>

          <p className="mt-2 text-sm text-red-500">
            {error}
          </p>

          <button
            className="mt-5 flex items-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800"
            onClick={fetchLedgerData}
          >
            <RefreshCw size={17} />
            Try Again
          </button>

        </div>
      </div>
    );
  }

  // ================= MAIN UI =================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-4">

            <Image
              src="/webbuild/images/usericon.png"
              alt="User Icon"
              width={55}
              height={55}
              className="rounded-full border-2 border-white shadow-md"
            />

            <div>
              <p className="text-sm text-gray-500">
                Welcome back,
              </p>

              <h1 className="text-2xl font-bold text-gray-800">
                Om Sai
              </h1>

              <p className="text-sm text-gray-500">
                Manage your customer ledger
              </p>
            </div>

          </div>

          {/* Existing Logout Button - UI Only */}
          <button
            className="flex items-center justify-center gap-2 self-end rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 shadow-sm transition-colors hover:bg-gray-100 sm:self-auto"
          >
            <Image
              src="/webbuild/images/Logout.png"
              alt="Logout"
              width={20}
              height={20}
            />

            Logout
          </button>

        </div>

        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            Customer Ledger
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View customer balances and manage credit and debit transactions.
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

          <div className="relative">

            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search by customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
            />

          </div>

        </div>

        {/* Customer Count */}
        <div className="mb-5 flex items-center justify-between">

          <h3 className="font-semibold text-gray-700">
            Customer Records
          </h3>

          <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
            {filteredLedgerData.length} Records
          </span>

        </div>

        {/* Customer Ledger Cards */}
        {filteredLedgerData.length > 0 ? (

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

            {filteredLedgerData.map((item, index) =>
              renderLedgerItem(item, index),
            )}

          </div>

        ) : (

          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
              <Search size={32} className="text-purple-700" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              No Matching Customers Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No customer records match your search.
            </p>

          </div>

        )}

      </div>
    </div>
  );
};

export default CustomerLedger;
