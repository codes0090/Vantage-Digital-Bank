import { useEffect, useState } from "react";
import { Star, Trash2, Plus, User } from "lucide-react";
import api from "../api/axios.js";
import { useToast } from "../context/ToastContext.jsx";

const initials = (name) =>
  name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const avatarPalette = ["#0b1d33", "#a6793d", "#2f6f5e", "#1c3a5e", "#8a6a35"];

const Beneficiaries = () => {
  const { showToast } = useToast();
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", accountNumber: "", bankName: "Vantage Digital Bank", nickname: "" });

  const load = () => {
    api.get("/beneficiaries").then((res) => setBeneficiaries(res.data)).catch(() => {});
  };

  useEffect(load, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post("/beneficiaries", form);
      setForm({ name: "", accountNumber: "", bankName: "Vantage Digital Bank", nickname: "" });
      setShowForm(false);
      showToast("Beneficiary added.");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || "Could not add beneficiary", "error");
    }
  };

  const toggleFavorite = async (b) => {
    await api.put(`/beneficiaries/${b._id}`, { isFavorite: !b.isFavorite });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/beneficiaries/${id}`);
    showToast("Beneficiary removed.");
    load();
  };

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-5">
        <div>
          <h3 className="brand-mark text-xl text-navy-900 dark:text-white">Saved Beneficiaries</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Save recipients for faster transfers next time.
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="flex items-center gap-1.5 text-sm bg-navy-900 text-white px-4 py-2 rounded-lg font-medium">
          <Plus size={14} /> Add Beneficiary
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAdd} className="card mb-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input-field"
          />
          <input
            required
            placeholder="Account number"
            value={form.accountNumber}
            onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
            className="input-field"
          />
          <input
            placeholder="Bank name"
            value={form.bankName}
            onChange={(e) => setForm({ ...form, bankName: e.target.value })}
            className="input-field"
          />
          <input
            placeholder="Nickname (optional)"
            value={form.nickname}
            onChange={(e) => setForm({ ...form, nickname: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary sm:col-span-2">
            Save Beneficiary
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {beneficiaries.map((b, i) => (
          <div key={b._id} className="card flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                style={{ backgroundColor: avatarPalette[i % avatarPalette.length] }}
              >
                {initials(b.name)}
              </div>
              <div>
                <p className="font-medium text-navy-900 dark:text-white text-sm">
                  {b.nickname ? `${b.nickname}` : b.name}
                </p>
                {b.nickname && <p className="text-xs text-gray-400">{b.name}</p>}
                <p className="figure text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {b.bankName} — {b.accountNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <button onClick={() => toggleFavorite(b)} title="Mark as favorite">
                <Star size={16} className={b.isFavorite ? "fill-brass-500 text-brass-500" : "text-gray-300"} />
              </button>
              <button onClick={() => remove(b._id)} title="Remove">
                <Trash2 size={16} className="text-coral-500" />
              </button>
            </div>
          </div>
        ))}
        {beneficiaries.length === 0 && (
          <div className="sm:col-span-2 card text-center py-10">
            <User size={28} className="mx-auto text-gray-300 mb-2" />
            <p className="text-sm text-gray-400">No saved beneficiaries yet. Add one to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Beneficiaries;
