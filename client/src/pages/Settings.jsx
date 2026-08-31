import { useEffect, useState } from "react";
import api from "../api/axios.js";
import { useTheme } from "../context/ThemeContext.jsx";

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState(null);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pinForm, setPinForm] = useState({ currentPin: "", newPin: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    api.get("/settings/profile").then((res) => setProfile(res.data)).catch(() => {});
  }, []);

  const showMsg = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: "", text: "" }), 4000);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings/password", pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      showMsg("success", "Password updated successfully.");
    } catch (err) {
      showMsg("error", err.response?.data?.message || "Could not update password.");
    }
  };

  const handlePinChange = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings/pin", pinForm);
      setPinForm({ currentPin: "", newPin: "" });
      showMsg("success", "SecurePIN updated successfully.");
    } catch (err) {
      showMsg("error", err.response?.data?.message || "Could not update PIN.");
    }
  };

  const toggleSecurity = async (field, value) => {
    const res = await api.put("/settings/security-toggles", { [field]: value });
    setProfile(res.data);
  };

  return (
    <div className="max-w-2xl space-y-6">
      {msg.text && (
        <div className={`text-sm rounded-lg px-3 py-2 ${msg.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>
          {msg.text}
        </div>
      )}

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Profile</h3>
        <p className="text-sm text-gray-600 dark:text-gray-300">Name: {profile?.fullName}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">Username: {profile?.username}</p>
        <p className="text-sm text-gray-600 dark:text-gray-300">Mobile: {profile?.mobileNumber}</p>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Appearance</h3>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-300">Dark Mode</span>
          <button
            onClick={toggleTheme}
            className={`w-11 h-6 rounded-full transition-colors relative ${theme === "dark" ? "bg-navy-900" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                theme === "dark" ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Security Preferences</h3>
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-gray-600 dark:text-gray-300">Biometrics Login</span>
          <button
            onClick={() => toggleSecurity("biometricsEnabled", !profile?.biometricsEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative ${profile?.biometricsEnabled ? "bg-navy-900" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                profile?.biometricsEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-300">Two-Factor Authentication (2FA)</span>
          <button
            onClick={() => toggleSecurity("twoFAEnabled", !profile?.twoFAEnabled)}
            className={`w-11 h-6 rounded-full transition-colors relative ${profile?.twoFAEnabled ? "bg-navy-900" : "bg-gray-300"}`}
          >
            <span
              className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform ${
                profile?.twoFAEnabled ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Change Password</h3>
        <form onSubmit={handlePasswordChange} className="space-y-3">
          <input
            required
            type="password"
            placeholder="Current password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="input-field"
          />
          <input
            required
            type="password"
            placeholder="New password"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            Update Password
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="font-semibold text-navy-900 dark:text-white mb-4">Change SecurePIN</h3>
        <form onSubmit={handlePinChange} className="space-y-3">
          <input
            required
            maxLength={4}
            placeholder="Current PIN"
            value={pinForm.currentPin}
            onChange={(e) => setPinForm({ ...pinForm, currentPin: e.target.value })}
            className="input-field"
          />
          <input
            required
            maxLength={4}
            placeholder="New 4-digit PIN"
            value={pinForm.newPin}
            onChange={(e) => setPinForm({ ...pinForm, newPin: e.target.value })}
            className="input-field"
          />
          <button type="submit" className="btn-primary">
            Update SecurePIN
          </button>
        </form>
      </div>
    </div>
  );
};

export default Settings;
