interface FeatureArtProps {
  type: "weather" | "alerts" | "soil" | "protection" | "history";
}

export function FeatureArt({ type }: FeatureArtProps) {
  if (type === "weather") {
    return (
      <svg viewBox="0 0 160 96" className="w-full h-full" aria-hidden="true">
        <rect width="160" height="96" fill="#EBF5FA" />
        <circle cx="118" cy="30" r="17" fill="#F59E0B" />
        <path
          d="M44 62h54a16 16 0 0 0 2-31.9A22 22 0 0 0 58 26a18 18 0 0 0-14 36Z"
          fill="#FFFFFF"
          stroke="#7CB2CE"
          strokeWidth="2.5"
        />
        <line x1="56" y1="70" x2="52" y2="82" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <line x1="74" y1="70" x2="70" y2="82" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <line x1="92" y1="70" x2="88" y2="82" stroke="#0284C7" strokeWidth="3" strokeLinecap="round" />
        <path d="M0 88 Q40 78 80 86 T160 84 L160 96 L0 96 Z" fill="#15803D" opacity="0.22" />
      </svg>
    );
  }

  if (type === "alerts") {
    return (
      <svg viewBox="0 0 160 96" className="w-full h-full" aria-hidden="true">
        <rect width="160" height="96" fill="#FEF6E7" />
        <circle cx="48" cy="48" r="24" fill="#FDE68A" opacity="0.6" />
        <circle cx="48" cy="48" r="14" fill="#F59E0B" opacity="0.25" />
        <path
          d="M48 24c-10 0-18 8-18 18 0 13 18 32 18 32s18-19 18-32c0-10-8-18-18-18Z"
          fill="#B45309"
        />
        <circle cx="48" cy="41" r="6" fill="#FEF6E7" />
        <rect x="86" y="28" width="54" height="12" rx="4" fill="#F59E0B" opacity="0.25" />
        <rect x="86" y="47" width="44" height="9" rx="4" fill="#B45309" opacity="0.45" />
        <rect x="86" y="63" width="32" height="9" rx="4" fill="#B45309" opacity="0.25" />
      </svg>
    );
  }

  if (type === "soil") {
    return (
      <svg viewBox="0 0 160 96" className="w-full h-full" aria-hidden="true">
        <rect width="160" height="96" fill="#F3EFEA" />
        <rect x="0" y="58" width="160" height="18" fill="#8D6E63" />
        <rect x="0" y="76" width="160" height="20" fill="#5D4037" />
        <path d="M80 58 V30" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
        <path d="M80 38 C64 36 58 24 62 18 C72 18 80 26 80 38 Z" fill="#16A34A" />
        <path d="M80 34 C96 32 102 20 98 14 C88 14 80 22 80 34 Z" fill="#15803D" />
        <circle cx="38" cy="67" r="3" fill="#D7CCC8" />
        <circle cx="118" cy="67" r="3.5" fill="#D7CCC8" />
        <circle cx="72" cy="84" r="2.5" fill="#A1887F" />
        <circle cx="102" cy="86" r="3" fill="#A1887F" />
      </svg>
    );
  }

  if (type === "protection") {
    return (
      <svg viewBox="0 0 160 96" className="w-full h-full" aria-hidden="true">
        <rect width="160" height="96" fill="#EAF5EE" />
        <path
          d="M80 14 L112 26 V50 C112 69 97 80 80 86 C63 80 48 69 48 50 V26 L80 14 Z"
          fill="#15803D"
        />
        <path
          d="M80 22 L104 31 V49 C104 64 93 73 80 78 C67 73 56 64 56 49 V31 L80 22 Z"
          fill="#16A34A"
        />
        <path
          d="M68 50 L76 58 L94 40"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 96" className="w-full h-full" aria-hidden="true">
      <rect width="160" height="96" fill="#EEF3EC" />
      <rect x="28" y="18" width="66" height="58" rx="8" fill="#FFFFFF" stroke="#B7C9B0" strokeWidth="2.5" />
      <rect x="37" y="27" width="48" height="28" rx="4" fill="#D7E9D1" />
      <path d="M43 51 L55 39 L64 47 L71 41 L80 51 Z" fill="#15803D" />
      <circle cx="72" cy="34" r="3.5" fill="#F59E0B" />
      <rect x="37" y="61" width="32" height="5" rx="2.5" fill="#7D9676" />
      <circle cx="114" cy="54" r="21" fill="#FFFFFF" stroke="#15803D" strokeWidth="3" />
      <path d="M114 43 V54 L122 58" fill="none" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
