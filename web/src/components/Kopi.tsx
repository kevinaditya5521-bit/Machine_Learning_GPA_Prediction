import type { Mood } from "@/lib/content";

const MOODS: Record<Mood, { wing: number; wingR: number; open: number; happy: number; cheek: number; brow: number; browOp: number; px: number; py: number; think: number }> = {
  hi: { wing: 0, wingR: -35, open: 1, happy: 0, cheek: 0.6, brow: 0, browOp: 0, px: 0, py: 0, think: 0 },
  happy: { wing: 35, wingR: -35, open: 0, happy: 1, cheek: 1, brow: -2, browOp: 1, px: 0, py: 0, think: 0 },
  ok: { wing: 0, wingR: 0, open: 1, happy: 0, cheek: 0.7, brow: 0, browOp: 1, px: 0, py: 1, think: 0 },
  cheer: { wing: 0, wingR: -45, open: 1, happy: 0, cheek: 0.8, brow: -4, browOp: 1, px: 0, py: -3, think: 0 },
  think: { wing: 0, wingR: 0, open: 1, happy: 0, cheek: 0, brow: 1, browOp: 1, px: 5, py: -3, think: 1 },
};

/** Kopi, owl berkacamata maskot GradeOwl. Ekspresi mengikuti `mood`. */
export function Kopi({ mood = "hi", size = 160, className = "" }: { mood?: Mood; size?: number; className?: string }) {
  const m = MOODS[mood];
  return (
    <svg className={`kopi kopi-${mood} ${className}`} viewBox="0 0 140 154" width={size} height={Math.round(size * 1.1)} role="img" aria-label="Kopi, owl maskot GradeOwl">
      <g className="kopi-bob">
        <g transform={`rotate(${m.wing} 22 78)`}><ellipse cx="16" cy="94" rx="10" ry="22" fill="#55321C" /></g>
        <g transform={`rotate(${m.wingR} 118 78)`}><ellipse cx="124" cy="94" rx="10" ry="22" fill="#55321C" /></g>
        <circle cx="32" cy="30" r="13" fill="#6B4226" />
        <circle cx="108" cy="30" r="13" fill="#6B4226" />
        <ellipse cx="70" cy="86" rx="58" ry="62" fill="#6B4226" />
        <ellipse cx="70" cy="112" rx="36" ry="33" fill="#F1E2CB" />
        <path d="M58 104 q4 4 8 0 M74 104 q4 4 8 0 M66 116 q4 4 8 0" fill="none" stroke="#D8C2A2" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="70" cy="66" rx="46" ry="30" fill="#FAF2E6" />
        <g transform={`translate(0 ${m.brow})`} opacity={m.browOp}>
          <path d="M39 45 Q49 40 60 44" fill="none" stroke="#2A1A10" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M80 44 Q91 40 101 45" fill="none" stroke="#2A1A10" strokeWidth="2.6" strokeLinecap="round" />
        </g>
        <g opacity={m.open}>
          <circle cx={50 + m.px} cy={66 + m.py} r="5" fill="#2A1A10" />
          <circle cx={90 + m.px} cy={66 + m.py} r="5" fill="#2A1A10" />
        </g>
        <g opacity={m.happy}>
          <path d="M43 67 Q50 58 57 67" fill="none" stroke="#2A1A10" strokeWidth="3" strokeLinecap="round" />
          <path d="M83 67 Q90 58 97 67" fill="none" stroke="#2A1A10" strokeWidth="3" strokeLinecap="round" />
        </g>
        <circle cx="50" cy="65" r="15" fill="none" stroke="#2A1A10" strokeWidth="2.8" />
        <circle cx="90" cy="65" r="15" fill="none" stroke="#2A1A10" strokeWidth="2.8" />
        <path d="M65 63 Q70 60 75 63" fill="none" stroke="#2A1A10" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="29" cy="82" r="6" fill="#F0A27A" opacity={m.cheek} />
        <circle cx="111" cy="82" r="6" fill="#F0A27A" opacity={m.cheek} />
        <path d="M64 82 L76 82 L70 91 Z" fill="#E2711D" />
        <ellipse cx="56" cy="147" rx="10" ry="5" fill="#E2711D" />
        <ellipse cx="84" cy="147" rx="10" ry="5" fill="#E2711D" />
      </g>
      <g opacity={m.think}>
        <circle cx="118" cy="22" r="3" fill="#6B4226" />
        <circle cx="126" cy="14" r="4" fill="#6B4226" />
        <circle cx="135" cy="5" r="4.5" fill="#6B4226" />
      </g>
    </svg>
  );
}
