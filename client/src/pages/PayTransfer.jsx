import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import api from "../api/axios.js";
import SecurePinModal from "../components/SecurePinModal.jsx";
import { useToast } from "../context/ToastContext.jsx";

const PayTransfer = () => {
  const { showToast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [recentTransfers, setRecentTransfers] = useState([]);
  const [recurringPayments, setRecurringPayments] = useState([]);
  const [form, setForm] = useState({ fromAccountId: "", toAccountId: "", recipientName: "", amount: "", purpose: "Family Support" });
  const [mode, setMode] = useState("own"); // "own" = between my accounts, "person" = to another person
  const [modalOpen, setModalOpen] = useState(false);
  const [pinError, setPinError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [lastReceipt, setLastReceipt] = useState(null);

  const [showRecurringForm, setShowRecurringForm] = useState(false);
  const [recurringForm, setRecurringForm] = useState({
    fromAccount: "",
    recipientName: "",
    amount: "",
    frequency: "Monthly",
    nextRunDate: "",
    category: "Bill Payment",
  });

  const load = () => {
    api.get("/accounts").then((res) => setAccounts(res.data)).catch(() => {});
    api.get("/beneficiaries").then((res) => setBeneficiaries(res.data)).catch(() => {});
    api
      .get("/transactions", { params: { type: "debit" } })
      .then((res) => setRecentTransfers(res.data.slice(0, 5)))
      .catch(() => {});
    api.get("/recurring-payments").then((res) => setRecurringPayments(res.data)).catch(() => {});
  };

  useEffect(load, []);

  const handleReview = (e) => {
    e.preventDefault();
    if (mode === "own") {
      if (!form.fromAccountId || !form.toAccountId || !form.amount) return;
      if (form.fromAccountId === form.toAccountId) {
        showToast("Please choose two different accounts.", "error");
        return;
      }
    } else if (!form.fromAccountId || !form.recipientName || !form.amount) {
      return;
    }
    setPinError("");
    setModalOpen(true);
  };

  const handleConfirmPin = async (pin) => {
    setLoading(true);
    setPinError("");
    try {
      const toAccountLabel =
        mode === "own" ? accounts.find((a) => a._id === form.toAccountId)?.accountType || "your other account" : form.recipientName;
      const payload =
        mode === "own"
          ? {
              fromAccountId: form.fromAccountId,
              toAccountId: form.toAccountId,
              recipientName: `Own ${toAccountLabel} Account`,
              amount: Number(form.amount),
              purpose: "Between My Accounts",
              pin,
            }
          : { ...form, amount: Number(form.amount), pin };

      const { data } = await api.post("/transfer", payload);
      setModalOpen(false);
      setSuccessMsg(`Rs. ${form.amount} sent to ${mode === "own" ? toAccountLabel : form.recipientName}`);
      setLastReceipt({ ...data, recipientName: mode === "own" ? toAccountLabel : form.recipientName, amount: form.amount });
      setForm({ fromAccountId: "", toAccountId: "", recipientName: "", amount: "", purpose: "Family Support" });
      load();
    } catch (err) {
      setPinError(err.response?.data?.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async () => {
    if (!lastReceipt?.transaction?._id) return;
    try {
      const res = await api.get(`/transactions/${lastReceipt.transaction._id}/receipt`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${lastReceipt.referenceNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: still let the user get something if the PDF endpoint fails.
    }
  };

  const handleAddRecurring = async (e) => {
    e.preventDefault();
    try {
      await api.post("/recurring-payments", recurringForm);
      setShowRecurringForm(false);
      setRecurringForm({
        fromAccount: "",
        recipientName: "",
        amount: "",
        frequency: "Monthly",
        nextRunDate: "",
        category: "Bill Payment",
      });
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not create recurring payment", "error");
    }
  };

  const toggleRecurringStatus = async (id, status) => {
    await api.patch(`/recurring-payments/${id}/status`, { status: status === "Active" ? "Paused" : "Active" });
    load();
  };

  const removeRecurring = async (id) => {
    await api.delete(`/recurring-payments/${id}`);
    load();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 card">
        <h3 className="brand-mark text-lg text-navy-900 dark:text-white mb-4">Initiate New Transfer</h3>
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setMode("own")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "own" ? "bg-navy-900 text-white" : "border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            Between My Accounts
          </button>
          <button
            onClick={() => setMode("person")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              mode === "person" ? "bg-navy-900 text-white" : "border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300"
            }`}
          >
            To Another Person
          </button>
        </div>

        {successMsg && (
          <div className="bg-green-50 text-green-700 text-sm rounded-lg px-3 py-2 mb-4 flex justify-between items-center">
            <span>{successMsg}</span>
            <button onClick={downloadReceipt} className="flex items-center gap-1 text-xs font-medium underline">
              <Download size={12} /> Download Receipt
            </button>
          </div>
        )}

        <form onSubmit={handleReview} className="space-y-4">
          {mode === "person" && (
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">Recipient</label>
              <select
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                className="input-field mb-2"
              >
                <option value="">Choose a saved beneficiary (optional)</option>
                {beneficiaries.map((b) => (
                  <option key={b._id} value={b.name}>
                    {b.nickname ? `${b.nickname} (${b.name})` : b.name}
                  </option>
                ))}
              </select>
              <input
                required
                value={form.recipientName}
                onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
                className="input-field"
                placeholder="Or type recipient name, e.g. Ali Khan"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">From Account</label>
            <select
              required
              value={form.fromAccountId}
              onChange={(e) => setForm({ ...form, fromAccountId: e.target.value })}
              className="input-field"
            >
              <option value="">Select account</option>
              {accounts.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.accountType} — {a.accountNumber} (Rs. {a.balance.toLocaleString()})
                </option>
              ))}
            </select>
          </div>
          {mode === "own" && (
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">To Account</label>
              <select
                required
                value={form.toAccountId}
                onChange={(e) => setForm({ ...form, toAccountId: e.target.value })}
                className="input-field"
              >
                <option value="">Select account</option>
                {accounts
                  .filter((a) => a._id !== form.fromAccountId)
                  .map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.accountType} — {a.accountNumber} (Rs. {a.balance.toLocaleString()})
                    </option>
                  ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">Amount</label>
            <input
              required
              type="number"
              min="1"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input-field"
              placeholder="Rs."
            />
          </div>
          {mode === "person" && (
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">Purpose</label>
              <select
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="input-field"
              >
                <option>Family Support</option>
                <option>Rent</option>
                <option>Business</option>
                <option>Other</option>
              </select>
            </div>
          )}
          <button type="submit" className="btn-primary">
            Review & Confirm
          </button>
        </form>
      </div>

      <div className="space-y-6">
        <div className="card">
          <h3 className="font-semibold text-navy-900 dark:text-white mb-3 text-sm">Recent Transfer History</h3>
          <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-300">
            {recentTransfers.map((t) => (
              <li key={t._id} className="flex justify-between border-b border-gray-100 dark:border-gray-800 pb-2">
                <span>{t.description}</span>
                <span className="figure text-coral-600">-Rs. {t.amount.toLocaleString()}</span>
              </li>
            ))}
            {recentTransfers.length === 0 && <li className="text-gray-400">No recent transfers</li>}
          </ul>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-navy-900 dark:text-white text-sm">Recurring Payments</h3>
            <button onClick={() => setShowRecurringForm((v) => !v)} className="text-xs text-navy-800 dark:text-gold-400 font-medium">
              + Add New
            </button>
          </div>

          {showRecurringForm && (
            <form onSubmit={handleAddRecurring} className="space-y-2 mb-4 text-xs">
              <select
                required
                value={recurringForm.fromAccount}
                onChange={(e) => setRecurringForm({ ...recurringForm, fromAccount: e.target.value })}
                className="input-field text-xs"
              >
                <option value="">From account</option>
                {accounts.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.accountType} — {a.accountNumber}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Recipient / biller name"
                value={recurringForm.recipientName}
                onChange={(e) => setRecurringForm({ ...recurringForm, recipientName: e.target.value })}
                className="input-field text-xs"
              />
              <input
                required
                type="number"
                placeholder="Amount"
                value={recurringForm.amount}
                onChange={(e) => setRecurringForm({ ...recurringForm, amount: e.target.value })}
                className="input-field text-xs"
              />
              <select
                value={recurringForm.frequency}
                onChange={(e) => setRecurringForm({ ...recurringForm, frequency: e.target.value })}
                className="input-field text-xs"
              >
                <option>Weekly</option>
                <option>Monthly</option>
                <option>Yearly</option>
              </select>
              <input
                required
                type="date"
                value={recurringForm.nextRunDate}
                onChange={(e) => setRecurringForm({ ...recurringForm, nextRunDate: e.target.value })}
                className="input-field text-xs"
              />
              <button type="submit" className="btn-primary text-xs">
                Save Recurring Payment
              </button>
            </form>
          )}

          <ul className="space-y-2 text-xs text-gray-600 dark:text-gray-300">
            {recurringPayments.map((p) => (
              <li key={p._id} className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-2">
                <div>
                  <p className="font-medium text-navy-900 dark:text-gray-100">{p.recipientName}</p>
                  <p className="text-gray-400">
                    Rs. {p.amount.toLocaleString()} • {p.frequency} • {p.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => toggleRecurringStatus(p._id, p.status)} className="text-navy-800 dark:text-gold-400 underline">
                    {p.status === "Active" ? "Pause" : "Resume"}
                  </button>
                  <button onClick={() => removeRecurring(p._id)} className="text-red-400 underline">
                    Remove
                  </button>
                </div>
              </li>
            ))}
            {recurringPayments.length === 0 && <li className="text-gray-400">No recurring payments set up.</li>}
          </ul>
        </div>
      </div>

      <SecurePinModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirmPin}
        loading={loading}
        error={pinError}
        subtitle={`Enter your 4-digit PIN to authorize the Rs. ${form.amount || 0} transfer to ${
          mode === "own"
            ? accounts.find((a) => a._id === form.toAccountId)?.accountType || "your other account"
            : form.recipientName || "recipient"
        }.`}
      />
    </div>
  );
};

export default PayTransfer;
