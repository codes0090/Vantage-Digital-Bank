import { useEffect, useState } from "react";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { CheckCircle2, Clock } from "lucide-react";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const sparkData = [
  { v: 20 }, { v: 35 }, { v: 28 }, { v: 45 }, { v: 40 }, { v: 60 }, { v: 55 }, { v: 75 },
];

const statusStyles = {
  Unpaid: "text-gray-500 dark:text-gray-400",
  Overdue: "text-coral-600",
  Paid: "text-sage-600",
};

const Dashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [summary, setSummary] = useState(null);
  const [bills, setBills] = useState([]);
  const [payingId, setPayingId] = useState(null);

  const loadBills = () => {
    api.get("/bills").then((res) => setBills(res.data)).catch(() => {});
  };

  useEffect(() => {
    api.get("/accounts/summary").then((res) => setSummary(res.data)).catch(() => {});
    loadBills();
  }, []);

  const accounts = summary?.accounts || [];
  const primaryAccount = accounts[0];

  const handlePayBill = async (billId) => {
    if (!primaryAccount) return;
    setPayingId(billId);
    try {
      await api.post(`/bills/${billId}/pay`, { fromAccountId: primaryAccount._id });
      showToast("Bill paid successfully.");
      loadBills();
      api.get("/accounts/summary").then((res) => setSummary(res.data)).catch(() => {});
    } catch (err) {
      showToast(err.response?.data?.message || "Could not pay bill", "error");
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="brand-mark text-2xl text-navy-900 dark:text-white">Good Morning, {user?.fullName || "there"}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Here's what's happening with your accounts today.</p>
      </div>

      {/* At a glance cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {accounts.length === 0 && (
          <div className="col-span-3 card text-sm text-gray-400">
            No accounts yet — create one via the API or seed script to see live data here.
          </div>
        )}
        {accounts.map((acc) => (
          <div key={acc._id} className="card">
            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">{acc.accountType} Account</p>
            <p className="figure text-2xl font-medium text-navy-900 dark:text-white mt-1">
              Rs. {acc.balance.toLocaleString()}
            </p>
            <p className="figure text-xs text-gray-400 mt-1">Available Credit: Rs. {acc.availableCredit.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Bill Pay (now functional) */}
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Quick Bill Pay</h3>
          <div className="space-y-3">
            {bills.map((bill) => (
              <div
                key={bill._id}
                className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3"
              >
                <div className="flex items-center gap-3">
                  {bill.status === "Paid" ? (
                    <CheckCircle2 size={18} className="text-sage-600" />
                  ) : (
                    <Clock size={18} className={bill.status === "Overdue" ? "text-coral-600" : "text-gray-400"} />
                  )}
                  <div>
                    <p className="text-sm font-medium text-navy-900 dark:text-gray-100">{bill.billerName}</p>
                    <p className="text-xs text-gray-400">
                      {bill.billerType} • Ref: {bill.accountReference} • Due {new Date(bill.dueDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="figure text-sm font-medium text-navy-900 dark:text-gray-100">
                    Rs. {bill.amountDue.toLocaleString()}
                  </p>
                  {bill.status === "Paid" ? (
                    <span className={`text-xs ${statusStyles.Paid}`}>Paid</span>
                  ) : (
                    <button
                      onClick={() => handlePayBill(bill._id)}
                      disabled={payingId === bill._id}
                      className="text-xs bg-navy-900 text-white px-3 py-1 rounded-lg mt-1 disabled:opacity-50"
                    >
                      {payingId === bill._id ? "Paying..." : "Pay Now"}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {bills.length === 0 && <p className="text-sm text-gray-400">No bills due right now.</p>}
          </div>
        </div>

        {/* Financial Wellness Hub */}
        <div className="card">
          <h3 className="font-semibold text-navy-900 dark:text-white mb-3">Financial Wellness Hub</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Budgeting & Savings Tracker</p>
          <p className="text-xs font-medium text-navy-800 dark:text-brass-400 mb-2">New Car Fund — 65% complete</p>
          <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 mb-4">
            <div className="bg-gold-500 h-2 rounded-full" style={{ width: "65%" }} />
          </div>

          <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Portfolio Performance</p>
          <div className="h-16">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sparkData}>
                <Line type="monotone" dataKey="v" stroke="#a6793d" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">Security Health Score</p>
            <p className="figure text-lg font-medium text-navy-900 dark:text-white">9.6</p>
          </div>
          <ul className="text-xs text-gray-500 dark:text-gray-400 mt-2 space-y-1">
            <li>✅ Biometrics: Active</li>
            <li>✅ 2FA: Active</li>
            <li>✅ Recent Security Check: OK</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
