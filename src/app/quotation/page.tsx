
"use client";

import { useEffect, useState } from "react";
import apiClient from "@/lib/api/apiClient";
import { useRouter } from "next/navigation";
import Image from "next/image";
import moment from "moment-timezone";
import {
  Search,
  Plus,
  Download,
  FileText,
  CalendarDays,
  User,
  RefreshCw,
} from "lucide-react";

interface Quotation {
  customer_name: string;
  created_at: string;
}

export default function ViewQuotations() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [searchName, setSearchName] = useState("");
  const [filteredQuotations, setFilteredQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);

  const router = useRouter();

  // Fetch all quotations
  const fetchQuotations = async () => {
    try {
      setLoading(true);

      const response = await apiClient.get("/allquotations");

      setQuotations(response.data as Quotation[]);
      setFilteredQuotations(response.data as Quotation[]);
    } catch (error) {
      console.error("Error fetching quotations:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  // Search quotations by customer name
  const searchByCustomer = async () => {
    if (!searchName.trim()) {
      setFilteredQuotations(quotations);
      return;
    }

    try {
      setSearching(true);

      const response = await apiClient.get(
        `/quotations/customer/${encodeURIComponent(searchName.trim())}`
      );

      setFilteredQuotations(response.data as Quotation[]);
    } catch (error) {
      console.error("Error searching quotations:", error);
      setFilteredQuotations([]);
    } finally {
      setSearching(false);
    }
  };

  // Reset search
  const resetSearch = () => {
    setSearchName("");
    setFilteredQuotations(quotations);
  };

  // Format date
  const formatDateForUrl = (dateString: string) =>
    moment(dateString)
      .tz("Asia/Kolkata")
      .format("YYYY-MM-DD HH:mm:ss");

  // Download quotation
  const openInBrowser = (customerName: string, createdAt: string) => {
    const formattedDate = encodeURIComponent(formatDateForUrl(createdAt));
    const encodedCustomerName = encodeURIComponent(customerName.trim());

    const url = apiClient.getUri({
      url: `/quotations/${encodedCustomerName}/${formattedDate}/download`,
    });

    window.open(url, "_blank", "noopener,noreferrer");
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
              <h1 className="text-2xl font-bold text-gray-800">
                Om Sai
              </h1>
              <p className="text-sm text-gray-500">
                Manage your quotations
              </p>
            </div>
          </div>

          {/* New Quotation */}
          <button
            onClick={() => router.push("/generateQuotation")}
            className="flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 font-semibold text-white shadow-md transition-all hover:bg-purple-800 hover:shadow-lg"
          >
            <Plus size={20} />
            New Quotation
          </button>

        </div>

        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">
            All Quotations
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Search, view and download your customer quotations.
          </p>
        </div>

        {/* Search Section */}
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
                disabled={searching}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-purple-800 disabled:opacity-60 sm:flex-none"
              >
                <Search size={18} />
                {searching ? "Searching..." : "Search"}
              </button>

              <button
                onClick={resetSearch}
                className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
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
            Quotations
          </h3>

          <span className="rounded-full bg-purple-100 px-3 py-1 text-sm font-semibold text-purple-700">
            {filteredQuotations.length} Records
          </span>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-purple-200 border-t-purple-700" />
            <p className="mt-4 text-sm text-gray-500">
              Loading quotations...
            </p>
          </div>
        ) : filteredQuotations.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100">
              <FileText size={32} className="text-purple-700" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-gray-800">
              No Quotations Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              No quotations are available for your search.
            </p>

            <button
              onClick={() => router.push("/generateQuotation")}
              className="mt-5 rounded-xl bg-purple-700 px-5 py-3 text-sm font-semibold text-white hover:bg-purple-800"
            >
              Create New Quotation
            </button>
          </div>

        ) : (

          /* Responsive Quotation Grid */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2">

            {filteredQuotations.map((quotation, index) => (

              <div
                key={`${quotation.customer_name}-${quotation.created_at}-${index}`}
                className="group rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg sm:p-6"
              >

                {/* Card Header */}
                <div className="flex items-start justify-between">

                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                      <FileText size={25} />
                    </div>

                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                        Quotation
                      </p>

                      <h3 className="mt-1 text-base font-bold text-gray-800">
                        {quotation.customer_name}
                      </h3>
                    </div>

                  </div>

                  <span className="rounded-lg bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Available
                  </span>

                </div>

                {/* Divider */}
                <div className="my-5 border-t border-gray-100" />

                {/* Customer and Date */}
                <div className="space-y-3">

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User size={17} className="text-purple-500" />
                    <span>
                      Customer: {quotation.customer_name}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <CalendarDays size={17} className="text-purple-500" />

                    <span>
                      {moment(quotation.created_at)
                        .tz("Asia/Kolkata")
                        .format("DD/MM/YYYY, hh:mm:ss A")}
                    </span>
                  </div>

                </div>

                {/* Download Button */}
                <button
                  onClick={() =>
                    openInBrowser(
                      quotation.customer_name,
                      quotation.created_at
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
}
