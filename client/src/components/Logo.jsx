const Logo = ({ variant = "dark", size = 40 }) => {
  const stroke = variant === "dark" ? "#0b1d33" : "#f5f1e9";
  const brass = "#a6793d";
  return (
    <div className="flex items-center gap-2.5">
      <svg width={size} height={size} viewBox="0 0 44 44" fill="none">
        {/* Vault door motif: concentric ring with a keyway, standing in for "access" */}
        <circle cx="22" cy="22" r="18" stroke={stroke} strokeWidth="1.6" fill="none" />
        <circle cx="22" cy="22" r="12.5" stroke={brass} strokeWidth="1.4" fill="none" />
        <circle cx="22" cy="19" r="3.2" fill={brass} />
        <path d="M22 21.8 L18.5 29 H25.5 L22 21.8Z" fill={brass} />
      </svg>
      <div className="leading-none">
        <div
          className={`brand-mark font-semibold ${variant === "dark" ? "text-ink-900" : "text-parchment-50"}`}
          style={{ fontSize: size * 0.44 }}
        >
          Vantage
        </div>
        <div
          className={`text-[10px] tracking-[0.2em] uppercase mt-0.5 ${
            variant === "dark" ? "text-brass-600" : "text-brass-300"
          }`}
        >
          Digital Bank
        </div>
      </div>
    </div>
  );
};

export default Logo;
