/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { AccountLedgerSection } from "@/components/AccountLedgerSection";
import {
  type BillingLedgerRow,
  type BillingPaymentReceiptRow,
  type LedgerDateRange,
  ALL_LEDGER_DATES,
} from "@/lib/accountLedgerStatement";
import {
  downloadLedgerExcelCsv,
  printTallyLedgerPdf,
} from "@/lib/ledgerExport";
import apiClient from "@/lib/api/apiClient";

type BillingPaymentTransactionRow = {
  id: number;
  amount: number | string;
  paymentMethod?: string | null;
  paymentReceivedDate?: string | null;
  createdAt?: string | null;
};

const GSTBillingLedger = () => {
  const [ledgerData, setLedgerData] = useState<any[]>([]);
  const [statementSource, setStatementSource] = useState<BillingLedgerRow[]>(
    [],
  );
  const [paymentReceipts, setPaymentReceipts] = useState<
    BillingPaymentReceiptRow[]
  >([]);
  const [paymentTransactions, setPaymentTransactions] = useState<
    BillingPaymentTransactionRow[]
  >([]);
  const [showOldTable, setShowOldTable] = useState(false);
  const [ledgerDateRange, setLedgerDateRange] =
    useState<LedgerDateRange>(ALL_LEDGER_DATES);
  const [customerName, setCustomerName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [customerList, setCustomerList] = useState<
    { label: string; value: string }[]
  >([]);
  const [actionValue, setActionValue] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const billingResumeHandled = useRef(false);

  const router = useRouter();

  const handleLedgerExport = () => {
    const msg =
      "Export account ledger (Tally style).\nType:\n  pdf — print / save as PDF\n  excel — CSV for Microsoft Excel";
    const exportChoice = window.prompt(msg, "pdf");
    if (exportChoice == null) return;
    const c = exportChoice.trim().toLowerCase();
    if (c === "excel" || c === "xls" || c === "csv") {
      downloadLedgerExcelCsv({
        brand: "gst",
        customerName,
        dateRange: ledgerDateRange,
        rows: statementSource,
        paymentReceipts,
      });
    } else if (c === "pdf" || c === "") {
      printTallyLedgerPdf({
        brand: "gst",
        customerName,
        dateRange: ledgerDateRange,
        rows: statementSource,
        paymentReceipts,
      });
    } else {
      window.alert("Please type pdf or excel.");
    }
  };

  // Fetch customer names
  const fetchCustomerNames = () => {
    apiClient
      .get("/customers")
      .then((response) => {
        const customers = (response.data as any[]).map((customer: any) => ({
          label: customer.name,
          value: customer.name,
        }));
        setCustomerList(customers);
      })
      .catch((error) => console.error("Error fetching customer names:", error));
  };

  // Fetch ledger data with filters
  const fetchLedgerData = () => {
    const params: Record<string, string> = {};

    if (customerName) params.customer_name = customerName;
    if (startDate) params.start_date = startDate;
    if (endDate) params.end_date = endDate;
    if (paymentStatusFilter) {
      params.payment_status = paymentStatusFilter;
    }

    apiClient
      .get("/gstbillingledger", { params })
      .then((response) => {
        setLedgerData(response.data as any[]);
      })
      .catch((error) => {
        console.error("Error fetching ledger data:", error);
      });
  };

  const loadAccountLedgerData = (name: string) => {
    if (!name) {
      setStatementSource([]);
      setPaymentReceipts([]);
      setPaymentTransactions([]);
      return;
    }
    Promise.all([
      apiClient.get("/gstbillingledger", {
        params: { customer_name: name },
      }),
      apiClient.get("/billing-payment-lines", {
        params: {
          ledger_type: "gst",
          customer_name: name,
        },
      }),
      apiClient.get("/billing-payment-transactions", {
        params: {
          ledger_type: "gst",
          customer_name: name,
        },
      }),
    ])
      .then(([ledgerRes, payRes, transactionsRes]) => {
        setStatementSource(ledgerRes.data as BillingLedgerRow[]);
        setPaymentReceipts(payRes.data as BillingPaymentReceiptRow[]);
        setPaymentTransactions(
          transactionsRes.data as BillingPaymentTransactionRow[],
        );
      })
      .catch((error) => {
        console.error("Error fetching account ledger data:", error);
      });
  };

  /** Full customer history for account-style ledger */
  const fetchStatementSource = () => loadAccountLedgerData(customerName);

  // Calculate totals for the summary card
  const calculateTotals = () => {
    if (!customerName) return null;
    const totals = ledgerData.reduce(
      (acc, item) => {
        acc.totalAmount += parseFloat(item.TotalAmount) || 0;
        acc.totalPaid += parseFloat(item.TotalPaid) || 0;
        acc.due += parseFloat(item.Due) || 0;
        return acc;
      },
      { totalAmount: 0, totalPaid: 0, due: 0 },
    );
    return totals;
  };

  // Handle payment status selection
  const handleActionSelect = (action: string) => {
    let newFilter = "";
    if (action === "Due payments") newFilter = "Due";
    else if (action === "Partial payments") newFilter = "Partial";
    else if (action === "Paid") newFilter = "Paid";
    if (paymentStatusFilter !== newFilter) {
      setPaymentStatusFilter(newFilter);
    }
  };

  useEffect(() => {
    fetchCustomerNames();
    // Removed fetchLedgerData from here to avoid loading data on mount
  }, []);

  useEffect(() => {
    setStatementSource([]);
    setPaymentReceipts([]);
    setPaymentTransactions([]);
    setShowOldTable(false);
    setLedgerDateRange(ALL_LEDGER_DATES);
  }, [customerName]);

  useEffect(() => {
    if (billingResumeHandled.current) return;
    try {
      const raw = sessionStorage.getItem("billingLedgerResume");
      if (!raw) return;
      const data = JSON.parse(raw) as { ledger?: string; customer?: string };
      if (data.ledger !== "gst" || !data.customer) return;
      billingResumeHandled.current = true;
      sessionStorage.removeItem("billingLedgerResume");
      setCustomerName(data.customer);
      setPaymentStatusFilter("");
      setActionValue("");
      apiClient
        .get("/gstbillingledger", {
          params: {
            customer_name: data.customer,
          },
        })
        .then((response) => {
          const rows = response.data as any[];
          setLedgerData(rows);
        })
        .catch((error) => console.error("Error fetching ledger data:", error));

      loadAccountLedgerData(data.customer);
    } catch (e) {
      console.error(e);
    }
  }, []);

  return (
    <div className="container">
      {/* Header */}
      <div className="header-container">
        <div className="user-section">
          <Image
            className="usrimg"
            src="/webbuild/images/usericon.png"
            alt="User Icon"
            width={50}
            height={50}
          />
          <div className="user-info">
            <p className="helloname">Hello,</p>
            <p className="username">OmSai</p>
          </div>
        </div>
      </div>
      <hr />

      {/* Button Section */}
      <div className="button-container">
        <button
          className="payment-export-button"
          onClick={() => router.push("/Addpaymentpopup")}
        >
          Add Payment
        </button>
        <button className="payment-export-button" onClick={handleLedgerExport}>
          Export ledger
        </button>
      </div>

      {/* Actions Dropdown */}
      <div className="actions-container">
        <select
          className="dropdown"
          value={actionValue}
          onChange={(e) => {
            setActionValue(e.target.value);
            handleActionSelect(e.target.value);
          }}
        >
          <option value="">Payment Status</option>
          <option value="Due payments">Due Payments</option>
          <option value="Partial payments">Partial Payments</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      {/* Filter Inputs */}
      <div className="filter-container">
        <div className="dropdown-container">
          <select
            className="dropdown"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          >
            <option value="">Select Customer</option>
            {customerList
              .filter((item) =>
                item.label.toLowerCase().includes(searchQuery.toLowerCase()),
              )
              .map((item, idx) => (
                <option key={idx} value={item.value}>
                  {item.label}
                </option>
              ))}
          </select>
          <input
            type="text"
            placeholder="Search Customer"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="date-picker-container">
          <div>
            <label>Start Date: </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label>End Date: </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        <button
          style={{
            backgroundColor: "#841584",
            color: "white",
            padding: "12px 30px",
            border: "none",
            borderRadius: "10px",
            cursor: "pointer",
          }}
          onClick={() => {
            fetchLedgerData();
            fetchStatementSource();
          }}
        >
          Search
        </button>
      </div>

      {/* Summary Card (only when customer is selected) */}
      {customerName && (
        <div className="summary-card">
          <h3>Ledger for {customerName}</h3>
          <p>Total Amount: {calculateTotals()?.totalAmount.toFixed(2) || 0}</p>
          <p>Total Paid: {calculateTotals()?.totalPaid.toFixed(2) || 0}</p>
          <p>Due: {calculateTotals()?.due.toFixed(2) || 0}</p>
        </div>
      )}

      {/* Preserve the existing AccountLedgerSection workflow */}
<AccountLedgerSection
  rows={statementSource}
  paymentReceipts={paymentReceipts}
  customerName={customerName}
  ledgerTitle="GST"
  dateRange={ledgerDateRange}
  onDateRangeChange={setLedgerDateRange}
/>

{/* Actual payment transactions statement */}
<div className="table-container payment-transactions-section">
  <h3>Payment Statement - {customerName}</h3>

  <div className="payment-transactions-table">
    <div className="table-header">
      <div className="cell" style={{ width: "180px" }}>
        Payment Date
      </div>
      <div className="cell" style={{ width: "180px" }}>
        Payment Method
      </div>
      <div className="cell" style={{ width: "180px" }}>
        Amount Received
      </div>
    </div>

    <div className="table-body">
      {paymentTransactions.length > 0 ? (
        paymentTransactions.map((item) => (
          <div key={item.id} className="row">
            <div className="cell" style={{ width: "180px" }}>
              {item.paymentReceivedDate || item.createdAt || "-"}
            </div>
            <div className="cell" style={{ width: "180px" }}>
              {item.paymentMethod || "-"}
            </div>
            <div className="cell" style={{ width: "180px" }}>
              {Number(item.amount || 0).toFixed(2)}
            </div>
          </div>
        ))
      ) : (
        <div className="row">
          <div className="cell" style={{ width: "540px" }}>
            No payment transactions found.
          </div>
        </div>
      )}
    </div>
  </div>
</div>

      {/* Toggle only the original invoice table; AccountLedgerSection remains unchanged */}
      <div className="old-table-toggle-container">
        <button
          className="payment-export-button old-table-toggle-button"
          onClick={() => setShowOldTable((current) => !current)}
        >
          {showOldTable ? "Hide Entire Records" : "View Entire Records"}
        </button>
      </div>

      {/* Original invoice table */}
      {showOldTable && (
        <div className="table-container">
        <div className="table-header">
          <div className="cell" style={{ width: "143px" }}>
            Date
          </div>
          <div className="cell" style={{ width: "70px" }}>
            Invoice No
          </div>
          <div className="cell" style={{ width: "180px" }}>
            Customer Name
          </div>
          <div className="cell" style={{ width: "120px" }}>
            Contact No
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Company
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Payment Status
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Payment Method
          </div>
          <div className="cell" style={{ width: "130px" }}>
            Payment received
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Total Amount
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Total Paid
          </div>
          <div className="cell" style={{ width: "151px" }}>
            Due
          </div>
        </div>
        <div className="table-body">
          {ledgerData.map((item, index) => (
            <div key={index} className="row">
              <div className="cell" style={{ width: "143px" }}>
                {item.Date || "-"}
              </div>
              <div className="cell" style={{ width: "70px" }}>
                {item.InvoiceNo || "-"}
              </div>
              <div className="cell" style={{ width: "180px" }}>
                {item.CustomerName || "-"}
              </div>
              <div className="cell" style={{ width: "120px" }}>
                {item.ContactNumber || "-"}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.Company || "Om Sai Enterprises"}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.PaymentStatus || "Due"}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.PaymentMethod || "None"}
              </div>
              <div className="cell" style={{ width: "130px" }}>
                {item.PaymentReceivedDate || "-"}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.TotalAmount || 0}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.TotalPaid || 0}
              </div>
              <div className="cell" style={{ width: "151px" }}>
                {item.Due || 0}
              </div>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Styled JSX */}
      <style jsx>{`
        .container {
          padding: 15px;
          font-family: Arial, sans-serif;
        }
        .header-container {
          display: flex;
          align-items: center;
          justify-content: flex-start;
          margin-bottom: 20px;
        }
        .user-section {
          display: flex;
          align-items: center;
        }
        .usrimg {
          width: 50px;
          height: 50px;
          border-radius: 20px;
          object-fit: cover;
        }
        .user-info {
          margin-left: 10px;
        }
        .helloname {
          font-size: 14px;
          color: gray;
          margin: 0;
        }
        .username {
          font-size: 18px;
          font-weight: bold;
          color: darkslategrey;
          margin: 0;
        }
        .button-container {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
        }
        .payment-export-button {
          background-color: #841584;
          color: white;
          padding: 12px 20px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          flex: 1;
          margin: 0 5px;
        }
        .actions-container {
          margin-bottom: 10px;
        }
        .dropdown {
          height: 40px;
          border: 1px solid #ccc;
          border-radius: 5px;
          padding-left: 10px;
          width: 100%;
          margin-bottom: 10px;
        }
        .filter-container {
          background-color: white;
          padding: 5px;
          border-radius: 5px;
          margin-bottom: 20px;
        }
        .dropdown-container {
          display: flex;
          flex-direction: column;
          margin-bottom: 10px;
        }
        .dropdown-container input {
          font-size: 14px;
          padding: 5px;
          border: 1px solid #ccc;
          border-radius: 5px;
          margin-top: 5px;
        }
        .date-picker-container {
          display: flex;
          gap: 10px;
          margin-bottom: 10px;
        }
        .date-picker-container input {
          font-size: 14px;
          padding: 5px;
          border: 1px solid #ccc;
          border-radius: 5px;
        }
        .summary-card {
          background-color: #f9f9f9;
          padding: 10px;
          border-radius: 5px;
          margin-bottom: 20px;
          border: 1px solid #ccc;
        }
        .table-container {
          overflow-x: auto;
        }
        .payment-transactions-section {
  margin-top: 16px;
  margin-bottom: 20px;
}

.payment-transactions-table {
  width: 540px;
  max-width: 100%;
}

.payment-transactions-table .table-header,
.payment-transactions-table .table-body {
  width: 540px;
  max-width: 100%;
  box-sizing: border-box;
}

.payment-transactions-table .table-header {
  background-color: #d3d3d3;
}
        .payment-transactions-section h3 {
          margin: 0 0 10px;
        }
        .old-table-toggle-container {
          display: flex;
          justify-content: flex-end;
          margin: 10px 0 20px;
        }
        .old-table-toggle-button {
          flex: 0 0 auto;
          margin: 0;
        }
        .table-header,
        .row {
          display: flex;
        }
        .cell {
          padding: 10px;
          text-align: center;
          border: 1px solid #ccc;
          flex-shrink: 0;
          word-wrap: break-word;
        }
        .table-header {
          background-color: #d3d3d3;
        }
        .table-header .cell {
          font-weight: bold;
        }
        @media (max-width: 768px) {
          .container {
            padding: 10px;
          }
          .header-container {
            justify-content: flex-start;
          }
          .user-section {
            flex-direction: row;
            align-items: center;
          }
          .usrimg {
            width: 40px;
            height: 40px;
          }
          .user-info {
            margin-left: 8px;
          }
          .username {
            font-size: 16px;
          }
          .button-container {
            flex-direction: row;
          }
          .payment-export-button {
            padding: 10px;
          }
          .dropdown-container,
          .date-picker-container {
            flex-direction: column;
            gap: 10px;
          }
          select,
          input[type="text"],
          input[type="date"] {
            width: 100%;
            box-sizing: border-box;
          }
          .filter-container {
            padding: 8px;
          }
          .cell {
            padding: 5px;
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
};

export default GSTBillingLedger;