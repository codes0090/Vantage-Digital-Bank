import { useState } from "react";
import { Lock, Eye, EyeOff, X } from "lucide-react";
import Logo from "./Logo.jsx";

const SecurePinModal = ({ open, onClose, onConfirm, subtitle, loading, error }) => {
  const [pin, setPin] = useState("");
  const [visible, setVisible] = useState(false);

  if (!open) return null;

  const handleKey = (digit) => {
    if (pin.length < 4) setPin(pin + digit);
  };

  const handleConfirm = () => {
    if (pin.length === 4) onConfirm(pin);
  };

  const handleClose = () => {
    setPin("");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 relative">
        <button onClick={handleClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={18} />
        </button>

        <div className="flex justify-center mb-3">
          <Logo size={32} />
        </div>

        <div className="flex items-center justify-center gap-2 text-navy-900 mb-1">
          <Lock size={16} />
          <span className="font-semibold text-sm">SecurePIN Authentication</span>
        </div>
        <p className="text-xs text-gray-500 text-center mb-4">{subtitle}</p>

        <div className="flex justify-center gap-2 mb-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center figure text-lg font-medium"
            >
              {pin[i] ? (visible ? pin[i] : "•") : ""}
            </div>
          ))}
        </div>

        {error && <p className="text-xs text-red-500 text-center mb-2">{error}</p>}

        <div className="grid grid-cols-3 gap-2 mb-4">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
            <button
              key={n}
              onClick={() => handleKey(n)}
              className="py-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 font-medium text-navy-900"
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => setVisible((v) => !v)}
            className="py-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-500"
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button
            onClick={() => handleKey("0")}
            className="py-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 font-medium text-navy-900"
          >
            0
          </button>
          <button
            onClick={() => setPin(pin.slice(0, -1))}
            className="py-2.5 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-500 text-sm"
          >
            ⌫
          </button>
        </div>

        <button
          onClick={handleConfirm}
          disabled={pin.length !== 4 || loading}
          className="btn-primary mb-2"
        >
          {loading ? "Confirming..." : "Confirm Transfer"}
        </button>
        <button onClick={handleClose} className="w-full text-sm text-gray-500 py-1">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default SecurePinModal;
