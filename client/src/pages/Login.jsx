import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Lock, Eye, EyeOff, Fingerprint, KeyRound, ShieldCheck } from "lucide-react";
import Logo from "../components/Logo.jsx";
import api from "../api/axios.js";

const Login = () => {
  const [usernameOrMobile, setUsernameOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { usernameOrMobile, password });
      if (data.step === "2FA_REQUIRED") {
        navigate("/verify", {
          state: { userId: data.userId, maskedMobile: data.maskedMobile, demoOtp: data.demoOtp },
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left brand panel — vault-door concentric rings, echoing the wordmark icon at scale */}
      <div className="hidden lg:flex w-1/2 bg-ink-950 items-center justify-center relative overflow-hidden">
        <svg className="absolute inset-0" width="100%" height="100%" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
          {[120, 200, 280, 360, 440].map((r) => (
            <circle key={r} cx="400" cy="400" r={r} stroke="#a6793d" strokeOpacity="0.14" strokeWidth="1" fill="none" />
          ))}
          <line x1="400" y1="0" x2="400" y2="800" stroke="#a6793d" strokeOpacity="0.06" strokeWidth="1" />
          <line x1="0" y1="400" x2="800" y2="400" stroke="#a6793d" strokeOpacity="0.06" strokeWidth="1" />
        </svg>
        <div className="relative z-10 text-center px-10">
          <Logo variant="light" size={72} />
          <div className="ledger-rule w-40 mx-auto my-6" />
          <h2 className="brand-mark text-2xl text-parchment-50 tracking-wide">Secure by design.</h2>
          <p className="text-gray-400 text-sm mt-3 max-w-sm mx-auto">
            Bank-grade encryption, real-time fraud monitoring, and a SecurePIN on every transfer.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center bg-white dark:bg-ink-950 p-8">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-6">
            <Logo />
          </div>
          <h1 className="brand-mark text-3xl text-ink-900 dark:text-parchment-50">Welcome back</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 mb-6">Sign in to your secure digital account.</p>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-ink-900 text-white text-xs flex items-center justify-center figure">1</div>
              <span className="text-xs font-medium text-ink-900 dark:text-gray-200">Sign In</span>
            </div>
            <div className="flex-1 ledger-rule" />
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-500 text-xs flex items-center justify-center figure">2</div>
              <span className="text-xs text-gray-400">Secure Verification</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-600 dark:text-gray-300 mb-1 block">Username or Mobile Number</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  required
                  value={usernameOrMobile}
                  onChange={(e) => setUsernameOrMobile(e.target.value)}
                  className="input-field pl-9"
                  placeholder="Enter username or mobile number"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-gray-600 dark:text-gray-300">Password</label>
                <button type="button" className="text-xs text-brass-600 dark:text-brass-400 hover:underline">
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-9 pr-10"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && <p className="text-xs text-coral-600">{error}</p>}

            <button type="submit" disabled={loading} className="btn-primary mt-2">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 ledger-rule" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 ledger-rule" />
          </div>

          <div className="flex justify-center gap-8 mb-4 text-gray-500 dark:text-gray-400">
            <button className="flex flex-col items-center gap-1.5 text-xs hover:text-brass-600 transition-colors">
              <Fingerprint size={22} />
              Biometrics
            </button>
            <button className="flex flex-col items-center gap-1.5 text-xs hover:text-brass-600 transition-colors">
              <KeyRound size={22} />
              Secure Key Token
            </button>
          </div>

          <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1 mt-6">
            <ShieldCheck size={12} /> 256-bit encrypted connection
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
