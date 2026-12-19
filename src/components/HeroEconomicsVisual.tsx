export function HeroEconomicsVisual() {
  return (
    <div className="relative mx-auto flex h-full w-full max-w-[430px] items-center justify-center select-none">
      {/* Subtle ambient glow backdrop */}
      <div
        className="pointer-events-none absolute inset-4 rounded-full bg-cyan-300/20 blur-3xl"
        aria-hidden="true"
      />

      <svg
        viewBox="0 0 460 300"
        className="relative z-10 h-auto w-full drop-shadow-[0_18px_36px_rgba(4,24,58,0.42)]"
        role="img"
        aria-label="Ilustrasi grafik ekonomi, kurva penawaran dan permintaan, serta pelajar"
      >
        <defs>
          <linearGradient id="barGrad1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6cf3ff" />
            <stop offset="100%" stopColor="#1b6fd1" />
          </linearGradient>
          <linearGradient id="barGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
          <linearGradient id="cardGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#dff3ff" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="platformGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#236bc4" />
            <stop offset="100%" stopColor="#0f3e7d" />
          </linearGradient>
          <linearGradient id="coinGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Isometric Base Platform */}
        <polygon
          points="230,278 44,218 230,162 416,218"
          fill="url(#platformGrad)"
          opacity="0.72"
          stroke="#7ce7ff"
          strokeOpacity="0.35"
          strokeWidth="1.5"
        />
        <polygon
          points="230,264 78,216 230,170 382,216"
          fill="#10498d"
          opacity="0.55"
        />

        {/* Back Floating Line Chart Card (Left) */}
        <g className="animate-float-slower">
          <rect
            x="40"
            y="84"
            width="102"
            height="68"
            rx="12"
            fill="url(#cardGlass)"
            stroke="#bae6fd"
            strokeWidth="1.5"
          />
          <polyline
            points="54,132 72,118 89,124 108,104 128,96"
            fill="none"
            stroke="#0284c7"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="72" cy="118" r="3" fill="#0ea5e9" />
          <circle cx="108" cy="104" r="3" fill="#0ea5e9" />
          <circle cx="128" cy="96" r="3.5" fill="#06b6d4" />
          <rect x="54" y="96" width="28" height="4" rx="2" fill="#93c5fd" />
          <rect x="54" y="138" width="74" height="3" rx="1.5" fill="#cbd5e1" />
        </g>

        {/* Rising Central Bar Chart Columns */}
        <g>
          {/* Column 1 */}
          <rect x="160" y="144" width="24" height="62" rx="4" fill="url(#barGrad1)" opacity="0.9" />
          {/* Column 2 */}
          <rect x="193" y="122" width="24" height="84" rx="4" fill="url(#barGrad1)" opacity="0.95" />
          {/* Column 3 */}
          <rect x="226" y="102" width="24" height="104" rx="4" fill="url(#barGrad2)" />
          {/* Column 4 */}
          <rect x="259" y="76" width="24" height="130" rx="4" fill="url(#barGrad2)" />
          {/* Growth Trend Arrow */}
          <path
            d="M150 134 L196 106 L228 112 L279 62"
            fill="none"
            stroke="#e0f9ff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="286,55 268,58 282,73" fill="#e0f9ff" />
        </g>

        {/* Floating Supply / Demand Equilibrium Board (Right) */}
        <g className="animate-float-slow">
          <rect
            x="304"
            y="68"
            width="118"
            height="88"
            rx="14"
            fill="url(#cardGlass)"
            stroke="#7dd3fc"
            strokeWidth="1.5"
          />
          <text
            x="363"
            y="88"
            textAnchor="middle"
            fill="#0c4a6e"
            fontSize="10"
            fontWeight="700"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            Supply &amp; Demand
          </text>
          {/* Axes */}
          <line x1="322" y1="140" x2="322" y2="98" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="322" y1="140" x2="404" y2="140" stroke="#64748b" strokeWidth="1.8" strokeLinecap="round" />
          {/* Demand Curve (downward) */}
          <path d="M328 102 Q360 120 398 134" fill="none" stroke="#0284c7" strokeWidth="2.8" strokeLinecap="round" />
          {/* Supply Curve (upward) */}
          <path d="M328 134 Q362 120 398 102" fill="none" stroke="#0891b2" strokeWidth="2.8" strokeLinecap="round" />
          {/* Equilibrium dot */}
          <circle cx="363" cy="118" r="4.5" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.8" />
          <text
            x="363"
            y="109"
            textAnchor="middle"
            fill="#b45309"
            fontSize="9"
            fontWeight="700"
            fontFamily="JetBrains Mono, monospace"
          >
            E
          </text>
        </g>

        {/* Stacked Gold Coins (Left foreground) */}
        <g transform="translate(64, 198)">
          <ellipse cx="18" cy="22" rx="16" ry="6" fill="#d97706" />
          <rect x="2" y="14" width="32" height="8" fill="url(#coinGrad)" />
          <ellipse cx="18" cy="14" rx="16" ry="6" fill="#fde047" />
          <ellipse cx="18" cy="6" rx="16" ry="6" fill="#d97706" />
          <rect x="2" y="-2" width="32" height="8" fill="url(#coinGrad)" />
          <ellipse cx="18" cy="-2" rx="16" ry="6" fill="#fef08a" />
          <text x="18" y="1" textAnchor="middle" fill="#a16207" fontSize="8" fontWeight="800">
            Rp
          </text>
        </g>

        {/* Stylized Student 1 (Left) */}
        <g transform="translate(116, 174)">
          <ellipse cx="22" cy="62" rx="22" ry="7" fill="#072248" opacity="0.45" />
          {/* Body */}
          <path d="M8,36 C8,26 36,26 36,36 L38,56 L6,56 Z" fill="#0f2f5c" />
          <path d="M16,28 L22,40 L28,28" fill="#ffffff" />
          {/* Head */}
          <circle cx="22" cy="18" r="11" fill="#f7c8a0" />
          <path d="M11,16 C12,6 32,6 33,16 C28,12 16,12 11,16 Z" fill="#172554" />
          {/* Open Laptop / Book */}
          <polygon points="10,48 36,48 44,58 18,58" fill="#e0f2fe" stroke="#38bdf8" strokeWidth="1.2" />
        </g>

        {/* Stacked Books Center Foreground */}
        <g transform="translate(198, 224)">
          <polygon points="0,12 36,22 68,12 32,2" fill="#0284c7" />
          <polygon points="0,12 36,22 36,30 0,20" fill="#0369a1" />
          <polygon points="36,22 68,12 68,20 36,30" fill="#bae6fd" />
          <polygon points="4,4 36,13 64,4 32,-5" fill="#38bdf8" />
          <polygon points="4,4 36,13 36,20 4,11" fill="#0ea5e9" />
          <polygon points="36,13 64,4 64,11 36,20" fill="#e0f2fe" />
        </g>

        {/* Stylized Student 2 (Right) */}
        <g transform="translate(296, 174)">
          <ellipse cx="22" cy="62" rx="22" ry="7" fill="#072248" opacity="0.45" />
          {/* Body */}
          <path d="M8,36 C8,26 36,26 36,36 L38,56 L6,56 Z" fill="#1e3a8a" />
          <path d="M17,28 L22,38 L27,28" fill="#38bdf8" />
          {/* Head */}
          <circle cx="22" cy="18" r="11" fill="#f7c8a0" />
          <path d="M10,20 C9,7 34,6 35,20 C32,12 14,12 10,20 Z" fill="#0f172a" />
          {/* Tablet / Notes */}
          <polygon points="6,46 28,46 24,58 2,58" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.2" />
        </g>

        {/* Small floating insight chips (no text clutter) */}
        <g className="animate-float-slow">
          <rect x="200" y="34" width="46" height="22" rx="8" fill="#e0f7ff" opacity="0.92" />
          <line x1="210" y1="45" x2="236" y2="45" stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        <circle cx="300" cy="40" r="6" fill="#67e8f9" opacity="0.6" />
        <circle cx="152" cy="62" r="4" fill="#a5f3fc" opacity="0.6" />
      </svg>
    </div>
  );
}
