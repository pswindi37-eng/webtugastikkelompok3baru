export function AnastasyaAvatar({ className = 'h-full w-full' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Ilustrasi potret Anastasya Putri"
    >
      <circle cx="60" cy="60" r="60" fill="#e6f4fe" />
      {/* Back shoulder-length dark hair */}
      <path
        d="M34 54 C34 30, 86 30, 86 54 L88 86 C80 90, 40 90, 32 86 Z"
        fill="#1e293b"
      />
      {/* Shoulders & navy academic blouse */}
      <path
        d="M22 114 C24 92, 40 84, 60 84 C80 84, 96 92, 98 114 Z"
        fill="#1e3a6d"
      />
      {/* White crisp collar */}
      <path d="M46 86 L60 101 L74 86 L68 83 L60 92 L52 83 Z" fill="#ffffff" />
      <polygon points="44,85 56,96 49,102 39,90" fill="#ffffff" />
      <polygon points="76,85 64,96 71,102 81,90" fill="#ffffff" />
      {/* Navy ribbon bow */}
      <polygon points="56,97 64,97 66,112 60,108 54,112" fill="#0f2952" />
      <circle cx="60" cy="96" r="3.2" fill="#2563eb" />
      {/* Neck */}
      <rect x="52" y="75" width="16" height="14" rx="5" fill="#f3c29f" />
      <ellipse cx="60" cy="79" rx="8" ry="3.5" fill="#e3ac87" opacity="0.6" />
      {/* Ears */}
      <circle cx="38" cy="56" r="4.5" fill="#f3c29f" />
      <circle cx="82" cy="56" r="4.5" fill="#f3c29f" />
      {/* Face */}
      <ellipse cx="60" cy="55" rx="21" ry="24" fill="#f8cda9" />
      {/* Soft cheek blush */}
      <ellipse cx="47" cy="60" rx="4.5" ry="2.6" fill="#f29b9b" opacity="0.55" />
      <ellipse cx="73" cy="60" rx="4.5" ry="2.6" fill="#f29b9b" opacity="0.55" />
      {/* Front bangs & neatly parted hair */}
      <path
        d="M37 52 C38 30, 82 30, 83 52 C77 41, 66 37, 56 38 C49 39, 43 44, 37 52 Z"
        fill="#1e293b"
      />
      <path d="M54 38 C49 46, 44 50, 39 54" stroke="#334155" strokeWidth="1.2" fill="none" />
      {/* Eyebrows */}
      <path d="M46 49 Q50 47 54 49" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      <path d="M66 49 Q70 47 74 49" stroke="#1e293b" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      {/* Friendly eyes */}
      <circle cx="50" cy="55" r="2.7" fill="#1e293b" />
      <circle cx="70" cy="55" r="2.7" fill="#1e293b" />
      <circle cx="50.9" cy="54.1" r="0.9" fill="#ffffff" />
      <circle cx="70.9" cy="54.1" r="0.9" fill="#ffffff" />
      {/* Nose */}
      <path d="M60 56 L58.5 62 Q60 63.2 61.5 62" stroke="#d99a74" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      {/* Warm smile */}
      <path d="M53 66 Q60 72.5 67 66" fill="#ffffff" stroke="#b96d62" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M53 66 Q60 67.8 67 66" stroke="#c7776c" strokeWidth="1.2" fill="none" />
    </svg>
  );
}
