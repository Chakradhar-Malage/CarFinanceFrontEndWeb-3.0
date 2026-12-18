"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FaTrash } from "react-icons/fa";
import Image from "next/image";
import apiClient from "@/lib/api/apiClient";
import {
  Search,
  Plus,
  Download,
  Pencil,
  CalendarDays,
  User,
  BookOpen,
  FileText,
  RefreshCw,
} from "lucide-react";

type NonGstInvoiceRow = {
  customer_name: string;
  created_at: string;
  editable?: boolean;
};

const ViewNonGSTInvoices = () => {
  const normalizeInvoiceRow = (
    row: Record<string, unknown>,
  ): NonGstInvoiceRow => {
    const raw = row.editable;
    const editable =
      raw === true ||
      raw === 1 ||
      raw === "1" ||
      Number(raw) === 1 ||
      (typeof raw === "bigint" && Number(raw) === 1);

    return {
      customer_name: String(row.customer_name ?? ""),
      created_at: String(row.created_at ?? ""),
      editable,
    };
  };

  const canEditInvoice = (item: NonGstInvoiceRow) => Boolean(item.editable);

  const [invoices, setInvoices] = useState<NonGstInvoiceRow[]>([]);
  const [searchName, setSearchName] = useState("");
  const [filteredInvoices, setFilteredInvoices] = useState<NonGstInvoiceRow[]>(
    [],
  );

  const router = useRouter();

  const FormattedDate = ({ dateString }: { dateString: string }) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = date.toLocaleString("en-GB", { month: "short" });
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return (
      <span>
        {Number(day)} {month} {year} at {hours}:{minutes}:{seconds}
      </span>
    );
  };

  const formatDateForUrl = (dateString: string) => {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await apiClient.get("/allnongstinvoices");

      const rows = (response.data as Record<string, unknown>[]).map(
        normalizeInvoiceRow,
      );

      setInvoices(rows);
      setFilteredInvoices(rows);
    } catch (error) {
      console.error("Error fetching invoices:", error);
    }
  };

  const searchByCustomer = async () => {
    const q = searchName.trim();

    if (!q) {
      window.alert("Please enter a customer name.");
      return;
    }

    try {
      const response = await apiClient.get(
        `/nongstinvoices/customer/${encodeURIComponent(q)}`,
      );

      const rows = (response.data as Record<string, unknown>[]).map(
        normalizeInvoiceRow,
      );

      setFilteredInvoices(rows);

      if (rows.length === 0) {
        window.alert("No invoices found for this customer.");
      }
    } catch (error) {
      console.error("Error searching invoices:", error);
      window.alert("Search failed. Check that the API server is running.");
    }
  };

  const openInBrowser = (customerName: string, createdAt: string) => {
    const formattedDate = formatDateForUrl(createdAt);
    const encodedCreatedAt = encodeURIComponent(formattedDate);

    const url = apiClient.getUri({
      url: `/nongstinvoices/${encodeURIComponent(customerName)}/${encodedCreatedAt}/download`,
    });

    window.open(url, "_blank");
  };

  const deleteNonGstInvoice = async (
    customerName: string,
    createdAt: string,
  ) => {
    const formattedDate = formatDateForUrl(createdAt);
    const encodedCreatedAt = encodeURIComponent(formattedDate);

    try {
      await apiClient.delete(
        `/deleteNonGstinvoices/${encodeURIComponent(customerName)}/${encodedCreatedAt}`,
      );

      window.alert("Invoice deleted successfully");

      setInvoices((prev) =>
        prev.filter(
          (invoice) =>
            !(
              invoice.customer_name === customerName &&
              invoice.created_at === createdAt
            ),
        ),
      );

      setFilteredInvoices((prev) =>
        prev.filter(
          (invoice) =>
            !(
              invoice.customer_name === customerName &&
              invoice.created_at === createdAt
            ),
        ),
      );
    } catch (error) {
      console.error("Error deleting invoice:", error);
      window.alert("Failed to delete invoice");
    }
  };

  const confirmDeleteNonGstInvoice = (
    customerName: string,
    createdAt: string,
  ) => {
    if (
      window.confirm("Are you sure you want to delete this Non-GST invoice?")
    ) {
      deleteNonGstInvoice(customerName, createdAt);
    }
  };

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
              <p className="text-sm text-gray-500">Welcome back,</p>
              <h1 className="text-2xl font-bold text-gray-800">OmSai</h1>
              <p className="text-sm text-gray-500">
                Manage your Non-GST invoices
              </p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => router.push("/GenerateNonGSTInvoice")}
              className="flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white shadow-md transition-all hover:bg-purple-800 hover:shadow-lg"
            >
              <Plus size={20} />
              New Invoice
            </button>

            <button
              onClick={() => router.push("/NonGstBilling_ledger")}
              className="flex items-center justify-center gap-2 rounded-xl border border-purple-200 bg-white px-5 py-3 font-semibold text-purple-700 shadow-sm transition-all hover:bg-purple-50"
            >
              <BookOpen size={20} />
              Billing Ledger
            </button>
          </div>
        </div>

        {/* Page Heading */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            All Non-GST Invoices
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            View and manage your customer Non-GST invoices.
          </p>
        </div>

        {/* Search */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={20}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search by customer name..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") searchByCustomer();
                }}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-700 outline-none transition-all focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={searchByCustomer}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800 sm:flex-none"
              >
                <Search size={18} />
                Search
              </button>

              <button
                onClick={() => {
                  setSearchName("");
                  setFilteredInvoices(invoices);
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
              >
                <RefreshCw size={17} />
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Invoice Count */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">Non-GST Invoices</h3>

          <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
            {filteredInvoices.length} Records
          </span>
        </div>

        {/* Invoice List */}
        {filteredInvoices.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
              <FileText size={32} className="text-purple-700" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              No Non-GST Invoices Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No invoices are available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {filteredInvoices.map((item, index) => (
              <div
                key={`${item.customer_name}-${item.created_at}-${index}`}
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg sm:p-6"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                      <FileText size={25} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Non-GST Invoice
                      </p>

                      <h3 className="mt-1 break-words text-base font-bold text-gray-800">
                        {item.customer_name}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    title="Delete Invoice"
                    onClick={() =>
                      confirmDeleteNonGstInvoice(
                        item.customer_name,
                        item.created_at,
                      )
                    }
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500 transition-all hover:bg-red-100 hover:text-red-700"
                  >
                    <FaTrash size={17} />
                  </button>
                </div>

                {/* Divider */}
                <div className="my-5 border-t border-gray-100" />

                {/* Invoice Details */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User size={17} className="shrink-0 text-purple-500" />
                    <span className="break-words">
                      Customer: {item.customer_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <CalendarDays
                      size={17}
                      className="shrink-0 text-purple-500"
                    />
                    <FormattedDate dateString={item.created_at} />
                  </div>
                </div>

                {/* Edit Availability */}
                <div className="mt-5">
                  {canEditInvoice(item) ? (
                    <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Editable Invoice
                    </span>
                  ) : (
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
                      PDF Only - Editing Unavailable
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    className={
                      canEditInvoice(item)
                        ? "flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-purple-700 bg-white px-4 py-3 text-sm font-semibold text-purple-700 transition-all hover:bg-purple-50"
                        : "flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-400 opacity-70"
                    }
                    disabled={!canEditInvoice(item)}
                    title={
                      canEditInvoice(item)
                        ? "Edit line items and totals"
                        : "Older PDF-only invoices have no saved product data to edit."
                    }
                    onClick={() =>
                      router.push(
                        `/EditNonGSTInvoice?customer=${encodeURIComponent(
                          item.customer_name,
                        )}&created=${encodeURIComponent(
                          formatDateForUrl(item.created_at),
                        )}`,
                      )
                    }
                  >
                    <Pencil size={17} />
                    Edit
                  </button>

                  <button
                    type="button"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-purple-700"
                    onClick={() =>
                      openInBrowser(item.customer_name, item.created_at)
                    }
                  >
                    <Download size={18} />
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewNonGSTInvoices;
