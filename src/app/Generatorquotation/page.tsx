/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import moment from "moment-timezone";
import apiClient from "@/lib/api/apiClient";

import {
  Search,
  Plus,
  Download,
  FileText,
  CalendarDays,
  User,
  RefreshCw,
} from "lucide-react";

const ViewGeneratorQuotationInvoices = () => {
  const [searchName, setSearchName] = useState("");
  const [filteredInvoices, setFilteredInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const router = useRouter();

  // Fetch all generator quotations
  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        setLoading(true);

        const response = await apiClient.get("/allgeneratorquotations");

        setFilteredInvoices(response.data as any[]);
      } catch (error) {
        console.error("Error fetching generator quotations:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, []);

  // Search generator quotations by customer name
  const searchByCustomer = async () => {
    if (!searchName.trim()) {
      alert("Please enter a customer name.");
      return;
    }

    try {
      setSearching(true);

      const response = await apiClient.get(
        `/generator-quotations/customer/${encodeURIComponent(
          searchName.trim(),
        )}`,
      );

      setFilteredInvoices(response.data as any[]);
    } catch (error) {
      console.error("Error searching generator quotations:", error);

      alert("No generator quotations found for this customer.");
    } finally {
      setSearching(false);
    }
  };

  // Reset search
  const resetSearch = async () => {
    setSearchName("");

    try {
      setLoading(true);

      const response = await apiClient.get("/allgeneratorquotations");

      setFilteredInvoices(response.data as any[]);
    } catch (error) {
      console.error("Error fetching generator quotations:", error);
    } finally {
      setLoading(false);
    }
  };

  // Convert date to IST
  const formatDateForUrl = (dateString: string) =>
    moment(dateString)
      .tz("Asia/Kolkata")
      .format("YYYY-MM-DD HH:mm:ss");

  // Download generator quotation
  const openInBrowser = (customerName: string, createdAt: string) => {
    const encodedCustomerName = encodeURIComponent(customerName.trim());

    const formattedDate = encodeURIComponent(formatDateForUrl(createdAt));

    const url = apiClient.getUri({
      url: `/generator-quotations/${encodedCustomerName}/${formattedDate}/download`,
    });

    window.open(url, "_blank");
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
              <p className="text-sm text-gray-500">
                Welcome back,
              </p>

              <h1 className="text-2xl font-bold text-gray-800">
                Om Sai
              </h1>

              <p className="text-sm text-gray-500">
                Manage your generator quotations
              </p>
            </div>
          </div>

          {/* New Generator Quotation */}
          <button
            onClick={() => router.push("/generateGeneratorQuotation")}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white shadow-md transition-all hover:bg-purple-800 hover:shadow-lg"
          >
            <Plus size={20} />
            New Quotation
          </button>

        </div>

        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            Generator Quotations
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Search, view and download your generator quotations.
          </p>
        </div>

        {/* Search Section */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">

          <div className="flex flex-col gap-3 sm:flex-row">

            {/* Search Input */}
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

            {/* Search and Reset Buttons */}
            <div className="flex gap-2">

              <button
                onClick={searchByCustomer}
                disabled={searching}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800 disabled:opacity-60 sm:flex-none"
              >
                <Search size={18} />
                {searching ? "Searching..." : "Search"}
              </button>

              <button
                onClick={resetSearch}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-60"
              >
                <RefreshCw size={17} />
                Reset
              </button>

            </div>

          </div>
        </div>

        {/* Quotation Count */}
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">
            Generator Quotations
          </h3>

          <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
            {filteredInvoices.length} Records
          </span>
        </div>

        {/* Loading State */}
        {loading ? (

          <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-sm">

            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />

            <p className="mt-4 text-sm text-gray-500">
              Loading generator quotations...
            </p>

          </div>

        ) : filteredInvoices.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
              <FileText size={32} className="text-purple-700" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              No Generator Quotations Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No generator quotations are available for your search.
            </p>

            <button
              onClick={() => router.push("/generateGeneratorQuotation")}
              className="mt-5 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800"
            >
              Create New Quotation
            </button>

          </div>

        ) : (

          /* Responsive Generator Quotation Grid */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">

            {filteredInvoices.map((invoice, index) => (

              <div
                key={`${invoice.customer_name}-${invoice.created_at}-${index}`}
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg sm:p-6"
              >

                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                      <FileText size={25} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Generator Quotation
                      </p>

                      <h3 className="mt-1 break-words text-base font-bold text-gray-800">
                        {invoice.customer_name}
                      </h3>
                    </div>

                  </div>

                  <span className="shrink-0 rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Available
                  </span>

                </div>

                {/* Divider */}
                <div className="my-5 border-t border-gray-100" />

                {/* Customer and Date */}
                <div className="space-y-3">

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User
                      size={17}
                      className="shrink-0 text-purple-500"
                    />

                    <span className="break-words">
                      Customer: {invoice.customer_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">

                    <CalendarDays
                      size={17}
                      className="shrink-0 text-purple-500"
                    />

                    <span>
                      {moment(invoice.created_at)
                        .tz("Asia/Kolkata")
                        .format("DD/MM/YYYY, hh:mm:ss A")}
                    </span>

                  </div>

                </div>

                {/* Download Button */}
                <button
                  onClick={() =>
                    openInBrowser(
                      invoice.customer_name,
                      invoice.created_at,
                    )
                  }
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-purple-700"
                >
                  <Download size={18} />
                  Download Quotation
                </button>

              </div>

            ))}

          </div>

        )}

      </div>
    </div>
  );
};

export default ViewGeneratorQuotationInvoices;
