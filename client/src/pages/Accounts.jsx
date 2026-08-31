import { useEffect, useState } from "react";
import { Wallet, TrendingUp, PiggyBank, ChevronRight } from "lucide-react";
import api from "../api/axios.js";

const typeIcons = {
  Current: Wallet,
  "Fixed Deposit": PiggyBank,
  "Mutual Fund": TrendingUp,
};

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    api.get("/accounts").then((res) => {
      setAccounts(res.data);
      if (res.data.length) setSelected(res.data[0]);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    api.get("/transactions", { params: { accountId: selected._id } }).then((res) => setTransactions(res.data));
  }, [selected]);

  const totalNetWorth = accounts.reduce((sum, a) => sum + a.balance, 0);

  return (
    <div className="space-y-6">
      <div className="card flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Net Worth</p>
          <p className="figure text-3xl font-medium text-navy-900 dark:text-white mt-1">
            Rs. {totalNetWorth.toLocaleString()}
          </p>
        </div>
        <p className="text-xs text-gray-400">Across {accounts.length} accounts</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          {accounts.map((acc) => {
            const Icon = typeIcons[acc.accountType] || Wallet;
            const isSelected = selected?._id === acc._id;
            return (
              <button
                key={acc._id}
                onClick={() => setSelected(acc)}
                className={`w-full text-left card flex items-center justify-between transition-colors ${
                  isSelected ? "ring-2 ring-brass-500" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-navy-900 dark:bg-brass-500/20 text-white dark:text-brass-400 flex items-center justify-center">
                    <Icon size={16} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-navy-900 dark:text-white">{acc.accountType}</p>
                    <p className="figure text-xs text-gray-400">{acc.accountNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="figure text-sm font-medium text-navy-900 dark:text-gray-100">
                    Rs. {acc.balance.toLocaleString()}
                  </p>
                  <ChevronRight size={14} className="text-gray-400" />
                </div>
              </button>
            );
          })}
          {accounts.length === 0 && <p className="text-sm text-gray-400">No accounts found.</p>}
        </div>

        <div className="lg:col-span-2 card">
          {selected ? (
            <>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="brand-mark text-lg text-navy-900 dark:text-white">{selected.accountType} Account</h3>
                  <p className="figure text-xs text-gray-400">{selected.accountNumber}</p>
                </div>
                <div className="text-right">
                  <p className="figure text-xl font-medium text-navy-900 dark:text-white">
                    Rs. {selected.balance.toLocaleString()}
                  </p>
                  {selected.availableCredit > 0 && (
                    <p className="figure text-xs text-gray-400">
                      Available Credit: Rs. {selected.availableCredit.toLocaleString()}
                    </p>
                  )}
                </div>
              </div>

              <div className="ledger-rule mb-4" />

              <h4 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                Recent Activity
              </h4>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {transactions.map((t) => (
                  <div key={t._id} className="flex justify-between items-center text-sm border-b border-gray-50 dark:border-gray-800 pb-2">
                    <div>
                      <p className="text-navy-900 dark:text-gray-100">{t.description}</p>
                      <p className="text-xs text-gray-400">{new Date(t.date).toLocaleDateString()}</p>
                    </div>
                    <p className={`figure font-medium ${t.type === "credit" ? "text-sage-600" : "text-coral-600"}`}>
                      {t.type === "credit" ? "+" : "-"}Rs. {t.amount.toLocaleString()}
                    </p>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-6">No activity on this account yet.</p>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-400">Select an account to see details.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Accounts;
