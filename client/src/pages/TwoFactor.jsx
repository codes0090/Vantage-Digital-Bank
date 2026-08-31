import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../components/Logo.jsx";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";

const TwoFactor = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const [digits, setDigits] = useState(new Array(6).fill(""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(55);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (!state?.userId) {
      navigate("/login");
      return;
    }
    if (state?.demoOtp) {
      // Demo-only: auto reveal so reviewers can test without a real SMS gateway.
      console.info("Demo OTP:", state.demoOtp);
    }
  }, [state, navigate]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const handleChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...digits];
    next[idx] = val;
    setDigits(next);
    if (val && idx < 5) inputsRef.current[idx + 1]?.focus();
  };

  const handleConfirm = async () => {
    const otp = digits.join("");
    if (otp.length !== 6) return setError("Enter the full 6-digit code");
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/auth/verify-otp", { userId: state.userId, otp });
      login(data.token, data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const { data } = await api.post("/auth/resend-otp", { userId: state.userId });
    setSeconds(55);
    if (data.demoOtp) console.info("Demo OTP:", data.demoOtp);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex justify-center mb-4">
          <Logo size={36} />
        </div>
        <h2 className="brand-mark text-lg text-navy-900 text-center">Two-Factor Authentication</h2>
        <p className="text-xs text-gray-500 text-center mt-1 mb-1">
          A secure verification code has been sent to your registered mobile number
        </p>
        <p className="text-xs text-gray-400 text-center mb-5">{state?.maskedMobile}</p>

        {state?.demoOtp && (
          <p className="text-center text-xs bg-gold-300/30 text-navy-800 rounded-lg py-1.5 mb-4">
            Demo code (no SMS gateway configured): <strong>{state.demoOtp}</strong>
          </p>
        )}

        <div className="flex justify-center gap-2 mb-4">
          {digits.map((d, idx) => (
            <input
              key={idx}
              ref={(el) => (inputsRef.current[idx] = el)}
              value={d}
              onChange={(e) => handleChange(idx, e.target.value)}
              maxLength={1}
              className="w-9 h-11 text-center border border-gray-300 rounded-lg figure text-lg font-medium focus:outline-none focus:ring-2 focus:ring-navy-800"
            />
          ))}
        </div>

        {error && <p className="text-xs text-red-500 text-center mb-2">{error}</p>}

        <button
          onClick={handleResend}
          disabled={seconds > 0}
          className="w-full text-xs text-navy-800 mb-4 disabled:text-gray-400"
        >
          {seconds > 0 ? `Resend OTP in ${seconds}s` : "Didn't receive it? Request new code"}
        </button>

        <div className="flex gap-3">
          <button onClick={() => navigate("/login")} className="flex-1 py-2.5 rounded-lg border border-gray-300 text-sm font-medium text-gray-600">
            Cancel
          </button>
          <button onClick={handleConfirm} disabled={loading} className="flex-1 btn-primary">
            {loading ? "Verifying..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TwoFactor;
