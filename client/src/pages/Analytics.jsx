import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../api/axios.js";

const performanceData = [
  { month: "Jan", income: 235000, expense: 29100 },
  { month: "Feb", income: 260000, expense: 45000 },
  { month: "Mar", income: 210000, expense: 60000 },
  { month: "Apr", income: 300000, expense: 55000 },
  { month: "May", income: 280000, expense: 70000 },
  { month: "Jun", income: 320000, expense: 65000 },
];

const portfolioColors = ["#0f1f38", "#c9a24b", "#1c3a5e", "#e8ce93"];

const goals = [
  { name: "New Car Fund", target: 1000000, percent: 65 },
  { name: "Emergency Savings", target: 500000, percent: 40 },
  { name: "Vacation Trip", target: 300000, percent: 25 },
];

const Analytics = () => {
  const [breakdown, setBreakdown] = useState([]);
  const [performance, setPerformance] = useState(performanceData);
  const [holdings, setHoldings] = useState([]);

  useEffect(() => {
    api
      .get("/transactions/spending-breakdown")
      .then((res) => {
        const data = res.data.breakdown.map((b) => ({ name: b._id, value: b.total }));
        setBreakdown(data.length ? data : defaultPortfolio);
      })
      .catch(() => setBreakdown(defaultPortfolio));

    api
      .get("/transactions/monthly-performance")
      .then((res) => {
        if (res.data.length) setPerformance(res.data);
      })
      .catch(() => {});

    api.get("/accounts").then((res) => setHoldings(res.data)).catch(() => {});
  }, []);

  const netWorth = holdings.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-3 card flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Net Worth</p>
          <p className="figure text-3xl font-medium text-navy-900 dark:text-white mt-1">
            Rs. {netWorth.toLocaleString()}
          </p>
        </div>
        <div className="flex gap-6">
          {holdings.map((h) => (
            <div key={h._id} className="text-right">
              <p className="text-xs text-gray-400">{h.accountType}</p>
              <p className="figure text-sm font-medium text-navy-900 dark:text-gray-100">Rs. {h.balance.toLocaleString()}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-2 card">
        <div className="flex justify-between items-center mb-4">
          <h3 className="brand-mark text-lg text-navy-900 dark:text-white">Overall Financial Performance (6 Months)</h3>
          <select className="text-xs border border-gray-200 rounded-lg px-2 py-1">
            <option>Net Savings</option>
            <option>Gross Income</option>
          </select>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="income" stroke="#0f1f38" strokeWidth={2} name="Income" />
              <Line type="monotone" dataKey="expense" stroke="#c9a24b" strokeWidth={2} name="Expense" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <h3 className="font-semibold text-navy-900 mt-6 mb-3">Goals Tracker (Active Targets)</h3>
        <div className="grid grid-cols-3 gap-4">
          {goals.map((g) => (
            <div key={g.name} className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-2">
                <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#f0f0f0"
                    strokeWidth="3"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#c9a24b"
                    strokeWidth="3"
                    strokeDasharray={`${g.percent}, 100`}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-navy-900 dark:text-white">
                  {g.percent}%
                </span>
              </div>
              <p className="text-xs font-medium text-navy-900 dark:text-white">{g.name}</p>
              <p className="figure text-[11px] text-gray-400">Rs. {g.target.toLocaleString()}</p>
            </div>
          ))}
        </div>
        <button className="mt-4 text-sm text-navy-800 font-medium">+ Add New Financial Goal</button>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 mb-3">Portfolio Breakdown & Asset Allocation</h3>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={breakdown} dataKey="value" innerRadius={45} outerRadius={70} paddingAngle={2}>
                {breakdown.map((_, i) => (
                  <Cell key={i} fill={portfolioColors[i % portfolioColors.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="text-xs text-gray-600 mt-3 space-y-1">
          {breakdown.map((b, i) => (
            <li key={b.name} className="flex justify-between">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: portfolioColors[i % portfolioColors.length] }} />
                {b.name}
              </span>
              <span className="figure">Rs. {b.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const defaultPortfolio = [
  { name: "Equities", value: 40 },
  { name: "Bonds", value: 30 },
  { name: "Real Estate Mutual Funds", value: 20 },
  { name: "Cash & Equivalents", value: 10 },
];

export default Analytics;
