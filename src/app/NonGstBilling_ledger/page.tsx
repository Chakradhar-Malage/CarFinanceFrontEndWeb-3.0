/* eslint-disable @typescript-eslint/prefer-as-const */

"use client";

import { useState, useEffect, useRef } from "react";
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

const NonGSTBillingLedger = () => {
  // Define the LedgerData interface with flexible typing
  interface LedgerData {
    Date: string;
    InvoiceNo: string;
    CustomerName: string;
    ContactNumber: string;
    Company: string;
    PaymentStatus: string;
    PaymentMethod: string;
    PaymentReceivedDate?: string | null;
    TotalAmount: number | string | undefined; // Allow for potential string or undefined values
    TotalPaid: number | string | undefined;
    Due: number | string | undefined;
  }

  // Define the Totals type to ensure numeric values
  interface Totals {
    totalAmount: number;
    totalPaid: number;
    due: number;
  }

  interface BillingPaymentTransactionRow {
    id: number | string;
    amount: number | string;
    paymentMethod?: string | null;
    paymentReceivedDate?: string | null;
    createdAt?: string | null;
  }

  const [ledgerData, setLedgerData] = useState<LedgerData[]>([]);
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
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [actionValue, setActionValue] = useState("");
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
        brand: "nongst",
        customerName,
        dateRange: ledgerDateRange,
        rows: statementSource,
        paymentReceipts,
      });
    } else if (c === "pdf" || c === "") {
      printTallyLedgerPdf({
        brand: "nongst",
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
      .get("/nongstcustomer")
      .then((response) => {
        const customers = (response.data as { name: string }[]).map(
          (customer) => ({
            label: customer.name,
            value: customer.name,
          }),
        );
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
      .get("/nongstbillingledger", { params })
      .then((response) => {
        setLedgerData(response.data as LedgerData[]);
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
      apiClient.get("/nongstbillingledger", {
        params: { customer_name: name },
      }),

      apiClient.get("/billing-payment-lines", {
        params: {
          ledger_type: "nongst",
          customer_name: name,
        },
      }),

      apiClient.get("/billing-payment-transactions", {
        params: {
          ledger_type: "nongst",
          customer_name: name,
        },
      }),
    ])
      .then(([ledgerRes, payRes, transactionRes]) => {
        setStatementSource(ledgerRes.data as BillingLedgerRow[]);
        setPaymentReceipts(payRes.data as BillingPaymentReceiptRow[]);
        setPaymentTransactions(
          transactionRes.data as BillingPaymentTransactionRow[],
        );
      })
      .catch((error) => {
        console.error("Error fetching account ledger data:", error);
      });
  };

  const fetchStatementSource = () => loadAccountLedgerData(customerName);

  // Calculate totals with robust type handling
  const calculateTotals = (): Totals | null => {
    if (!customerName || !ledgerData.length) return null;

    const totals = ledgerData.reduce(
      (acc, item) => {
        // Safely parse each field, defaulting to 0 if invalid
        const totalAmount = item.TotalAmount
          ? parseFloat(String(item.TotalAmount))
          : 0;
        const totalPaid = item.TotalPaid
          ? parseFloat(String(item.TotalPaid))
          : 0;
        const due = item.Due ? parseFloat(String(item.Due)) : 0;

        acc.totalAmount += isNaN(totalAmount) ? 0 : totalAmount;
        acc.totalPaid += isNaN(totalPaid) ? 0 : totalPaid;
        acc.due += isNaN(due) ? 0 : due;

        return acc;
      },
      { totalAmount: 0, totalPaid: 0, due: 0 } as Totals,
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
  }, []);

  useEffect(() => {
    setStatementSource([]);
    setPaymentReceipts([]);
    setPaymentTransactions([]);
    setShowOldTable(false);
    setLedgerDateRange(ALL_LEDGER_DATES);
  }, [customerName]);

  // After Add Payment: return to ledger with refreshed rows (clear status filter so Paid/Partial lines show)
  useEffect(() => {
    if (billingResumeHandled.current) return;
    try {
      const raw = sessionStorage.getItem("billingLedgerResume");
      if (!raw) return;
      const data = JSON.parse(raw) as { ledger?: string; customer?: string };
      if (data.ledger !== "nongst" || !data.customer) return;
      billingResumeHandled.current = true;
      sessionStorage.removeItem("billingLedgerResume");
      setCustomerName(data.customer);
      setPaymentStatusFilter("");
      setActionValue("");
      apiClient
        .get("/nongstbillingledger", {
          params: {
            customer_name: data.customer,
          },
        })
        .then((response) => {
          const rows = response.data as LedgerData[];
          setLedgerData(rows);
        })
        .catch((error) => console.error("Error fetching ledger data:", error));

      loadAccountLedgerData(data.customer);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Render a ledger row
  const renderRow = (item: LedgerData, index: number) => (
    <tr key={index}>
      <td
        style={{
          padding: "10px",
          minWidth: 70,
          maxWidth: 120,
          textAlign: "center",
          border: "1px solid #ccc",
          wordWrap: "break-word",
          wordBreak: "break-word",
        }}
      >
        {item.Date || "-"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 70,
          maxWidth: 70,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.InvoiceNo || "-"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 180,
          maxWidth: 180,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.CustomerName || "-"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 101,
          maxWidth: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.ContactNumber || "-"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 120,
          maxWidth: 151,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.Company || "Om Sai Enterprises"}
      </td>
      <td
        style={{
          ...styles.cell,
          width: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.PaymentStatus || "Due"}
      </td>
      <td
        style={{
          ...styles.cell,
          width: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.PaymentMethod || "None"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 110,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.PaymentReceivedDate || "-"}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.TotalAmount || 0}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.TotalPaid || 0}
      </td>
      <td
        style={{
          ...styles.cell,
          minWidth: 120,
          textAlign: "center" as "center",
          wordWrap: "break-word",
        }}
      >
        {item.Due || 0}
      </td>
    </tr>
  );

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.headerContainer}>
        <Image
          style={styles.usrimg}
          src="/webbuild/images/usericon.png"
          alt="User Icon"
          width={50}
          height={50}
        />
        <div style={styles.userInfo}>
          <p style={styles.helloname}>Hello,</p>
          <p style={styles.username}>OmSai</p>
        </div>
      </div>

      <div style={styles.separator}></div>
      <div style={{ marginLeft: 10, marginBottom: 10 }}>
        <p>OmSai Generators</p>
      </div>

      {/* Buttons */}
      <div style={styles.buttonContainer}>
        <button
          style={styles.payment_exportButton}
          onClick={() => router.push("/nonAddpaymentpopup")}
        >
          Add Payment
        </button>
        <button
          style={styles.payment_exportButton}
          onClick={handleLedgerExport}
        >
          Export ledger
        </button>
      </div>

      {/* Actions Dropdown */}
      <div style={styles.actionsContainer}>
        <select
          value={actionValue}
          onChange={(e) => {
            setActionValue(e.target.value);
            handleActionSelect(e.target.value);
          }}
          style={styles.dropdown}
        >
          <option value="">Payment Status</option>
          <option value="Due payments">Due Payments</option>
          <option value="Partial payments">Partial Payments</option>
          <option value="Paid">Paid</option>
        </select>
      </div>

      {/* Filter Inputs */}
      <div style={styles.filterContainer}>
        <div style={{ marginBottom: 10 }}>
          <select
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            style={styles.dropdown}
          >
            <option value="">Select Customer</option>
            {customerList
              .filter((item) =>
                item.label.toLowerCase().includes(searchQuery.toLowerCase()),
              )
              .map((item, index) => (
                <option key={index} value={item.value}>
                  {item.label}
                </option>
              ))}
          </select>
          <input
            type="text"
            placeholder="Search Customer"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ ...styles.input, marginTop: 5 }}
          />
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: 10 }}>
          <div>
            <label>Start Date:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={styles.input}
            />
          </div>
          <div>
            <label>End Date:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              style={styles.input}
            />
          </div>
        </div>
        <button
          style={styles.button}
          onClick={() => {
            fetchLedgerData();
            fetchStatementSource();
          }}
        >
          Search
        </button>
      </div>

      {/* Summary Card */}
      {customerName && (
        <div style={styles.summaryCard}>
          <h3>Ledger for {customerName}</h3>
          <p>
            Total Amount: {calculateTotals()?.totalAmount.toFixed(2) || "0.00"}
          </p>
          <p>Total Paid: {calculateTotals()?.totalPaid.toFixed(2) || "0.00"}</p>
          <p>Due: {calculateTotals()?.due.toFixed(2) || "0.00"}</p>
        </div>
      )}

      {customerName && (
        <AccountLedgerSection
          rows={statementSource}
          paymentReceipts={paymentReceipts}
          customerName={customerName}
          ledgerTitle="Non-GST"
          dateRange={ledgerDateRange}
          onDateRangeChange={setLedgerDateRange}
        />
      )}

      {/* Actual Payment Statement Transactions */}
      {customerName && (
        <div style={{ marginTop: 25, marginBottom: 25 }}>
          <h3 style={{ marginBottom: 12 }}>Payment Statement Transactions</h3>

          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr style={{ ...styles.row, ...styles.headerRow }}>
                  <th style={styles.headerCell}>Payment Date</th>
                  <th style={styles.headerCell}>Payment Method</th>
                  <th style={styles.headerCell}>Amount Received</th>
                </tr>
              </thead>

              <tbody>
                {paymentTransactions.length > 0 ? (
                  paymentTransactions.map((transaction) => (
                    <tr key={transaction.id}>
                      <td style={styles.cell}>
                        {transaction.paymentReceivedDate ||
                          transaction.createdAt ||
                          "-"}
                      </td>

                      <td style={styles.cell}>
                        {transaction.paymentMethod || "-"}
                      </td>

                      <td style={styles.cell}>
                        {Number(transaction.amount || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={3}
                      style={{
                        ...styles.cell,
                        textAlign: "center",
                        padding: 15,
                      }}
                    >
                      No payment transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Ledger Table */}
      {/* Toggle only the original invoice table; AccountLedgerSection remains unchanged */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          margin: "15px 0",
        }}
      >
        <button
          style={styles.payment_exportButton}
          onClick={() => setShowOldTable((current) => !current)}
        >
          {showOldTable ? "Hide Entire Records" : "View Entire Records"}
        </button>
      </div>

      {/* Original invoice table */}
      {showOldTable && (
        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr style={{ ...styles.row, ...styles.headerRow }}>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 143,
                    textAlign: "center",
                  }}
                >
                  Date
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 70,
                    textAlign: "center",
                  }}
                >
                  Invoice No
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 180,
                    textAlign: "center",
                  }}
                >
                  Customer Name
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 120,
                    textAlign: "center",
                  }}
                >
                  Contact No
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Company
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Payment Status
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Payment Method
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 120,
                    textAlign: "center",
                  }}
                >
                  Payment received
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Total Amount
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Total Paid
                </th>
                <th
                  style={{
                    ...styles.headerCell,
                    width: 151,
                    textAlign: "center",
                  }}
                >
                  Due
                </th>
              </tr>
            </thead>
            <tbody>
              {ledgerData.map((item, index) => renderRow(item, index))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default NonGSTBillingLedger;

const styles = {
  container: {
    padding: "15px",
    fontFamily: "Arial, sans-serif",
  },
  headerContainer: {
    display: "flex",
    alignItems: "center",
    marginBottom: "20px",
  },
  usrimg: {
    width: "50px",
    height: "50px",
    borderRadius: "20px",
  },
  userInfo: {
    marginLeft: "10px",
  },
  helloname: {
    fontSize: "14px",
    color: "gray",
    margin: 0,
  },
  username: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "darkslategrey",
    margin: 0,
  },
  separator: {
    margin: "5px 0",
    borderBottom: "1px solid black",
  },
  buttonContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "10px",
  },
  payment_exportButton: {
    backgroundColor: "#841584",
    color: "white",
    padding: "12px 20px",
    border: "none",
    borderRadius: "10px",
    flex: 1,
    margin: "0 5px",
    cursor: "pointer",
  },
  actionsContainer: {
    marginBottom: "10px",
  },
  dropdown: {
    height: "40px",
    borderColor: "#ccc",
    borderWidth: "1px",
    borderStyle: "solid",
    borderRadius: "5px",
    paddingLeft: "10px",
    width: "100%",
    marginBottom: "10px",
  },
  filterContainer: {
    backgroundColor: "white",
    padding: "5px",
    borderRadius: "5px",
    marginBottom: "20px",
  },
  input: {
    fontSize: "14px",
    padding: "5px",
    marginTop: "5px",
    border: "1px solid #ccc",
    borderRadius: "5px",
  },
  button: {
    backgroundColor: "#841584",
    color: "white",
    padding: "12px 30px",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
  },
  table: {
    borderCollapse: "collapse" as "collapse",
    width: "100%",
  },
  row: {
    borderBottom: "1px solid #ccc",
  },
  headerRow: {
    backgroundColor: "#d3d3d3",
  },
  cell: {
    padding: "10px",
    textAlign: "center" as const,
    border: "1px solid #ccc",
    wordWrap: "break-word" as const,
  },
  headerCell: {
    fontWeight: "bold",
    padding: "10px",
    textAlign: "center" as const,
    border: "1px solid #ccc",
    color: "#000",
  },
  summaryCard: {
    backgroundColor: "#f9f9f9",
    padding: "10px",
    borderRadius: "5px",
    marginBottom: "20px",
    border: "1px solid #ccc",
  },
};
