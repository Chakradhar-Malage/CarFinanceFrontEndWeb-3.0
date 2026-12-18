
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/prefer-as-const */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import apiClient from "@/lib/api/apiClient";

const PersonalBankAccountTracking = () => {
  const router = useRouter();
  const UserName = "OmSai";

  const [accounts, setAccounts] = useState<any[]>([]);

  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [newBankName, setNewBankName] = useState("");
  const [openingBalance, setOpeningBalance] = useState("");

  const [showRemoveBankModal, setShowRemoveBankModal] = useState(false);
  const [removeBankName, setRemoveBankName] = useState("");

  const fetchAccounts = async () => {
    try {
      const response = await apiClient.get("/api/accounts");
      setAccounts(response.data.accounts);
    } catch (error: any) {
      console.error("Fetch accounts error:", error.response?.data || error);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleAddNewBank = () => {
    setShowAddBankModal(true);
  };

  const handleSubmitAddBank = async () => {
    if (!newBankName || !openingBalance || isNaN(Number(openingBalance))) {
      alert("Please enter a valid bank name and opening balance");
      return;
    }

    const payload = {
      name: newBankName,
      opening_balance: parseFloat(openingBalance),
    };

    try {
      await apiClient.post("/api/accounts", payload);

      alert("Bank account added successfully");
      setShowAddBankModal(false);
      setNewBankName("");
      setOpeningBalance("");
      fetchAccounts();
    } catch (error: any) {
      console.error("API Error:", error.response?.data || error);

      alert(
        error.response?.data?.message ||
          "Unable to add bank account at this time",
      );
    }
  };

  const handleRemoveBank = () => {
    setShowRemoveBankModal(true);
  };

  const handleSubmitRemoveBank = async () => {
    if (!removeBankName) {
      alert("Please enter a valid bank name");
      return;
    }

    try {
      await apiClient.delete("/api/accounts", {
        data: { bankName: removeBankName },
      });

      alert("Bank account removed successfully");
      setShowRemoveBankModal(false);
      setRemoveBankName("");
      fetchAccounts();
    } catch (error: any) {
      console.error("API Error:", error.response?.data || error);

      alert(
        error.response?.data?.message ||
          "Unable to remove bank account at this time",
      );
    }
  };

  const handleBankPress = (bankName: string) => {
    router.push(`/bankAccountDetails?bankName=${bankName}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">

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
                Personal Bank Account Management
              </p>
            </div>
          </div>

          <button
            onClick={() => console.log("Logout")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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

        {/* Page heading and actions */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-600">
              Banking Overview
            </p>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Your Bank Accounts
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your accounts and monitor their current balances.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAddNewBank}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 hover:shadow-md sm:flex-none"
            >
              <span className="text-lg leading-none">+</span>
              Add New Bank
            </button>

            <button
              onClick={handleRemoveBank}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:flex-none"
            >
              <span className="text-lg leading-none">−</span>
              Remove Bank
            </button>
          </div>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">

          {/* Bank accounts */}
          <section className="lg:col-span-3">
            <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Available Accounts
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Select an account to view its details.
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700">
                  {accounts.length} Accounts
                </span>
              </div>

              <div className="space-y-3">
                {accounts.length > 0 ? (
                  accounts.map((account) => (
                    <button
                      key={account.id}
                      onClick={() => handleBankPress(account.name)}
                      className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-left transition duration-200 hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm ring-1 ring-slate-200 transition group-hover:bg-blue-100 group-hover:ring-blue-200">
                          <span>🏦</span>
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-800 transition group-hover:text-blue-700">
                            {account.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            Bank account
                          </p>
                        </div>
                      </div>

                      <span className="ml-3 text-xl text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600">
                        →
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-14 text-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
                      🏦
                    </div>
                    <p className="font-semibold text-slate-700">
                      No accounts available
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      Add a bank account to get started.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Current balances */}
          <section className="lg:col-span-2">
            <div className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-blue-700 to-blue-900 p-5 text-white sm:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 text-xl">
                    ₹
                  </div>
                  <div>
                    <h3 className="text-lg font-bold">
                      Current Balances
                    </h3>
                    <p className="text-sm text-blue-100">
                      Account-wise balance overview
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 p-5 sm:p-6">
                {accounts.length > 0 ? (
                  accounts.map((account) => (
                    <div
                      key={account.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-700">
                          {account.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Available balance
                        </p>
                      </div>

                      <p className="shrink-0 text-right text-sm font-bold tabular-nums text-slate-900 sm:text-base">
                        ₹ {account.current_balance}
                      </p>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center">
                    <p className="font-semibold text-slate-600">
                      No account balances available
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Your balances will appear here.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Add Bank Modal */}
        {showAddBankModal && (
          <div
            style={styles.modalOverlay}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <div
              style={styles.modalContainer}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-2xl">
                  🏦
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Add New Bank
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the bank account details below.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Bank Name
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter bank name"
                    value={newBankName}
                    onChange={(e) => setNewBankName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Opening Balance
                  </label>
                  <input
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                    placeholder="Enter opening balance"
                    type="number"
                    value={openingBalance}
                    onChange={(e) => setOpeningBalance(e.target.value)}
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setShowAddBankModal(false)}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSubmitAddBank}
                  className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Remove Bank Modal */}
        {showRemoveBankModal && (
          <div
            style={styles.modalOverlay}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <div
              style={styles.modalContainer}
              className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-8"
            >
              <div className="mb-6">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">
                  🗑️
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Remove Bank
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the bank name you want to remove.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Bank Name
                </label>
                <input
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-100"
                  placeholder="Enter bank name to remove"
                  value={removeBankName}
                  onChange={(e) => setRemoveBankName(e.target.value)}
                />
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  onClick={() => setShowRemoveBankModal(false)}
                  className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSubmitRemoveBank}
                  className="rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                >
                  Remove Bank
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalBankAccountTracking;

const styles = {
  modalOverlay: {
    position: "fixed" as "fixed",
  },
  modalContainer: {
    position: "relative" as "relative",
  },
};
