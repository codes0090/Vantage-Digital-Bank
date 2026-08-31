import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Download, FileSpreadsheet, Search, Receipt } from "lucide-react";
import api from "../api/axios.js";
import { useToast } from "../context/ToastContext.jsx";

const categoryColors = {
  Groceries: "#0f1f38",
  Utilities: "#c9a24b",
  Rent: "#1c3a5e",
  Investments: "#e8ce93",
  Misc: "#9ca3af",
  Salary: "#22c55e",
  Transfer: "#ef4444",
};

const Statement = () => {
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState([]);
  const [breakdown, setBreakdown] = useState(null);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [downloading, setDownloading] = useState("");

  const loadTransactions = () => {
    api
      .get("/transactions", { params: { type: type || undefined, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined, search: search || undefined } })
      .then((res) => setTransactions(res.data))
      .catch(() => {});
  };

  useEffect(() => {
    loadTransactions();
    api.get("/transactions/spending-breakdown").then((res) => setBreakdown(res.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const timeout = setTimeout(loadTransactions, 350);
    return () => clearTimeout(timeout);
  }, [search, type, dateFrom, dateTo]);

  const handleExport = async (format) => {
    setDownloading(format);
    try {
      const res = await api.get(`/transactions/export/${format}`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = format === "pdf" ? "vantage-statement.pdf" : "vantage-statement.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Could not generate the file. Please try again.", "error");
    } finally {
      setDownloading("");
    }
  };

  const downloadReceipt = async (transactionId, referenceNumber) => {
    try {
      const res = await api.get(`/transactions/${transactionId}/receipt`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${referenceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      showToast("Could not generate the receipt.", "error");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 card">
        <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <h3 className="brand-mark text-lg text-navy-900 dark:text-white">Detailed Transaction History</h3>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport("pdf")}
              disabled={downloading === "pdf"}
              className="flex items-center gap-1 text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-gray-600 dark:text-gray-300"
            >
              <Download size={12} /> {downloading === "pdf" ? "Generating..." : "Download PDF"}
            </button>
            <button
              onClick={() => handleExport("excel")}
              disabled={downloading === "excel"}
              className="flex items-center gap-1 text-xs border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-1.5 text-gray-600 dark:text-gray-300"
            >
              <FileSpreadsheet size={12} /> {downloading === "excel" ? "Generating..." : "Download Excel"}
            </button>
          </div>
        </div>

        <div className="flex gap-2 mb-4 flex-wrap items-center">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="text-xs border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-lg px-2 py-1.5"
          />
          <span className="text-xs text-gray-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="text-xs border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-lg px-2 py-1.5"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="text-xs border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-lg px-2 py-1.5"
          >
            <option value="">All Types</option>
            <option value="credit">Credit</option>
            <option value="debit">Debit</option>
          </select>
          <div className="relative flex-1 min-w-[150px]">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description"
              className="pl-7 pr-2 py-1.5 text-xs border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 rounded-lg w-full"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-100 dark:border-gray-800">
                <th className="py-2 font-medium">Date</th>
                <th className="py-2 font-medium">Description</th>
                <th className="py-2 font-medium">Reference #</th>
                <th className="py-2 font-medium">Type</th>
                <th className="py-2 font-medium text-right">Amount</th>
                <th className="py-2 font-medium text-right">Balance</th>
                <th className="py-2 font-medium text-center">Receipt</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id} className="border-b border-gray-50 dark:border-gray-800">
                  <td className="py-2 text-gray-500 dark:text-gray-400">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="py-2 text-navy-900 dark:text-gray-100 font-medium">{t.description}</td>
                  <td className="py-2 text-gray-400 figure">{t.referenceNumber}</td>
                  <td className="py-2 capitalize text-gray-500 dark:text-gray-400">{t.type}</td>
                  <td className={`py-2 text-right font-medium figure ${t.type === "credit" ? "text-sage-600" : "text-coral-600"}`}>
                    {t.type === "credit" ? "+" : "-"}Rs. {t.amount.toLocaleString()}
                  </td>
                  <td className="py-2 text-right text-gray-500 dark:text-gray-400 figure">Rs. {t.balanceAfter.toLocaleString()}</td>
                  <td className="py-2 text-center">
                    <button
                      onClick={() => downloadReceipt(t._id, t.referenceNumber)}
                      className="text-gray-400 hover:text-brass-600"
                      title="Download receipt"
                    >
                      <Receipt size={14} className="mx-auto" />
                    </button>
                  </td>
                </tr>
              ))}
              {transactions.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-400 py-6">
                    No transactions match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-3">Monthly Spending Breakdown & Summary</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={breakdown?.breakdown?.map((b) => ({ name: b._id, value: b.total })) || []}
                dataKey="value"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={2}
              >
                {(breakdown?.breakdown || []).map((b, i) => (
                  <Cell key={i} fill={categoryColors[b._id] || "#9ca3af"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-300 mt-3 space-y-1">
          <div className="flex justify-between">
            <span>Total Income</span>
            <span className="text-green-600 font-medium">Rs. {(breakdown?.totalIncome || 0).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Total Expense</span>
            <span className="text-red-500 font-medium">Rs. {(breakdown?.totalExpense || 0).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statement;
