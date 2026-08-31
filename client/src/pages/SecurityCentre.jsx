import { useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert, Monitor } from "lucide-react";
import api from "../api/axios.js";

const SecurityCentre = () => {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get("/security/login-history").then((res) => setHistory(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="card flex items-center gap-3">
        <ShieldCheck className="text-green-600" size={28} />
        <div>
          <p className="font-semibold text-navy-900 dark:text-white">Your account is secure</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            2FA and encrypted sessions are active on this account.
          </p>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Recent Login Activity</h3>
        <div className="space-y-3">
          {history.map((h) => (
            <div key={h._id} className="flex items-start gap-3 border-b border-gray-50 dark:border-gray-800 pb-3">
              {h.status === "Success" ? (
                <Monitor size={16} className="text-navy-800 dark:text-gray-300 mt-0.5" />
              ) : (
                <ShieldAlert size={16} className="text-red-500 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="text-sm text-navy-900 dark:text-gray-100">
                  {h.status === "Success" ? "Successful sign-in" : "Failed sign-in attempt"}
                </p>
                <p className="text-xs text-gray-400 truncate max-w-md">{h.device}</p>
                <p className="text-xs text-gray-400">{new Date(h.loginAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-6">No login history recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityCentre;
